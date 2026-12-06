import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FinalTopMenu from "./FinalTopMenu.jsx";

let compact;
const listeners = new Set();
beforeEach(() => {
  compact = false;
  listeners.clear();
  // JSDOM has no layout. Production Chromium verifies actual visibility below
  // in the conversion evidence; these tests exercise the keyboard state logic.
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}]);
  Object.defineProperty(window, "matchMedia", { configurable: true, value: vi.fn(() => ({
    get matches() { return compact; }, addEventListener: (_, fn) => listeners.add(fn), removeEventListener: (_, fn) => listeners.delete(fn),
  })) });
  globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ shelfUrl: "https://shelf.example" }) }));
  window.location.hash = "";
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const resize = (phone) => { compact = phone; act(() => listeners.forEach((fn) => fn())); };

function mount() {
  return render(<FinalTopMenu
    mode={{ value: "mock", onChange: vi.fn(), realAvailable: false, realHint: "Owner setup required" }}
    theme={{ value: "light", onChange: vi.fn() }}
    fontSize={{ value: "M", onChange: vi.fn() }}
    present={{ active: false, onToggle: vi.fn() }}
    version="v0.1.0"
    shelfUrl="https://shelf.example"
  ><nav className="shell-nav" aria-label="Pages"><a href="#one">One</a><a href="#two">Two</a></nav></FinalTopMenu>);
}

