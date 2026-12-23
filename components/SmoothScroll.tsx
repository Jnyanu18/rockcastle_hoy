"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Global Smooth Scrolling Engine powered by Lenis + GSAP.
 * Dampens forceful mousewheel flicks to prevent sudden jumps down the page,
 * synchronizes all ScrollTrigger animations frame-by-frame, and manages route transitions.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Check if user prefers reduced motion for accessibility
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    // Initialize Lenis with responsive, low-inertia smooth scrolling
    const lenis = new Lenis({
      duration: 0.55,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      infinite: false,
      autoRaf: false, // Driven synchronously by gsap.ticker below
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    // Connect Lenis scroll events to GSAP ScrollTrigger
    lenis.on("scroll", () => {
      ScrollTrigger.update();
    });

    // Synchronize Lenis execution with GSAP's central RAF ticker
    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    // Standard lag smoothing: prevents jumpy stutters if frames take > 33ms
    gsap.ticker.lagSmoothing(500, 33);

    // Initial ScrollTrigger refresh after DOM layout settles
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => {
      clearTimeout(refreshTimer);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
      delete window.__lenis;
    };
  }, []);

  // Allow Next to restore history positions. Resolve legacy fragments as well
  // as links arriving from an internal page after the new DOM is committed.
  useEffect(() => {
    let frame = 0;
    function settle() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const lenis = lenisRef.current;
        lenis?.resize();
        ScrollTrigger.refresh();
        const hash = location.hash.slice(1);
        const aliases: Record<string, string> = {
          "our-work": "recent-experiences", work: "recent-experiences",
          featured: "recent-experiences", team: "leadership",
          capabilities: "services", "about-us": "about", "case-studies": "services",
        };
        const target = hash && document.getElementById(aliases[hash] || hash);
        if (hash === "home") window.scrollTo(0, 0);
        else if (target) target.scrollIntoView({ behavior: "instant" });
      });
    }
    settle();
    window.addEventListener("hashchange", settle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", settle);
    };
  }, [pathname]);

  return null;
}
