"use client";

import { useState } from "react";
import type { TeamMember } from "@/data/team";
import SlideUpText from "@/components/ui/SlideUpText";
import DotPattern from "@/components/ui/DotPattern";
import "@/components/sections/Leadership.css";

type LetterSlot = {
  id: string;
  letter: "R" | "O" | "C" | "K";
  color: string;
  letterPath: string;
  clipPath?: string;
  img: {
    x: number;
    y: number;
    width: number;
    height: number;
    preserveAspectRatio: string;
  };
};

/* Shrink a cutout around its bottom-centre so it stays planted on the baseline. */
const shrink = (img: LetterSlot["img"], k: number): LetterSlot["img"] => ({
  ...img,
  x: img.x + (img.width * (1 - k)) / 2,
  y: img.y + img.height * (1 - k),
  width: img.width * k,
  height: img.height * k,
});

const LETTER_SLOTS: LetterSlot[] = [
  {
    id: "rock-r",
    letter: "R",
    color: "#ee7d2e",
    letterPath:
      "M34 12 H143 Q244 12 244 101 Q244 161 190 182 L245 266 Q257 288 234 288 H183 Q168 288 161 275 L113 192 H94 V268 Q94 288 74 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z M94 75 V131 H133 Q165 131 165 102 Q165 75 133 75 Z",
    clipPath:
      "M34 12 H143 Q244 12 244 101 Q244 161 190 182 L245 266 Q257 288 234 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z",
    img: shrink({ x: 6, y: 50, width: 244, height: 238, preserveAspectRatio: "xMidYMin slice" }, 0.94),
  },
  {
    id: "rock-o",
    letter: "O",
    color: "#ee7d2e",
    letterPath:
      "M 130 12 C 212 12, 248 56, 248 150 C 248 244, 212 288, 130 288 C 48 288, 12 244, 12 150 C 12 56, 48 12, 130 12 Z M 130 74 C 100 74, 86 98, 86 150 C 86 202, 100 226, 130 226 C 160 226, 174 202, 174 150 C 174 98, 160 74, 130 74 Z",
    clipPath:
      "M 130 12 C 212 12, 248 56, 248 150 C 248 244, 212 288, 130 288 C 48 288, 12 244, 12 150 C 12 56, 48 12, 130 12 Z",
    img: shrink({ x: 18, y: 50, width: 224, height: 238, preserveAspectRatio: "xMidYMin slice" }, 0.94),
  },
  {
    id: "rock-c",
    letter: "C",
    color: "#f4a454",
    letterPath:
      "M 232 114 C 242 114, 246 106, 244 94 C 236 38, 194 12, 132 12 C 48 12, 12 58, 12 150 C 12 242, 48 288, 132 288 C 196 288, 238 260, 245 204 C 247 192, 242 184, 232 184 L 172 184 C 162 184, 158 190, 154 202 C 148 218, 138 224, 126 224 C 102 224, 92 200, 92 150 C 92 100, 102 76, 126 76 C 138 76, 148 82, 154 98 C 158 108, 162 114, 172 114 Z",
    clipPath:
      "M 132 12 C 194 12, 236 38, 244 94 C 246 106, 246 192, 245 204 C 238 260, 196 288, 132 288 C 48 288, 12 242, 12 150 C 12 58, 48 12, 132 12 Z",
    img: shrink({ x: 18, y: 48, width: 224, height: 240, preserveAspectRatio: "xMidYMax meet" }, 0.94),
  },
  {
    id: "rock-k",
    letter: "K",
    color: "#ee7d2e",
    letterPath:
      "M34 12 H73 Q93 12 93 32 V111 L164 24 Q173 12 189 12 H231 Q257 12 241 35 L157 141 L244 264 Q259 288 234 288 H186 Q170 288 162 275 L108 195 L93 213 V268 Q93 288 73 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z",
    clipPath:
      "M34 12 H231 Q257 12 241 35 L157 141 L244 264 Q259 288 234 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z",
    img: shrink({ x: 16, y: 48, width: 204, height: 240, preserveAspectRatio: "xMidYMax meet" }, 0.96),
  },
];

const PAGE_SIZE = 4;

/* Fixed letter shape. Portraits slide inside the outer silhouette of each letter so nothing overflows outside R-O-C-K. */
const SLIDE_DISTANCE = 70;

const PORTRAIT_BOX = { x: 18, y: 48, width: 224, height: 240, preserveAspectRatio: "xMidYMax meet" };
const K_PORTRAIT_BOX = { x: 16, y: 48, width: 204, height: 240, preserveAspectRatio: "xMidYMax meet" };