describe("frozen final shell adaptation", () => {
  it("loads Shelf into a tabbable desktop link and keeps theme/text in View only", async () => {
    mount();
    const link = await screen.findByTestId("shelf-link");
    expect(link).toHaveAttribute("href", "https://shelf.example");
    expect(link.tabIndex).not.toBe(-1);
    expect(screen.queryByTestId("theme-select")).not.toBeInTheDocument();
    expect(screen.queryByTestId("font-select")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mode-select")).not.toBeInTheDocument();
    expect(screen.getByTestId("mode-seg")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("view-menu"));
    expect(screen.getByTestId("view-pop")).toBeVisible();
  });

  it("makes only the hidden nav copy inert and closes Escape back to Menu", async () => {
    resize(true);
    mount();
    const sheetLink = await screen.findByTestId("shelf-link");
    const open = screen.getByTestId("menu-button");
    const nav = document.querySelector(".top-menu__row > .shell-nav");
    await waitFor(() => expect(nav).toHaveAttribute("inert"));
    expect(open.closest("[inert]")).not.toBeInTheDocument();
    expect(document.querySelector('.top-menu__row [data-testid="mode-mock"]').closest("[inert]")).toBeInTheDocument();
    await userEvent.click(open);
    await waitFor(() => expect(screen.getByTestId("menu-sheet")).toHaveAttribute("aria-modal", "true"));
    expect(document.querySelector('.top-menu__row [data-testid="shelf-link"]')).toHaveAttribute("inert");
    expect(document.querySelector('[data-testid="menu-sheet"] a[href="https://shelf.example"]')).not.toHaveAttribute("inert");
    expect(screen.getByTestId("menu-sheet").getAttribute("role")).toBe("dialog");
    expect(screen.getByTestId("menu-sheet")).not.toHaveAttribute("inert");
    expect(open).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(screen.getByTestId("menu-sheet"), { key: "Escape" });
    await waitFor(() => expect(document.querySelector(".top-menu__row [data-testid='shelf-link']")).toBeInTheDocument());
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
    await waitFor(() => expect(open).toHaveAttribute("aria-expanded", "false"));
    await waitFor(() => expect(document.activeElement).toBe(open));
    expect(nav).toHaveAttribute("inert");
    await waitFor(() => expect(open).toHaveAttribute("aria-label", "Open aggregate menu"));
  });

  it("reconciles an open phone sheet on desktop resize and leaves no invisible focus", async () => {
    resize(true);
    mount();
    await screen.findByTestId("shelf-link");
    await userEvent.click(screen.getByTestId("menu-button"));
    const sheet = await screen.findByTestId("menu-sheet");
    await waitFor(() => expect(sheet).toHaveAttribute("aria-hidden", "false"));
    await waitFor(() => expect(sheet).not.toHaveAttribute("inert"));
    await waitFor(() => expect(sheet).toHaveAttribute("aria-modal", "true"));
    expect(sheet.querySelectorAll('[inert] a, [inert] button')).toHaveLength(0);
    sheet.querySelector("a").focus();
    resize(false);
    await waitFor(() => expect(sheet).toHaveAttribute("inert"));
    expect(sheet).toHaveAttribute("aria-hidden", "true");
    expect(document.activeElement).toBe(document.querySelector('.top-menu__row [data-testid="mode-mock"]'));
    expect(document.body).not.toHaveAttribute("inert");
  });

  it("lets Release Notes receive Escape after an open phone sheet becomes desktop-hidden", async () => {
    resize(true);
    mount();
    await screen.findByTestId("shelf-link");
    await userEvent.click(screen.getByTestId("menu-button"));
    await screen.findByTestId("menu-sheet");
    resize(false);
    await waitFor(() => expect(screen.getByTestId("menu-sheet")).toHaveAttribute("inert"));
    await userEvent.click(screen.getByTestId("version"));
    await waitFor(() => expect(screen.getByTestId("release-notes")).toBeInTheDocument());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByTestId("release-notes")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
  });

  it("restores Menu focus after a queued opening frame is cancelled by immediate close", async () => {
    resize(true);
    const callbacks = new Map();
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback) => { callbacks.set(callback.length + callbacks.size, callback); return callbacks.size; }));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    mount();
    const trigger = screen.getByTestId("menu-button");
    await userEvent.click(trigger);
    await screen.findByTestId("menu-sheet");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("keeps View Escape working when no phone sheet is active", async () => {
    mount();
    await screen.findByTestId("shelf-link");
    await userEvent.click(screen.getByTestId("view-menu"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByTestId("view-pop")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(screen.getByTestId("view-menu"));
  });

  it("traps forward and backward Tab only between visible phone sheet controls", async () => {
    resize(true);
    mount();
    await screen.findByTestId("shelf-link");
    const trigger = screen.getByTestId("menu-button");
    await userEvent.click(trigger);
    const sheet = await screen.findByTestId("menu-sheet");
    const items = [...sheet.querySelectorAll("a[href],button:not([disabled])")];
    const first = items[0];
    const last = items.at(-1);
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(last).toHaveFocus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(items.at(-2)).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    expect(last).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    expect(first).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    expect(items[1]).toHaveFocus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(first).toHaveFocus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(last).toHaveFocus();
    expect(trigger).not.toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("reopens after Menu closes the sheet", async () => {
    resize(true);
    mount();
    const open = screen.getByTestId("menu-button");
    await userEvent.click(open);
    await screen.findByTestId("menu-sheet");
    await userEvent.click(open);
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
    await userEvent.click(open);
    const sheet = await screen.findByTestId("menu-sheet");
    await waitFor(() => expect(sheet).toHaveAttribute("aria-hidden", "false"));
    await waitFor(() => expect(sheet).not.toHaveAttribute("inert"));
  });

  it("runs the lab's own navigation before closing the sheet", async () => {
    resize(true);
    const onPage = vi.fn((event) => event.preventDefault());
    render(<FinalTopMenu mode={{ value: "mock", onChange: vi.fn(), realAvailable: false }} shelfUrl="https://shelf.example"><nav className="shell-nav"><a href="#stories" onClick={onPage}>Stories</a></nav></FinalTopMenu>);
    await screen.findByTestId("shelf-link");
    await userEvent.click(screen.getByTestId("menu-button"));
    fireEvent.click(screen.getByTestId("menu-sheet").querySelector('a[href="#stories"]'));
    expect(onPage).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(screen.getByTestId("menu-button"));
  });

  it("closes a sheet after navigation and focuses a visible control", async () => {
    resize(true);
    mount();
    await screen.findByTestId("shelf-link");
    await userEvent.click(screen.getByTestId("menu-button"));
    const sheet = await screen.findByTestId("menu-sheet");
    await waitFor(() => expect(sheet).toHaveAttribute("aria-modal", "true"));
    fireEvent.click(sheet.querySelector("a"));
    await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeInTheDocument());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("menu-button")));
  });
});
