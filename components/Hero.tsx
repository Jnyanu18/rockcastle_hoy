"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./Hero.css";
import HeroPlayCursor from "./HeroPlayCursor";
import HeroVideoModal from "./HeroVideoModal";
import DotPattern from "./ui/DotPattern";
import { useSiteData } from "@/components/SiteDataProvider";

export default function Hero() {
  const { videoSources } = useSiteData();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const src = mobile === null ? undefined : (mobile && videoSources.mobile) || videoSources.desktop;
  const poster = (mobile && videoSources.mobilePoster) || videoSources.poster;

  useEffect(() => {
    const media = matchMedia(videoSources.mobileQuery);
    const select = () => setMobile(media.matches && Boolean(videoSources.mobile));
    select();
    media.addEventListener("change", select);
    return () => media.removeEventListener("change", select);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || open || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => {
      video.pause();
      observer.disconnect();
    };
  }, [open, src]);

  const scrollDown = () => {
    const target = document.getElementById("about");
    if (!target) return;
    if (window.__lenis) window.__lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="sticky top-0 w-full overflow-hidden bg-ink text-canvas z-0">
      <h1 className="sr-only">Rock Castle — Experiences Un-Ltd.</h1>
      <video ref={videoRef} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden
        className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-black/45 pointer-events-none" />
      <DotPattern variant="hero" />
      <HeroPlayCursor onPlay={() => setOpen(true)} />
      <button type="button" className="hero-scroll-cue" onClick={scrollDown} aria-label="Scroll down">
        <span className="hero-scroll-cue__mouse" aria-hidden="true"><i /></span>
        <span className="hero-scroll-cue__label">Scroll</span>
      </button>
      <HeroVideoModal isOpen={open} onClose={close} videoSrc={src} poster={poster}
        title="Rock Castle — Experiences Un-Ltd." />
    </section>
  );
}
