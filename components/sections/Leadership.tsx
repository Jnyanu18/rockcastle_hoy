"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TeamMember } from "@/data/team";
import SlideUpText from "@/components/ui/SlideUpText";
import DotPattern from "@/components/ui/DotPattern";
import "@/components/sections/Leadership.css";

gsap.registerPlugin(ScrollTrigger);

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

const LETTER_SLOTS: LetterSlot[] = [
  {
    id: "rock-r",
    letter: "R",
    color: "#ee7d2e",
    letterPath:
      "M34 12 H143 Q244 12 244 101 Q244 161 190 182 L245 266 Q257 288 234 288 H183 Q168 288 161 275 L113 192 H94 V268 Q94 288 74 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z M94 75 V131 H133 Q165 131 165 102 Q165 75 133 75 Z",
    clipPath:
      "M34 12 H143 Q244 12 244 101 Q244 161 190 182 L245 266 Q257 288 234 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z",
    img: { x: -3, y: 49, width: 266, height: 239, preserveAspectRatio: "xMidYMin slice" },
  },
  {
    id: "rock-o",
    letter: "O",
    color: "#ee7d2e",
    letterPath:
      "M 130 12 C 212 12, 248 56, 248 150 C 248 244, 212 288, 130 288 C 48 288, 12 244, 12 150 C 12 56, 48 12, 130 12 Z M 130 74 C 100 74, 86 98, 86 150 C 86 202, 100 226, 130 226 C 160 226, 174 202, 174 150 C 174 98, 160 74, 130 74 Z",
    clipPath:
      "M 130 12 C 212 12, 248 56, 248 150 C 248 244, 212 288, 130 288 C 48 288, 12 244, 12 150 C 12 56, 48 12, 130 12 Z",
    img: { x: 15, y: 48, width: 240, height: 240, preserveAspectRatio: "xMidYMin slice" },
  },
  {
    id: "rock-c",
    letter: "C",
    color: "#f4a454",
    letterPath:
      "M 232 114 C 242 114, 246 106, 244 94 C 236 38, 194 12, 132 12 C 48 12, 12 58, 12 150 C 12 242, 48 288, 132 288 C 196 288, 238 260, 245 204 C 247 192, 242 184, 232 184 L 172 184 C 162 184, 158 190, 154 202 C 148 218, 138 224, 126 224 C 102 224, 92 200, 92 150 C 92 100, 102 76, 126 76 C 138 76, 148 82, 154 98 C 158 108, 162 114, 172 114 Z",
    clipPath: "M0 0 H260 V150 H248 C248 242 198 288 132 288 C48 288 12 242 12 150 H0 Z",
    img: { x: 13, y: 47, width: 217, height: 241, preserveAspectRatio: "xMidYMax meet" },
  },
  {
    id: "rock-k",
    letter: "K",
    color: "#ee7d2e",
    letterPath:
      "M34 12 H73 Q93 12 93 32 V111 L164 24 Q173 12 189 12 H231 Q257 12 241 35 L157 141 L244 264 Q259 288 234 288 H186 Q170 288 162 275 L108 195 L93 213 V268 Q93 288 73 288 H34 Q14 288 14 268 V32 Q14 12 34 12 Z",
    img: { x: -30, y: 100, width: 320, height: 188, preserveAspectRatio: "xMidYMax slice" },
  },
];

const PHOTO_FILL_IMG = {
  x: 10,
  y: 52,
  width: 240,
  height: 238,
  preserveAspectRatio: "xMidYMid slice",
};

function MemberInfo({ member, tabbable }: { member: TeamMember; tabbable: boolean }) {
  const tabIndex = tabbable ? undefined : -1;
  return (
    <>
      <h3 className="leadership__member-name">{member.name}</h3>
      <p className="leadership__member-role">{member.role}</p>
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={tabIndex}
          aria-label={`${member.name} on LinkedIn`}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M4 2a2 2 0 1 0 0 4 2 2 0 1 0 0-4M2 8h4v14H2zm7 0h4v2c1-2 3-2.5 4.5-2.5 4 0 4.5 3 4.5 6V22h-4v-8c0-4-5-4-5 0v8H9z" />
          </svg>
        </a>
      )}
      {member.instagram && (
        <a
          href={member.instagram}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={tabIndex}
          aria-label={`${member.name} on Instagram`}
        >
          Instagram ↗
        </a>
      )}
    </>
  );
}

