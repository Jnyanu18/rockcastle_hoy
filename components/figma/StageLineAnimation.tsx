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
    const svg = wrap.querySelector<SVGElement>(".stage-svg");
    const place = () => {
      if (window.innerWidth <= 900 || !svg) {
        wrap.style.bottom = "";
        section.style.paddingBottom = "";
        return;
      }
      const line = parseFloat(getComputedStyle(sub).lineHeight) || 22;
      const stageH = svg.getBoundingClientRect().height;
      const artY = svg.querySelector<SVGGraphicsElement>(".stage-ink")?.getBBox().y ?? 0;
      const artTopOffset = artY * stageH / 650;
      wrap.style.bottom = `${GAP}px`;
      section.style.paddingBottom = `${Math.max(GAP, stageH - artTopOffset - line + GAP)}px`;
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
