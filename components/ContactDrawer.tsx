"use client";

import { useRef } from "react";
import useOverlay from "./hooks/useOverlay";
import BriefForm from "./sections/BriefForm";

export default function ContactDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLElement>(null);
  useOverlay(open, panel, onClose);
  return (
    <div className="contact-layer" inert={!open} aria-hidden={!open}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <aside ref={panel} role="dialog" aria-modal="true" aria-label="Contact Rock Castle" data-lenis-prevent>
        <button className="contact-dismiss" type="button" onClick={onClose} aria-label="Close contact">×</button>
        <BriefForm compact active={open} />
      </aside>
    </div>
  );
}
