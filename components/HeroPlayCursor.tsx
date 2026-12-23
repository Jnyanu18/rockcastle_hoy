"use client";

import type { PointerEvent } from "react";

function followPointer(event: PointerEvent<HTMLButtonElement>) {
  const button = event.currentTarget;
  if (event.pointerType !== "mouse") {
    delete button.dataset.tracking;
    return;
  }

  // Only the button receives pointer events, so offsets stay local to the hero.
  const { offsetX, offsetY } = event.nativeEvent;
  button.style.setProperty("--play-x", `${offsetX}px`);
  button.style.setProperty("--play-y", `${offsetY}px`);
  if (button.dataset.tracking === undefined) button.dataset.tracking = "";
}

function InwardSpoke({
  angle,
  word,
  slotWidth,
  animClass,
}: {
  angle: number;
  word: string;
  slotWidth: number;
  animClass: string;
}) {
  return (
    <span
      className="absolute h-[18px] w-[50px] overflow-hidden pointer-events-none select-none z-[1]"
      style={{
        left: "50%",
        top: "calc(50% - 9px)",
        transformOrigin: "0px 9px",
        transform: `rotate(${angle}deg)`,
      }}
    >
      <span className={`flex items-center will-change-transform ${animClass}`}>
        {[...Array(5)].map((_, i) => (
          <span
            key={i}
            style={{ width: `${slotWidth}px` }}
            className="shrink-0 flex items-center justify-center h-[18px]"
          >
            <span className="text-[11px] font-semibold text-[#ea7700] tracking-[0.03em] font-sans select-none whitespace-nowrap">
              {word}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * PlayCursorBadge
 * Renders the House of Yellow signature pale-yellow squircle badge.
 * The text "Play" (left & right) and "Video" (top & bottom) streams inwards along a "+" shape,
 * disappearing behind a small yellow circle hub at the centre, while the entire "+" assembly
 * rotates slowly clockwise.
 */
function PlayCursorBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`relative flex h-[88px] w-[88px] items-center justify-center rounded-[26px] bg-[#f4f6f9] text-[#0A192F] shadow-[0_10px_32px_rgba(0, 0, 0,0.38),inset_0_1px_1px_rgba(255, 255, 255,0.6)] border border-black/10 select-none overflow-hidden ${className}`}
    >
      {/* Slowly clockwise rotating "+" assembly */}
      <span
        className="absolute inset-0 flex items-center justify-center anim-plus-rotate pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Horizontal Line: "Play" streaming inwards from left and right towards center */}
        <InwardSpoke angle={0} word="Play" slotWidth={38} animClass="anim-spoke-play" />
        <InwardSpoke angle={180} word="Play" slotWidth={38} animClass="anim-spoke-play" />

        {/* Vertical Line: "Video" streaming inwards from top and bottom towards center */}
        <InwardSpoke angle={-90} word="Video" slotWidth={44} animClass="anim-spoke-video" />
        <InwardSpoke angle={90} word="Video" slotWidth={44} animClass="anim-spoke-video" />

        {/* Center Yellow Circle Hub: borderless, reduced size, text disappears behind it */}
        <span
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[16px] h-[16px] rounded-full bg-[#f4f6f9] z-10 pointer-events-none select-none"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}

export default function HeroPlayCursor({ onPlay }: { onPlay: () => void }) {
  return (
    <button
      type="button"
      className="hero-trigger absolute inset-0 z-20 w-full"
      aria-label="Play video"
      aria-haspopup="dialog"
      onPointerEnter={followPointer}
      onPointerMove={followPointer}
      onPointerLeave={event => { delete event.currentTarget.dataset.tracking; }}
      onPointerCancel={event => { delete event.currentTarget.dataset.tracking; }}
      onClick={onPlay}
    >
      <span className="hero-play" aria-hidden>
        <PlayCursorBadge />
      </span>
    </button>
  );
}