function LetterSvg({ slot, portraits, page }: { slot: LetterSlot; portraits: (TeamMember | undefined)[]; page: number }) {
  const outerClipId = `clip-${slot.id}-outer`;

  return (
    <svg className="leadership__letter-svg" viewBox="0 0 260 300" aria-hidden>
      <defs>
        <clipPath id={outerClipId}>
          <path d={slot.clipPath || slot.letterPath} />
        </clipPath>
      </defs>
      <path className="leadership__letter-shape" d={slot.letterPath} fill={slot.color} fillRule="evenodd" />
      {portraits.map((member, pageIndex) => {
        if (!member) return null;
        /* Background-free portraits (*-portrait.png) stand flush on the y=288 letter baseline and stay clipped inside the letter silhouette. */
        const imgBox = member.photo.endsWith("-portrait.png")
          ? (slot.letter === "K" ? K_PORTRAIT_BOX : PORTRAIT_BOX)
          : slot.img;
        return (
          <g key={member.id} clipPath={`url(#${outerClipId})`}>
            <g
              className="leadership__portrait-layer"
              style={{ transform: `translateX(${(pageIndex - page) * SLIDE_DISTANCE}px)`, opacity: pageIndex === page ? 1 : 0 }}
            >
              <image className="leadership__portrait" href={member.photo} {...imgBox} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function MemberLinks({ member, tabbable }: { member: TeamMember; tabbable: boolean }) {
  const tabIndex = tabbable ? undefined : -1;
  return (
    <>
      {member.linkedin && (
        <a href={member.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex}
          aria-label={`${member.name} on LinkedIn`}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M4 2a2 2 0 1 0 0 4 2 2 0 1 0 0-4M2 8h4v14H2zm7 0h4v2c1-2 3-2.5 4.5-2.5 4 0 4.5 3 4.5 6V22h-4v-8c0-4-5-4-5 0v8H9z" />
          </svg>
        </a>
      )}
      {member.instagram && (
        <a href={member.instagram} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex}
          aria-label={`${member.name} on Instagram`}>
          Instagram ↗
        </a>
      )}
    </>
  );
}

export default function Leadership({ members }: { members: TeamMember[] }) {
  const [page, setPage] = useState(0);
  if (!members.length) return null;

  const pages: TeamMember[][] = [];
  for (let i = 0; i < members.length; i += PAGE_SIZE) pages.push(members.slice(i, i + PAGE_SIZE));
  const last = pages.length - 1;
  const go = (next: number) => setPage(Math.min(last, Math.max(0, next)));

  return (
    <section className="leadership" id="leadership" aria-label="Leadership">
      <DotPattern variant="peach" />
      <div className="leadership__inner">
        <header className="leadership__header">
          <div className="leadership__accent-bar" aria-hidden="true" />
          <p className="leadership__kicker">
            <span>Our Team</span>
            <span className="leadership__kicker-dot" aria-hidden="true" />
            <span>Our Strength</span>
          </p>
          <h2 className="leadership__title">
            <SlideUpText split="words" stagger={0.02} inView once>The Minds Behind the Moments</SlideUpText>
          </h2>
          <p className="leadership__desc">
            <SlideUpText split="words" stagger={0.01} delay={0.06} inView once>
              Meet the thinkers, creators and doers who bring Rock Castle experiences to life—uniting imagination, expertise and a shared commitment to making every detail count.
            </SlideUpText>
          </p>
        </header>

        <div className="leadership__rock-grid" aria-roledescription="carousel" aria-label="Team members">
          {LETTER_SLOTS.map((slot, slotIndex) => {
            const portraits = pages.map(group => group[slotIndex]);
            if (!portraits.some(Boolean)) return null;
            return (
              <div key={slot.id} className="leadership__member">
                <div className="leadership__letter-stage">
                  <LetterSvg slot={slot} portraits={portraits} page={page} />
                </div>
                <div className="leadership__info">
                  {portraits.map((member, pageIndex) => {
                    if (!member) return null;
                    const current = pageIndex === page;
                    const side = pageIndex < page ? "is-before" : pageIndex > page ? "is-after" : "is-active";
                    return (
                      <div key={member.id} className={`leadership__info-layer ${side}`} aria-hidden={!current}>
                        <h3 className="leadership__member-name">{member.name}</h3>
                        <p className="leadership__member-role">{member.role}</p>
                        <MemberLinks member={member} tabbable={current} />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {pages.length > 1 && (
          <div className="leadership__controls">
            <button type="button" className="leadership__btn" onClick={() => go(page - 1)}
              disabled={page === 0} aria-label="Previous team">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <div className="leadership__dots" role="tablist" aria-label="Team pages">
              {pages.map((_, i) => (
                <button key={i} type="button" role="tab" aria-selected={i === page} aria-label={`Team ${i + 1} of ${pages.length}`}
                  className={`leadership__dot${i === page ? " is-active" : ""}`} onClick={() => go(i)} />
              ))}
            </div>
            <button type="button" className="leadership__btn" onClick={() => go(page + 1)}
              disabled={page === last} aria-label="Next team">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
