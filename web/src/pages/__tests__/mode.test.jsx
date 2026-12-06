import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "../../App.jsx";
import { gatewayOrigin, mockServer, routeGatewayTo, sent } from "../../testUtil.js";

// Rule 19: the header Mock/Real toggle. /api/info and /api/mode are faked so both switch directions, a refused switch
// (409 with the how-to) and the Real-not-configured state are covered in isolation.
beforeEach(() => {
  window.location.hash = "";
  try {
    localStorage.clear();
    sessionStorage.setItem("aggregate-entitlement-mode-seen-mock", "1");
    sessionStorage.setItem("aggregate-entitlement-mode-seen-real", "1");
  } catch { /* none */ }
});
afterEach(cleanup);

const REAL_INFO = { source: "real", realAvailable: true, realReason: null };
const MOCK_INFO = { source: "mock", realAvailable: true, realReason: null };
const NOT_SET = "Real is not configured: no gateway URL. Set AGG_ENT_GW_URL, AGG_ENT_GW_APPS and at least one AGG_ENT_GW_KEY_<NAME> in ~/Development/.env.";

const mockMode = () => screen.getByTestId("mode-mock");
const realMode = () => screen.getByTestId("mode-real");

async function mount({ info, modeReply } = {}) {
  const overrides = {};
  if (info) overrides["GET /api/info"] = () => info;
  if (modeReply) overrides["POST /api/mode"] = () => modeReply;
  mockServer(overrides);
  routeGatewayTo(gatewayOrigin());
  render(<App />);
  await screen.findByTestId("mode-mock");
}

describe("rule 19: the Mock/Real toggle", () => {
  it("is in the header on every page, with the server's mode pressed", async () => {
    await mount({ info: MOCK_INFO });
    for (const name of ["Stories", "Limits", "Entitled listing"]) {
      fireEvent.click(screen.getByRole("link", { name }));
      expect(mockMode()).toBeInTheDocument();
      expect(mockMode()).toHaveAttribute("aria-pressed", "true");
    }
  });

  it("shows Real pressed when the server defaults to Real (it is configured)", async () => {
    await mount({ info: REAL_INFO });
    await waitFor(() => expect(realMode()).toHaveAttribute("aria-pressed", "true"));
    expect(screen.getByTestId("release-banner")).toHaveTextContent(/Mode: Real/);
  });

  it("switches to Real through POST /api/mode and back to Mock (both directions)", async () => {
    await mount({ info: MOCK_INFO, modeReply: REAL_INFO });
    fireEvent.click(screen.getByTestId("mode-real"));
    await waitFor(() => expect(sent("POST /api/mode").length).toBe(1));
    expect(sent("POST /api/mode")[0].body).toEqual({ source: "real" });
    await waitFor(() => expect(realMode()).toHaveAttribute("aria-pressed", "true"));
    expect(screen.getByTestId("release-banner")).toHaveTextContent(/Mode: Real/);
    fireEvent.click(screen.getByTestId("mode-mock"));
    await waitFor(() => expect(sent("POST /api/mode").length).toBe(2));
    expect(sent("POST /api/mode")[1].body).toEqual({ source: "mock" });
  });

  it("the page follows the mode: Real shows the measure-your-gateway sections, Mock the simulation", async () => {
    await mount({ info: MOCK_INFO, modeReply: REAL_INFO });
    await screen.findByTestId("gwl-mode");
    expect(screen.getByTestId("gwl-mode")).toHaveTextContent(/You are in Mock/);
    fireEvent.click(screen.getByTestId("mode-real"));
    await waitFor(() => expect(screen.getByTestId("gwl-mode")).toHaveTextContent(/You are in Real/));
  });

  it("a refused switch (409) shows the server's how-to and changes nothing", async () => {
    await mount({ info: { source: "mock", realAvailable: false, realReason: NOT_SET }, modeReply: { __status: 409, body: { error: "real_not_available", message: NOT_SET, source: "mock" } } });
    fireEvent.click(screen.getByTestId("mode-real"));
    await waitFor(() => expect(screen.getByTestId("mode-note")).toHaveTextContent(/AGG_ENT_GW_URL/));
    expect(mockMode()).toHaveAttribute("aria-pressed", "true");
  });

  it("when Real is not configured the Real option is disabled with the how-to as its tooltip", async () => {
    await mount({ info: { source: "mock", realAvailable: false, realReason: NOT_SET } });
    const option = await waitFor(() => {
      const o = screen.getByTestId("mode-real");
      expect(o).toHaveAttribute("aria-disabled", "true");
      return o;
    });
    expect(option).toHaveAttribute("title", NOT_SET);
  });
});

describe("shared mode modal", () => {
  it("waits for the server, states the Mock limits, keeps the persistent notice and closes with Got it", async () => {
    try {
      sessionStorage.removeItem("aggregate-entitlement-mode-seen-mock");
      sessionStorage.removeItem("aggregate-entitlement-mode-seen-real");
    } catch { /* none */ }
    await mount({ info: MOCK_INFO });
    const modal = await screen.findByTestId("mode-modal");
    expect(modal).toHaveTextContent("MOCK");
    expect(modal).toHaveTextContent("Mock simulates entitlement decisions in this process.");
    expect(modal).toHaveTextContent("Per-tool filtering is UNVERIFIED on our tenant");
    expect(screen.getByTestId("release-banner")).toHaveTextContent(/Mode: Mock/);
    fireEvent.click(screen.getByTestId("mode-modal-ok"));
    expect(screen.queryByTestId("mode-modal")).not.toBeInTheDocument();
    expect(screen.getByTestId("release-banner")).toBeInTheDocument();
  });

  it("does not invent a mode while /api/info is pending", async () => {
    try {
      sessionStorage.removeItem("aggregate-entitlement-mode-seen-mock");
      sessionStorage.removeItem("aggregate-entitlement-mode-seen-real");
    } catch { /* none */ }
    mockServer({ "GET /api/info": () => new Promise(() => {}) });
    routeGatewayTo(gatewayOrigin());
    render(<App />);
    await screen.findByTestId("mode-mock");
    expect(screen.queryByTestId("mode-modal")).not.toBeInTheDocument();
  });
});

describe("shell bar (STANDALONE-UI-PATTERNS.md sections 1 and 2)", () => {
  it("brand, mode badge, the current page pill and the TopMenu sit in header.shell-bar; <main> follows with the banner first", async () => {
    await mount({ info: MOCK_INFO, modeReply: REAL_INFO });
    const bar = document.querySelector("header.shell-bar");
    expect(bar).not.toBeNull();
    expect(bar.querySelector(".shell-brand h1")).toHaveTextContent("Aggregate entitlement lab");
    expect(screen.getByTestId("mode-badge")).toHaveTextContent("Mock");
    expect(bar.querySelector('.shell-nav a[aria-current="page"]')).toHaveTextContent("Entitled listing");
    expect(bar.querySelector("[data-testid=top-menu]")).toHaveClass("shell-right");
    const main = screen.getByRole("main");
    expect(bar.nextElementSibling).toBe(main);
    expect(main.firstElementChild).toBe(screen.getByTestId("release-banner"));
    fireEvent.click(screen.getByRole("link", { name: "Limits" }));
    expect(bar.querySelector('.shell-nav a[aria-current="page"]')).toHaveTextContent("Limits");
    expect(main.firstElementChild).toBe(screen.getByTestId("release-banner"));
    fireEvent.click(screen.getByTestId("mode-real"));
    await waitFor(() => expect(screen.getByTestId("mode-badge")).toHaveTextContent("Real"));
  });
});
