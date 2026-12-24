"use client";

import { useEffect, useRef, useState } from "react";
import { STAGE_PATH, STAGE_PIECES } from "./stagePath";
import "./StageLineAnimation.css";

interface StageLineAnimationProps {
  className?: string;
  centered?: boolean;
}

export default function StageLineAnimation({ className = "", centered = false }: StageLineAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.35 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  /* Desktop, "Who we are": the top of the stage lines up with the last line of the intro text
     ("Let's turn yours into an experience."), and the section is padded to fit what hangs below it. */
  useEffect(() => {
    const wrap = containerRef.current;
    const section = wrap?.closest<HTMLElement>(".rcf-who--embedded");
    const sub = section?.querySelector<HTMLElement>(".rcf-who__sub");
    if (!wrap || !section || !sub) return;
    const GAP = 22;
    const svg = wrap.querySelector<SVGSVGElement>(".stage-svg");
    const ink = wrap.querySelector<SVGGraphicsElement>(".stage-ink");
    const place = () => {
      if (window.innerWidth <= 900 || !svg || !ink) {
        wrap.style.top = "";
        wrap.style.bottom = "";
        section.style.paddingBottom = "";
        return;
      }
      const line = parseFloat(getComputedStyle(sub).lineHeight) || 22;
      // Measure with the wrapper at the top, then move it so the visible top of the stage meets the last text line.
      wrap.style.bottom = "auto";
      wrap.style.top = "0px";
      const s = section.getBoundingClientRect();
      const r = sub.getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const bb = ink.getBBox();
      // viewBox is 1514 x 650 with "meet" and xMidYMax: scaled, then bottom-aligned inside the svg box.
      const scale = Math.min(sr.width / 1514, sr.height / 650);
      const inkTop = bb.y * scale + (sr.height - 650 * scale);
      const svgOffset = sr.top - w.top;
      const lineTop = r.bottom - line - s.top;
      wrap.style.top = `${lineTop - inkTop - svgOffset}px`;
      section.style.paddingBottom = `${Math.max(GAP, sr.height - inkTop + GAP - line)}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(section);
    ro.observe(sub);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`stage-line-animation-wrapper ${centered ? "stage-line--centered" : ""} ${isInView ? "is-active" : ""} ${className}`}
      aria-hidden="true"
    >
      <div className={`stage-baseline-bar ${centered ? "stage-baseline-bar--centered" : ""}`}>
        {/* Stage Vector Illustration - 100% Exact Reference Vector Graphic */}
        <div className={`stage-svg-container ${centered ? "stage-svg-container--centered" : ""}`}>
          <svg
            viewBox="0 0 1514 650"
            xmlns="http://www.w3.org/2000/svg"
            className="stage-svg"
            preserveAspectRatio="xMidYMax meet"
          >
<g className="stage-pen" fill="none">
              {STAGE_PIECES.map((piece, i) => (
                <path key={i} d={piece} pathLength={1} style={{ ["--d" as string]: `${(i * 2.2) / STAGE_PIECES.length}s` }} />
              ))}
            </g>
            <path className="stage-ink" d={STAGE_PATH} fillRule="evenodd" />
          </svg>
        </div>
      </div>
    </div>
  );
}
