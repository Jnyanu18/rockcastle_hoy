"use client";

import { useLayoutEffect, type RefObject } from "react";

export default function useOverlay(open: boolean, ref: RefObject<HTMLElement | null>, close: () => void) {
  useLayoutEffect(() => {
    const overlay = ref.current;
    if (!open || !overlay) return;

    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    const scrolling = window.__lenis;
    const wasStopped = scrolling?.isStopped;
    scrolling?.stop();
    html.style.overflow = "hidden";

    const focusable = () => Array.from(overlay.querySelectorAll<HTMLElement>(
      'a[href],button:enabled,input:enabled:not([tabindex="-1"]),select:enabled,textarea:enabled,[tabindex="0"]'
    )).filter(node => node.getClientRects().length);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key !== "Tab") return;
      const targets = focusable();
      const first = targets[0], last = targets[targets.length - 1];
      const active = document.activeElement;
      if (!overlay.contains(active) || active === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    const frame = requestAnimationFrame(() => focusable()[0]?.focus({ preventScroll: true }));
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = overflow;
      if (!wasStopped) scrolling?.start();
      previous?.focus({ preventScroll: true });
    };
  }, [open, ref, close]);
}
