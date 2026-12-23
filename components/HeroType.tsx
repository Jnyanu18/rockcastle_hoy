import { heroType } from "@/lib/content";

// One continuous lettering treatment, independent of the supplied brand marks.
// The optional font slot accepts an approved family via --font-hand.
export default function HeroType() {
  return (
    <div className="hero-signature" aria-hidden="true">
      {heroType.useHandFont ? (
        <span className="hero-script">{heroType.rock}</span>
      ) : (
        <svg viewBox="0 0 360 112" fill="none" stroke="currentColor" strokeWidth="6"
          strokeLinecap="round" strokeLinejoin="round">
          <path className="hero-ink-base" d={heroType.stroke} />
          <path className="hero-ink" pathLength="1" d={heroType.stroke} />
        </svg>
      )}
      <span className="hero-castle">
        {Array.from(heroType.castle).map((letter, i) => (
          <span key={i} style={{ animationDelay: `${i * 70}ms` }}>{letter}</span>
        ))}
      </span>
    </div>
  );
}
