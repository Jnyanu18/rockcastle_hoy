"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface ViewCursorProps {
  /** Text shown inside the circle badge */
  text?: string;
  /** Custom CSS selector for elements that trigger the cursor badge */
  selector?: string;
}

const DEFAULT_SELECTOR = [
  '[data-cursor="view"]',
  '[data-cursor-view]',
  '[data-project-media]',
  ".imageWrapper",
  ".imageWrapper img",
  ".servicesBlock .imageWrapper img",
].join(", ");

/**
 * Checks whether an element is inside a dark (blue/navy) or light (white) background.
 */
function checkIsDarkBackground(el: Element | null): boolean {
  if (!el) return true;

  // 1. Direct section container check for maximum performance
  // Footer and light sections have white/light backgrounds -> square is blue (#151515)
  const lightSection = el.closest(
    "#recent-experiences, .recent-experiences, #stats, .stats, #process, .process, #leadership, .leadership, #clients, .clients, .study-band--peach, .study-band--grey, .study-band--white"
  );
  if (lightSection) return false;

  const darkSection = el.closest(
    "#home, #about, #services, .servicesBlock, #contact, .contact, .study-hero-banner, #footer, .footer, footer"
  );
  if (darkSection) return true;

  // 2. Computed style background color check up the DOM tree
  let cur: Element | null = el;
  while (cur && cur !== document.documentElement && cur !== document.body) {
    const bg = window.getComputedStyle(cur).backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
      const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (match) {
        const r = parseInt(match[1], 10);
        const g = parseInt(match[2], 10);
        const b = parseInt(match[3], 10);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness < 150;
      }
    }
    cur = cur.parentElement;
  }

  return true; // Default site theme is dark navy (#151515)
}

/**
 * ViewCursor:
 * - On blue/dark bg: white square (#dcdcdc).
 * - On white/light bg: blue square (#151515).
 * - The hero play button supplies its own cursor.
 * - On media hover: smoothly expands into 80px white circle (#dcdcdc) with blue text (#151515).
 * - Real-time scroll awareness: automatically transitions even when scrolling without moving the mouse.
 */
