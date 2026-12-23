"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import useOverlay from "./hooks/useOverlay";
import { createPortal } from "react-dom";

interface HeroVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoSrc?: string;
  poster?: string;
  title?: string;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function HeroVideoModal({
  isOpen,
  onClose,
  videoSrc,
  poster,
  title = "Rock Castle Showreel",
}: HeroVideoModalProps) {
  const dialog = useRef<HTMLDivElement>(null);
  useOverlay(isOpen, dialog, onClose);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failed, setFailed] = useState(false);
  const [fit, setFit] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const videoRef = useRef<HTMLVideoElement & { webkitEnterFullscreen?: () => void }>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const update = () => setFullscreen(document.fullscreenElement === dialog.current);
    update();
    setCanFullscreen(document.fullscreenEnabled || Boolean(videoRef.current?.webkitEnterFullscreen));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, [isOpen]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await dialog.current?.requestFullscreen();
      else videoRef.current?.webkitEnterFullscreen?.();
    } catch {
      // The host can disallow native fullscreen. The viewport player stays usable.
      setCanFullscreen(false);
    }
  };

  // Keep playback intent across a source switch, including a paused orientation change.
  const resumeAt = useRef(0);
  const wantsPlayback = useRef(true);
  useEffect(() => {
    if (!isOpen) {
      resumeAt.current = 0;
      wantsPlayback.current = true;
      setCurrentTime(0);
      setDuration(0);
      setFit(false);
      setIsDragging(false);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    setFailed(false);
    setShowControls(true);
    if (wantsPlayback.current) video.play().catch(() => setIsPlaying(false));
    return () => {
      video.pause();
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isOpen, videoSrc]);

  // Handle auto-hiding controls during playback
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying && !isDragging) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 2800);
    }
  }, [isPlaying, isDragging]);

  useEffect(() => {
    if (isOpen) resetControlsTimer();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isOpen, resetControlsTimer]);

  // Play / Pause toggle
  const togglePlay = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    wantsPlayback.current = video.paused;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
    resetControlsTimer();
  }, [resetControlsTimer]);

  // Mute / Unmute toggle
  const toggleMute = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    resetControlsTimer();
  }, [resetControlsTimer]);

  // Video time updates
  const handleTimeUpdate = () => {
    if (!videoRef.current || isDragging) return;
    if (!videoRef.current.readyState) return;
    resumeAt.current = videoRef.current.currentTime;
    setCurrentTime(resumeAt.current);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    if (resumeAt.current) videoRef.current.currentTime = Math.min(resumeAt.current, videoRef.current.duration);
    setDuration(videoRef.current.duration);
    setIsMuted(videoRef.current.muted);
  };

  // Timeline scrubber scrubbing
  const seekToPosition = (clientX: number) => {
    const bar = progressBarRef.current;
    const video = videoRef.current;
    if (!bar || !video || duration <= 0) return;

    const rect = bar.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newTime = pos * duration;
    resumeAt.current = newTime;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Keyboard shortcut controls
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " && e.target instanceof HTMLButtonElement) return;
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "m") {
        e.preventDefault();
        toggleMute();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (videoRef.current) {
          videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (videoRef.current) {
          videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, togglePlay, toggleMute, duration]);

  if (!isOpen) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      onFocus={resetControlsTimer}
      aria-modal="true"
      aria-label={title}
      onMouseMove={resetControlsTimer}
      onClick={togglePlay}
      className="fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-black select-none overflow-hidden"
    >
      {/* ========================================================
          TOP RIGHT: Circular White Close Button with Dark Cross
          ======================================================== */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close video player"
        className="fixed top-5 right-5 sm:top-7 sm:right-7 z-[1000000] flex h-11 w-11 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-canvas text-[#0A192F] shadow-[0_6px_24px_rgba(0, 0, 0,0.55)] transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* ========================================================
          VIDEO CONTAINER: Cinematic Video Viewport
          ======================================================== */}
      <div className="relative flex h-full w-full items-center justify-center">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={poster}
          muted={isMuted}
          onError={() => setFailed(true)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          playsInline
          loop
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          className={fit ? "h-full w-full object-contain" : "h-full w-full object-cover"}
        />

        {failed && <p role="alert" className="absolute top-24 text-center text-white">The video could not load. Please close and try again.</p>}
      </div>

      {/* ========================================================
          BOTTOM CONTROL BAR: Play/Pause, Scrubber, Time, Mute
          ======================================================== */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`focus-within:!opacity-100 fixed bottom-0 left-0 right-0 z-[1000000] px-5 pb-6 sm:px-10 sm:pb-8 pt-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-300 ${
          showControls || !isPlaying ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 sm:gap-5">
          {/* Play / Pause Toggle Button */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
            className="flex h-11 w-11 items-center justify-center text-[#ea7700] transition-transform duration-150 hover:scale-110 active:scale-90 cursor-pointer"
          >
            {isPlaying ? (
              // Pause Icon (two vertical bars matching image)
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              // Play Icon (triangle)
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 3 20 12 6 21 6 3" />
              </svg>
            )}
          </button>

          {/* Interactive Timeline Scrubber Track */}
          <div
            ref={progressBarRef}
            tabIndex={0}
            style={{ touchAction: "none" }}
            onPointerDown={e => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsDragging(true);
              seekToPosition(e.clientX);
            }}
            onPointerMove={e => { if (isDragging) seekToPosition(e.clientX); }}
            onLostPointerCapture={() => setIsDragging(false)}
            role="slider"
            aria-label="Video scrubber"
            aria-valuemin={0}
            aria-valuemax={duration}
            aria-valuenow={currentTime}
            className="group relative flex flex-1 h-5 items-center cursor-pointer select-none"
          >
            {/* Background Track */}
            <div className="h-1 w-full rounded-full bg-canvas/25 overflow-hidden transition-all duration-150 group-hover:h-1.5" />

            {/* Filled Progress Bar */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 group-hover:h-1.5 rounded-full bg-[#ea7700] pointer-events-none transition-all duration-150"
              style={{ width: `${progressPercent}%` }}
            />

            {/* Scrubber Yellow Knob Thumb (Matches Reference Image 2) */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[#ea7700] shadow-[0_2px_8px_rgba(0, 0, 0,0.5)] border border-black/10 transition-transform duration-150 group-hover:scale-125 pointer-events-none"
              style={{ left: `${progressPercent}%` }}
            />
          </div>

          {/* Time Display */}
          <div className="hidden sm:block text-[12px] font-mono tracking-wider text-canvas/80 select-none whitespace-nowrap">
            <span>{formatTime(currentTime)}</span>
            <span className="mx-1 text-canvas/40">/</span>
            <span>{formatTime(duration)}</span>
          </div>

          <button
            type="button"
            aria-label={fit ? "Fill screen" : "Fit entire video"}
            onClick={() => { setFit(value => !value); resetControlsTimer(); }}
            className="h-11 min-w-11 cursor-pointer text-xs font-semibold tracking-wider uppercase text-white hover:text-[#ee7d2e]"
          >
            {fit ? "Fill" : "Fit"}
          </button>

          {/* Audio Mute / Unmute Button */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            className="flex h-11 w-11 items-center justify-center text-canvas/80 transition-colors duration-150 hover:text-[#ea7700] cursor-pointer"
          >
            {isMuted ? (
              // Muted Icon
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              // Audio Playing Icon
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>
          {canFullscreen && (
            <button type="button" onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="grid h-11 w-11 place-items-center text-white hover:text-[#ee7d2e] cursor-pointer">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={fullscreen
                  ? "M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"
                  : "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"} />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