function LetterArtwork({
  slot,
  clipPrefix,
  groups,
  slotIndex,
  faceParity,
  defaultGroupIndex,
}: {
  slot: LetterSlot;
  clipPrefix: string;
  groups: TeamMember[][];
  slotIndex: number;
  faceParity: 0 | 1;
  defaultGroupIndex: number;
}) {
  const cutoutClipId = `${clipPrefix}-${slot.id}-cutout`;
  const letterClipId = `${clipPrefix}-${slot.id}-letter`;
  const faceGroups = groups
    .map((group, groupIndex) => ({ member: group[slotIndex], groupIndex }))
    .filter(({ groupIndex }) => groupIndex % 2 === faceParity);

  return (
    <svg className="leadership__letter-svg" viewBox="0 0 260 300" aria-hidden="true">
      <defs>
        <clipPath id={cutoutClipId}>
          <path d={slot.clipPath ?? slot.letterPath} />
        </clipPath>
        <clipPath id={letterClipId}>
          <path d={slot.letterPath} />
        </clipPath>
      </defs>
      <path
        className="leadership__letter-shape"
        d={slot.letterPath}
        fill={slot.color}
        fillRule="evenodd"
      />
      {faceGroups.map(({ member, groupIndex }) => {
        if (!member) return null;
        const isPng = member.photo.toLowerCase().endsWith(".png");
        const imgBox = isPng ? slot.img : PHOTO_FILL_IMG;
        const active = groupIndex === defaultGroupIndex;
        return (
          <g
            key={member.id}
            clipPath={`url(#${isPng ? cutoutClipId : letterClipId})`}
          >
            <g
              className="leadership__face-portrait"
              data-group={groupIndex}
              data-slot={slotIndex}
              style={{ display: active ? "inline" : "none" }}
            >
              <image className="leadership__portrait" href={member.photo} {...imgBox} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default function Leadership({ members: teamMembers }: { members: TeamMember[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const [reducedMotion, setReducedMotion] = useState(false);

  const groups: TeamMember[][] = [];
  for (let i = 0; i < teamMembers.length; i += 4) {
    groups.push(teamMembers.slice(i, i + 4));
  }
  const hasMultiple = groups.length > 1;

  // Track prefers-reduced-motion cleanly without hydration mismatch
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Preload and decode all portrait images before reveal to prevent mid-flip flicker
  useEffect(() => {
    const uniquePhotos = Array.from(new Set(teamMembers.map(m => m.photo).filter(Boolean)));
    const loaders = uniquePhotos.map(src => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      if (typeof img.decode === "function") {
        void img.decode().catch(() => {});
      }
      return img;
    });
    return () => {
      loaders.length = 0;
    };
  }, [teamMembers]);

  useLayoutEffect(() => {
    if (!teamMembers.length || !sectionRef.current || !gridRef.current) return;
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const section = sectionRef.current;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current,
        { y: 34, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 94%",
            end: "top 26%",
            scrub: 0.12,
          },
        }
      );

      if (!hasMultiple) return;

      const flippers = Array.from(section.querySelectorAll<HTMLElement>(".rock-flipper"));
      const depthWrappers = Array.from(section.querySelectorAll<HTMLElement>(".rock-depth"));
      const slotContainers = Array.from(section.querySelectorAll<HTMLElement>(".leadership__member"));
      if (flippers.length !== 4 || depthWrappers.length !== 4 || slotContainers.length !== 4) return;

      // Determine how many transitions each individual slot participates in
      // (supports incomplete trailing groups without ever flipping to an empty face).
      const slotSteps = LETTER_SLOTS.map((_, slotIndex) => {
        let count = 0;
        for (let g = 0; g < groups.length; g++) {
          if (groups[g]?.[slotIndex]) count = g + 1;
          else break;
        }
        return Math.max(0, count - 1);
      });

      const totalSteps = groups.length - 1;

      const frontSvgs = slotContainers.map(el => el.querySelector<SVGSVGElement>(".rock-front .leadership__letter-svg"));
      const backSvgs = slotContainers.map(el => el.querySelector<SVGSVGElement>(".rock-back .leadership__letter-svg"));
      const frontFaces = slotContainers.map(el => el.querySelector<HTMLElement>(".rock-front"));
      const backFaces = slotContainers.map(el => el.querySelector<HTMLElement>(".rock-back"));
      const frontPortraits = slotContainers.map(el =>
        Array.from(el.querySelectorAll<SVGGElement>(".rock-front .leadership__face-portrait"))
      );
      const backPortraits = slotContainers.map(el =>
        Array.from(el.querySelectorAll<SVGGElement>(".rock-back .leadership__face-portrait"))
      );
      const infoLayersBySlot = slotContainers.map(el =>
        Array.from(el.querySelectorAll<HTMLElement>(".leadership__info-layer"))
      );

      // Initialize each slot cleanly at 0deg (Group 0)
      gsap.set(flippers, { rotationY: 0, transformOrigin: "50% 50%", force3D: true });
      gsap.set(depthWrappers, { scale: 1, transformOrigin: "50% 50%", force3D: true });

      const syncSlotFromRotation = (slotIndex: number) => {
        const maxSteps = slotSteps[slotIndex];
        const rawRot = Number(gsap.getProperty(flippers[slotIndex], "rotationY")) || 0;
        const clampedRot = Math.max(0, Math.min(maxSteps * 180, rawRot));
        const step = maxSteps > 0 ? Math.min(maxSteps - 1, Math.floor(clampedRot / 180)) : 0;
        const angleInStep = maxSteps > 0 ? clampedRot - step * 180 : 0;

        // Subtle physical depth (scale 1 -> 0.96 -> 1) and shading (brightness 1 -> 0.85 -> 1)
        const edgeFactor = Math.sin((angleInStep * Math.PI) / 180);
        const depthScale = 1 - 0.04 * edgeFactor;
        const brightness = (1 - 0.15 * edgeFactor).toFixed(3);

        depthWrappers[slotIndex].style.transform = `scale3d(${depthScale.toFixed(4)}, ${depthScale.toFixed(4)}, 1)`;
        frontSvgs[slotIndex]?.style.setProperty("--face-brightness", brightness);
        backSvgs[slotIndex]?.style.setProperty("--face-brightness", brightness);

        // Double-buffered hidden-face assignment for >= 3 groups
        const evenGroup = step % 2 === 0 ? step : step + 1;
        const oddGroup = step % 2 === 0 ? step + 1 : step;

        for (const pg of frontPortraits[slotIndex]) {
          const gIdx = Number(pg.dataset.group);
          pg.style.display = gIdx === evenGroup ? "inline" : "none";
        }
        for (const pg of backPortraits[slotIndex]) {
          const gIdx = Number(pg.dataset.group);
          pg.style.display = gIdx === oddGroup ? "inline" : "none";
        }

        // Keep screen readers away from whichever face is currently turned away
        const backVisible = angleInStep >= 90 ? step % 2 === 0 : step % 2 === 1;
        frontFaces[slotIndex]?.setAttribute("aria-hidden", backVisible ? "true" : "false");
        backFaces[slotIndex]?.setAttribute("aria-hidden", backVisible ? "false" : "true");

        // Angle-synchronized stationary member caption transitions:
        // 0-70 deg: outgoing 1, incoming 0
        // 70-90 deg: outgoing fades 1 -> 0
        // 90-110 deg: incoming fades 0 -> 1
        // 110-180 deg: outgoing 0, incoming 1
        let outgoingOpacity = 1;
        let incomingOpacity = 0;
        if (maxSteps > 0) {
          if (angleInStep <= 70) {
            outgoingOpacity = 1;
            incomingOpacity = 0;
          } else if (angleInStep < 90) {
            outgoingOpacity = (90 - angleInStep) / 20;
            incomingOpacity = 0;
          } else if (angleInStep < 110) {
            outgoingOpacity = 0;
            incomingOpacity = (angleInStep - 90) / 20;
          } else {
            outgoingOpacity = 0;
            incomingOpacity = 1;
          }
        }

        const activeGroupForSlot = maxSteps > 0 && angleInStep >= 90 ? step + 1 : step;
        for (const layer of infoLayersBySlot[slotIndex]) {
          const gIdx = Number(layer.dataset.group);
          let op = 0;
          if (maxSteps === 0) {
            op = gIdx === 0 ? 1 : 0;
          } else if (gIdx === step) {
            op = outgoingOpacity;
          } else if (gIdx === step + 1) {
            op = incomingOpacity;
          }

          layer.style.opacity = op.toFixed(3);
          const isCurrent = gIdx === activeGroupForSlot;
          layer.classList.toggle("is-active", isCurrent);
          layer.setAttribute("aria-hidden", isCurrent ? "false" : "true");
          layer.style.pointerEvents = isCurrent ? "auto" : "none";

          const focusables = layer.querySelectorAll<HTMLElement>("a, button");
          for (const node of focusables) {
            node.tabIndex = isCurrent ? 0 : -1;
          }
        }
      };

      const syncAllSlots = () => {
        for (let s = 0; s < 4; s++) syncSlotFromRotation(s);
      };

      const tl = gsap.timeline({
        onUpdate: syncAllSlots,
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefresh: syncAllSlots,
        },
      });

      // Normalize each transition step to 1 unit:
      // 0% - 15%: hold current group
      // 15% - 85%: cascading 180deg Y-axis flip (stagger 0.12, duration 0.34)
      // 85% - 100%: hold new group
      for (let g = 0; g < totalSteps; g++) {
        const base = g;
        const activeFlippers = flippers.filter((_, slotIndex) => g < slotSteps[slotIndex]);
        if (activeFlippers.length) {
          tl.to(
            activeFlippers,
            {
              rotationY: (g + 1) * 180,
              duration: 0.34,
              stagger: 0.12,
              ease: "power2.inOut",
              transformOrigin: "50% 50%",
              force3D: true,
            },
            base + 0.15
          );
        }
      }

      // Ensure full end hold reaches exact normalized end (totalSteps)
      tl.set({}, {}, totalSteps);
      syncAllSlots();
    }, sectionRef);

    return () => ctx.revert();
  }, [teamMembers.length, hasMultiple, groups.length, reducedMotion]);

  if (!teamMembers.length) return null;

  return (
    <section
      ref={sectionRef}
      className={hasMultiple && !reducedMotion ? "leadership leadership--multi" : "leadership"}
      id="leadership"
      aria-label="Leadership"
      style={
        hasMultiple && !reducedMotion
          ? ({ "--team-groups": groups.length } as CSSProperties)
          : undefined
      }
    >
      <div className="leadership__sticky">
        <DotPattern variant="peach" />

        <div className="leadership__inner">
          <header className="leadership__header">
            <div className="leadership__accent-bar" aria-hidden="true" />
            <h2 className="leadership__title">
              <span className="leadership__title-line">
                <SlideUpText split="words" stagger={0.02} inView once>
                  Meet the creative minds
                </SlideUpText>
              </span>
              <span className="leadership__title-line">
                <SlideUpText split="words" stagger={0.02} delay={0.08} inView once>
                  behind Rock Castle
                </SlideUpText>
              </span>
            </h2>
            <p className="leadership__kicker">
              <span>Our Team</span>
              <span className="leadership__kicker-dot" aria-hidden="true" />
              <span>Our Strength</span>
            </p>
          </header>

          {reducedMotion ? (
            <div className="leadership__reduced-stack" ref={gridRef}>
              {groups.map((group, groupIndex) => (
                <div key={`reduced-group-${groupIndex}`} className="leadership__rock-grid">
                  {LETTER_SLOTS.map((slot, slotIndex) => {
                    const member = group[slotIndex];
                    if (!member) return null;
                    return (
                      <div key={member.id} className="leadership__member" data-slot={slotIndex}>
                        <div className="leadership__letter-stage">
                          <LetterArtwork
                            slot={slot}
                            clipPrefix={`${uid}-rm-${groupIndex}`}
                            groups={groups}
                            slotIndex={slotIndex}
                            faceParity={groupIndex % 2 === 0 ? 0 : 1}
                            defaultGroupIndex={groupIndex}
                          />
                        </div>
                        <div className="leadership__info">
                          <div className="leadership__info-layer is-active" data-group={groupIndex} data-slot={slotIndex}>
                            <MemberInfo member={member} tabbable />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="leadership__rock-grid" ref={gridRef}>
              {LETTER_SLOTS.map((slot, slotIndex) => (
                <div key={slot.id} className="leadership__member" data-slot={slotIndex}>
                  <div className="leadership__letter-stage rock-scene">
                    <div className="rock-depth">
                      <div className="rock-flipper">
                        <div className="rock-face rock-front" aria-hidden="false">
                          <LetterArtwork
                            slot={slot}
                            clipPrefix={`${uid}-front`}
                            groups={groups}
                            slotIndex={slotIndex}
                            faceParity={0}
                            defaultGroupIndex={0}
                          />
                        </div>
                        {hasMultiple && (
                          <div className="rock-face rock-back" aria-hidden="true">
                            <LetterArtwork
                              slot={slot}
                              clipPrefix={`${uid}-back`}
                              groups={groups}
                              slotIndex={slotIndex}
                              faceParity={1}
                              defaultGroupIndex={1}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="leadership__info">
                    {groups.map((group, groupIndex) => {
                      const member = group[slotIndex];
                      if (!member) return null;
                      const isActive = groupIndex === 0;
                      return (
                        <div
                          key={member.id}
                          className={`leadership__info-layer${isActive ? " is-active" : ""}`}
                          data-group={groupIndex}
                          data-slot={slotIndex}
                          aria-hidden={!isActive}
                          style={{ opacity: isActive ? 1 : 0 }}
                        >
                          <MemberInfo member={member} tabbable={isActive} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