export default function ViewCursor({
  text = "VIEW",
  selector = DEFAULT_SELECTOR,
}: ViewCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Disable on touch devices or reduced motion
    const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || prefersReducedMotion || !cursorRef.current || !badgeRef.current || !textRef.current) return;

    const cursor = cursorRef.current;
    const badge = badgeRef.current;
    const label = textRef.current;

    // Initial state: centered on pointer, hidden until first interaction
    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      scale: 0.6,
      pointerEvents: "none",
    });

    // Default: white squircle box for dark ground
    gsap.set(badge, {
      width: 12,
      height: 12,
      borderRadius: "3.5px",
      backgroundColor: "#dcdcdc",
      borderColor: "transparent",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.45)",
    });

    gsap.set(label, {
      opacity: 0,
      scale: 0.4,
    });

    // Snappy tracking that stays locked to pointer movement
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.08, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.08, ease: "power3.out" });

    let isVisible = false;
    let lastX = -1;
    let lastY = -1;
    let lastTarget: Element | null = null;
    let evalRaf = 0;

    const CIRCLE_HOVER_SELECTOR = '[data-cursor="circle"]';

    type Mode = "circle" | "view" | "square-white" | "square-blue";
    let currentMode: Mode = "square-white";

    const setMode = (mode: Mode) => {
      if (currentMode === mode) return;
      currentMode = mode;

      if (mode === "circle") {
        // Nav & Events hover: cursor becomes a 58px circle; hovered text turns orange and sits inside
        gsap.to(label, {
          opacity: 0,
          scale: 0.4,
          duration: 0.16,
          ease: "power2.in",
          overwrite: "auto",
        });
        gsap.to(badge, {
          width: 58,
          height: 58,
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          borderColor: "rgba(234, 119, 0, 0.45)",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(234, 119, 0, 0.25)",
          duration: 0.2,
          ease: "back.out(1.7)",
          overwrite: "auto",
        });
      } else if (mode === "view") {
        // Image hover: expands to 80px white circle with bold blue text
        gsap.to(badge, {
          width: 80,
          height: 80,
          borderRadius: "50%",
          backgroundColor: "#dcdcdc",
          borderColor: "rgba(21, 21, 21, 0.12)",
          boxShadow: "0 12px 30px rgba(0, 0, 0, 0.32)",
          duration: 0.22,
          ease: "back.out(1.7)",
          overwrite: "auto",
        });
        gsap.to(label, {
          opacity: 1,
          scale: 1,
          duration: 0.18,
          delay: 0.02,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else if (mode === "square-blue") {
        // White background: blue square
        gsap.to(label, {
          opacity: 0,
          scale: 0.4,
          duration: 0.12,
          ease: "power2.in",
          overwrite: "auto",
        });
        gsap.to(badge, {
          width: 12,
          height: 12,
          borderRadius: "3.5px",
          backgroundColor: "#151515",
          borderColor: "transparent",
          boxShadow: "0 2px 8px rgba(21, 21, 21, 0.3)",
          duration: 0.18,
          ease: "power3.out",
          overwrite: "auto",
        });
      } else {
        // Blue background: white square
        gsap.to(label, {
          opacity: 0,
          scale: 0.4,
          duration: 0.12,
          ease: "power2.in",
          overwrite: "auto",
        });
        gsap.to(badge, {
          width: 12,
          height: 12,
          borderRadius: "3.5px",
          backgroundColor: "#dcdcdc",
          borderColor: "transparent",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.45)",
          duration: 0.18,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const updateForElement = (el: Element | null) => {
      if (!el) return

      const onHiddenZone = Boolean(
        el.closest(".hero-trigger, input, textarea, select, .contact-chip, .brief-submit-btn, .contact-copy-chip, .footer__contact-cta")
      );
      cursor.style.visibility = onHiddenZone ? "hidden" : "visible";
      if (onHiddenZone) return;

      if (el.closest(CIRCLE_HOVER_SELECTOR)) {
        setMode("circle");
      } else if (el.closest(selector)) {
        setMode("view");
      } else {
        const isDark = checkIsDarkBackground(el);
        setMode(isDark ? "square-white" : "square-blue");
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      xTo(lastX);
      yTo(lastY);

      if (!isVisible) {
        isVisible = true;
        gsap.to(cursor, {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      const target = e.target as Element | null;
      if (target !== lastTarget) {
        lastTarget = target;
        updateForElement(target);
      }
    };

    // Re-evaluate cursor target at most once per animation frame during scroll
    const evaluateUnderCursor = () => {
      evalRaf = 0;
      lastTarget = null;
      if (lastX < 0 || lastY < 0) return;
      const el = document.elementFromPoint(lastX, lastY);
      if (el) {
        lastTarget = el;
        updateForElement(el);
      }
    };

    const scheduleEvaluate = () => {
      if (!evalRaf) {
        evalRaf = requestAnimationFrame(evaluateUnderCursor);
      }
    };

    const handleMouseLeave = () => {
      lastX = -1;
      lastY = -1;
      isVisible = false;
      setMode("square-white");
      gsap.to(cursor, {
        opacity: 0,
        scale: 0.5,
        duration: 0.2,
        ease: "power2.in",
        overwrite: "auto",
      });
    };

    const handleMouseEnter = () => {
      isVisible = true;
      gsap.to(cursor, {
        opacity: 1,
        scale: 1,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleMouseDown = () => {
      gsap.to(badge, {
        scale: 0.84,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleMouseUp = () => {
      gsap.to(badge, {
        scale: 1,
        duration: 0.25,
        ease: "back.out(2)",
        overwrite: "auto",
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", scheduleEvaluate, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      if (evalRaf) cancelAnimationFrame(evalRaf);
      gsap.killTweensOf([cursor, badge, label]);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", scheduleEvaluate);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [selector]);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[99999] hidden select-none md:block"
      style={{ opacity: 0, willChange: "transform, opacity" }}
    >
      <div
        ref={badgeRef}
        className="flex items-center justify-center overflow-hidden border"
        style={{
          width: 12,
          height: 12,
          borderRadius: "3.5px",
          backgroundColor: "#dcdcdc",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.45)",
          willChange: "width, height, border-radius, background-color, transform",
        }}
      >
        <span
          ref={textRef}
          className="text-[11px] font-bold tracking-[0.2em] uppercase select-none leading-none text-[#151515]"
          style={{ willChange: "transform, opacity" }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
