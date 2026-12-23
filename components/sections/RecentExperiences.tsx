"use client";

import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSiteData } from "@/components/SiteDataProvider";
import PortfolioImage from "@/components/PortfolioImage";
import DotPattern from "@/components/ui/DotPattern";
import "./RecentExperiences.css";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");

/** Subject-aware focal points so cropped gallery frames keep key subjects visible. */
const FOCAL_BY_SRC: Array<[string, string]> = [
  ["cover-1", "50% 28%"],
  ["cover-2", "50% 45%"],
  ["cover-3", "50% 45%"],
  ["cover-4", "50% 35%"],
  ["service-07-2", "50% 48%"],
  ["service-06-1", "50% 50%"],
  ["service-07-3", "50% 38%"],
];

function getFocalPosition(src?: string): string {
  if (!src) return "50% 42%";
  const match = FOCAL_BY_SRC.find(([key]) => src.includes(key));
  return match ? match[1] : "50% 42%";
}

type Cell =
  | { kind: "label"; key: string }
  | { kind: "photo"; key: string; photoIndex: number; item: ReturnType<typeof useSiteData>["fisheye"]["items"][number] };

/* How much the hovered column / row grows; every other track shares the rest (see fisheye-grid spec). */
const GROW_COL = "2.6fr";
const GROW_ROW = "1.8fr";

/** Grid tracks for the active cell: its column and its row grow, all others stay 1fr. */
function getGridTracks(active: number | null, cols: number, rows: number): CSSProperties | undefined {
  if (active === null) return undefined;
  const c = active % cols;
  const r = Math.floor(active / cols);
  const track = (n: number, grown: number, size: string) =>
    Array.from({ length: n }, (_, j) => (j === grown ? size : "1fr")).join(" ");
  return { gridTemplateColumns: track(cols, c, GROW_COL), gridTemplateRows: track(rows, r, GROW_ROW) };
}

export default function RecentExperiences({ embedded = false }: { embedded?: boolean }) {
  const { fisheye } = useSiteData();
  const sectionRef = useRef<HTMLElement>(null);
  const lastInputRef = useRef<string>("mouse");
  const [active, setActive] = useState<number | null>(null);
  const [phone, setPhone] = useState(false);

  const items = [...fisheye.items].sort((a, b) => a.order - b.order);
  const labelSlot = Math.max(0, Math.min(items.length, fisheye.label.position));

  const cells: Cell[] = items.map((item, i) => ({
    kind: "photo",
    key: item.id,
    photoIndex: i,
    item,
  }));
  cells.splice(labelSlot, 0, { kind: "label", key: "fisheye-label" });

  const reset = useCallback(() => {
    setActive(null);
  }, []);

  // Measure live navbar height so desktop fills calc(100dvh - var(--navbar-height)) cleanly.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const syncNavHeight = () => {
      const nav = document.querySelector<HTMLElement>("header.nav");
      const h = nav ? Math.round(nav.getBoundingClientRect().height) : 84;
      if (h > 0) {
        section.style.setProperty("--navbar-height", `${h}px`);
      }
    };

    syncNavHeight();
    const nav = document.querySelector<HTMLElement>("header.nav");
    const ro = typeof ResizeObserver !== "undefined" && nav ? new ResizeObserver(syncNavHeight) : null;
    if (nav && ro) ro.observe(nav);
    window.addEventListener("resize", syncNavHeight);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncNavHeight);
    };
  }, []);

  // Distinguish keyboard Tab navigation from mouse/touch input across all input devices.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.key.startsWith("Arrow") || e.key === "Enter" || e.key === " ") {
        lastInputRef.current = "keyboard";
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);

  // Reset active card when crossing mobile breakpoint.
  useEffect(() => {
    const mob = matchMedia("(max-width: 760px)");
    const sync = () => { setPhone(mob.matches); reset(); };
    setPhone(mob.matches);
    mob.addEventListener("change", sync);
    return () => mob.removeEventListener("change", sync);
  }, [reset]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!items.length || !section) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".fisheye .fc",
        { opacity: 0.2 },
        {
          opacity: 1,
          duration: 0.45,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 95%",
            toggleActions: "play none none none",
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [items.length]);

  if (!items.length) return null;

  const cols = phone ? 2 : 4;
  const rows = phone ? 4 : 2;

  const renderCell = (cell: Cell, cellIndex: number) => {
    if (cell.kind === "label") {
      return (
        <div
          className="fc lab"
          key={cell.key}
          onPointerEnter={(e) => {
            lastInputRef.current = e.pointerType || "mouse";
            if (e.pointerType === "mouse") reset();
          }}
        >
          <div className="lab-inner">
            <span className="mono lab-kicker">
              {fisheye.label.kicker}
              <i className="dot" aria-hidden="true" />
            </span>
            <h2>{fisheye.label.title}</h2>
            <span className="mono lab-caption">{fisheye.label.caption}</span>
          </div>
        </div>
      );
    }

    const isActive = active === cellIndex;
    const { item, photoIndex } = cell;

    return (
      <button
        type="button"
        key={cell.key}
        className={`fc fc--photo${isActive ? " act" : ""}`}
        data-i={photoIndex}
        aria-pressed={isActive}
        aria-label={`${item.category}: ${item.title}`}
        onPointerDown={(e) => {
          lastInputRef.current = e.pointerType || "touch";
        }}
        onPointerEnter={(e) => {
          lastInputRef.current = e.pointerType || "mouse";
          if (e.pointerType === "mouse") setActive(cellIndex);
        }}
        onFocus={() => {
          if (lastInputRef.current === "keyboard") {
            setActive(cellIndex);
          }
        }}
        onClick={(e) => {
          if (lastInputRef.current === "mouse" && e.detail > 0) return;
          setActive((prev) => (prev === cellIndex ? null : cellIndex));
        }}
      >
        <PortfolioImage
          image={item.image}
          eager
          sizes="(max-width: 760px) 60vw, 52vw"
          style={{ objectPosition: getFocalPosition(item.image?.src) }}
        />
        <span className="no mono">{pad(photoIndex + 1)}</span>
        <div className="fl">
          <span className="mono">{item.category}</span>
          <b>{item.title}</b>
        </div>
      </button>
    );
  };

  return (
    <section
      className={embedded ? "recent-experiences fisheye recent-experiences--embedded" : "recent-experiences fisheye"}
      id="recent-experiences"
      ref={sectionRef}
      aria-label="Featured work"
    >
      {!embedded && <DotPattern variant="peach" />}
      <div
        className="fe"
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") reset();
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) reset();
        }}
      >
        <div className="fe-grid" style={getGridTracks(active, cols, rows)}>
          {cells.map(renderCell)}
        </div>
      </div>
    </section>
  );
}
