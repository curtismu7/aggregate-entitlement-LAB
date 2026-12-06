import React, { useLayoutEffect, useRef, useState } from "react";
import TopMenu from "./TopMenu.jsx";

// The frozen TopMenu remains byte-for-byte unchanged. This lab-owned adapter
// reconciles the phone sheet and its hidden desktop copy, focus and resize.
export default function FinalTopMenu(props) {
  const root = useRef(null);
  const returnFocus = useRef(false);
  const reconcileRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(() => window.matchMedia?.("(max-width: 599.98px)").matches || false);

  reconcileRef.current = () => {
    const el = root.current;
    const sheet = el?.querySelector('[data-testid="menu-sheet"]');
    const button = el?.querySelector('[data-testid="menu-button"]');
    button?.setAttribute("aria-label", "Open aggregate menu");
    const row = el?.querySelector(".top-menu__row");
    // Menu must remain clickable on phone: inert on the whole row would also
    // suppress its pointer events, not just the hidden controls' focus.
    if (row) {
      for (const node of [...row.children]) {
        if (node.matches('[data-testid="menu-button"]')) continue;
        node.toggleAttribute("inert", phone);
        node.setAttribute("aria-hidden", String(phone));
      }
    }
    row?.querySelectorAll(".shell-nav, [data-testid='shelf-link']").forEach((node) => {
      node.toggleAttribute("inert", phone);
      node.setAttribute("aria-hidden", String(phone));
    });
    if (sheet) {
      sheet.setAttribute("role", "dialog");
      sheet.setAttribute("aria-modal", "true");
      sheet.setAttribute("aria-hidden", String(!phone));
      sheet.toggleAttribute("inert", !phone);
    }
    if (!phone && open) {
      // The Menu trigger is CSS-hidden on desktop: never restore focus to it.
      el?.querySelector('.top-menu__row [data-testid="mode-mock"]')?.focus();
    } else if (!sheet && returnFocus.current) {
      button?.focus();
      returnFocus.current = false;
    }
  };

  useLayoutEffect(() => {
    const query = window.matchMedia?.("(max-width: 599.98px)");
    if (!query) return undefined;
    const change = () => setPhone(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

  useLayoutEffect(() => {
    reconcileRef.current();
    // The package owns this conditional mount; a parent layout effect need not
    // run when only its child's state causes that mount.
    const observer = new MutationObserver(() => reconcileRef.current());
    observer.observe(root.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => reconcileRef.current(), [phone, open]);

  return (
    <span className="final-top-menu" ref={root} data-phone={phone}
      onClickCapture={(event) => {
        if (!(event.target instanceof Element)) return;
        // The frozen control marks unavailable Real aria-disabled but does not
        // call onChange; this lab's existing refusal explains how to enable it.
        const lockedReal = event.target.closest('[data-testid="mode-real"][aria-disabled="true"]');
        if (lockedReal) props.mode?.onChange("real");
        if (event.target.closest('[data-testid="menu-button"]')) {
          const sheet = root.current?.querySelector('[data-testid="menu-sheet"]');
          setOpen(!sheet);
          if (sheet) returnFocus.current = true;
        }
      }}
      onClick={(event) => {
        if (!(event.target instanceof Element)) return;
        // Bubble phase: let the lab's own link handler change its page before
        // TopMenu removes the clicked sheet node.
        const sheet = root.current?.querySelector('[data-testid="menu-sheet"]');
        if (sheet?.contains(event.target) && event.target.closest("a[href^='#']")) {
          returnFocus.current = true;
          root.current?.querySelector('[data-testid="menu-button"]')?.click();
        }
      }}
      onKeyDownCapture={(event) => {
        const sheet = root.current?.querySelector('[data-testid="menu-sheet"]');
        const activeSheet = phone && sheet && !sheet.hasAttribute("inert") && sheet.getAttribute("aria-hidden") === "false";
        if (event.key === "Escape" && sheet) {
          // A desktop-hidden copy must not swallow Escape from Release Notes or
          // View. Reconcile it without cancelling the event those dialogs own.
          returnFocus.current = Boolean(activeSheet);
          root.current?.querySelector('[data-testid="menu-button"]')?.click();
          if (activeSheet) {
            event.preventDefault();
            event.stopPropagation();
          }
        }
        if (event.key === "Tab" && activeSheet) {
          const items = [...sheet.querySelectorAll("a[href],button:not([disabled])")].filter((item) => !item.closest("[inert]") && item.getClientRects().length && getComputedStyle(item).visibility !== "hidden");
          if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
          else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0]?.focus(); }
        }
      }}
    >
      <TopMenu {...props} />
    </span>
  );
}
