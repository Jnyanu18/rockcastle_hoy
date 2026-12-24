"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSiteData } from "@/components/SiteDataProvider";
import DotPattern from "@/components/ui/DotPattern";
import { fields, validate } from "@/lib/enquiry";
import "./BriefForm.css";

type BriefFormProps = {
  className?: string;
  compact?: boolean;
  active?: boolean;
};

export default function BriefForm({ className = "", compact = false, active = true }: BriefFormProps) {
  const { footer, contact, whatsappNumber } = useSiteData();
  const cleanNumber = whatsappNumber.replace(/^\+/, "");
  const whatsappUrl = /^[1-9]\d{7,14}$/.test(cleanNumber) ? `https://wa.me/${cleanNumber}` : null;
  const id = useId();
  const pending = useRef(false);

  const [available, setAvailable] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "unavailable" | "error">("idle");
  const [referenceCode, setReferenceCode] = useState("");
  const [messageCount, setMessageCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    fetch("/api/enquiries", { signal: controller.signal, cache: "no-store" })
      .then(response => response.json())
      .then(result => setAvailable(result.available === true))
      .catch(() => { if (!controller.signal.aborted) setAvailable(false); });
    return () => controller.abort();
  }, [active]);

  const [primaryPhone, email] = footer.contact.lines;
  const Heading = compact ? "h2" : "h1";
  const busy = status === "sending";

  function clearError(fieldName: string) {
    if (errors[fieldName]) setErrors(prev => ({ ...prev, [fieldName]: "" }));
    if (status !== "idle") setStatus("idle");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || available === null) return;
    const form = event.currentTarget;
    const rawEntries = Object.fromEntries(new FormData(form)) as Record<string, unknown>;

    const { errors: nextErrors } = validate(rawEntries);
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) {
      setStatus("idle");
      const target = form.elements.namedItem(first) as HTMLElement | null;
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus();
      return;
    }

    // Backend not connected yet: the form looks and validates normally, then shows a polite fallback.
    if (!available) {
      setStatus("unavailable");
      return;
    }

    pending.current = true;
    setStatus("sending");
    setReferenceCode("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rawEntries),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.sent === true) {
        form.reset();
        setMessageCount(0);
        setReferenceCode(typeof result.reference === "string" ? result.reference : "");
        setStatus("sent");
      } else if (response.status === 422 && result.errors) {
        setErrors(result.errors);
        setStatus("idle");
      } else {
        setStatus(response.status === 503 ? "unavailable" : "error");
      }
    } catch {
      setStatus("error");
    } finally {
      pending.current = false;
    }
  }

  const fieldProps = (name: string, extra: Record<string, unknown> = {}) => ({
    id: `${id}-${name}`,
    name,
    disabled: busy,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    ...extra,
  });

  const placeholders: Record<string, string> = {
    name: "Your full name",
    company: "Your company or brand",
    email: "you@company.com",
    phone: "+91 98102 22642",
    message: "Share a quick line about your event, activation, timeline, or brief.",
  };

  const renderField = ({ name, label, type, required, max, auto }: (typeof fields)[number]) => (
    <div className={`brief-field${type === "textarea" ? " contact-field-full" : ""}`} key={name}>
      {type === "textarea" ? (
        <div className="brief-label-row">
          <label htmlFor={`${id}-${name}`}>{label}{required && "*"}</label>
          <span className="brief-char-count">{messageCount} / {max}</span>
        </div>
      ) : (
        <label htmlFor={`${id}-${name}`}>{label}{required && "*"}</label>
      )}
      {type === "textarea" ? (
        <textarea
          {...fieldProps(name, { required })}
          rows={compact ? 3 : 3}
          maxLength={max}
          placeholder={placeholders[name]}
          onChange={e => { setMessageCount(e.target.value.length); clearError(name); }}
        />
      ) : (
        <input
          {...fieldProps(name, { required })}
          type={type}
          autoComplete={auto}
          maxLength={max}
          placeholder={placeholders[name]}
          onChange={() => clearError(name)}
        />
      )}
      {errors[name] && <p id={`${id}-${name}-error`} role="alert">{errors[name]}</p>}
    </div>
  );

  const statusMessages = (
    <>
      {status === "sent" && (
        <div className="contact-banner contact-banner--success">
          <strong>Thank you{referenceCode ? ` · Ref ${referenceCode}` : ""}.</strong>
          <span>Your enquiry was sent. We will reply within one business day.</span>
        </div>
      )}
      {status === "unavailable" && (
        <div className="contact-banner contact-banner--error">
          We can’t take enquiries through this form just yet. Please email us at{" "}
          <a href={`mailto:${email}`}>{email}</a>.
        </div>
      )}
      {status === "error" && (
        <div className="contact-banner contact-banner--error">
          We couldn’t confirm delivery. Please try again or email <a href={`mailto:${email}`}>{email}</a>.
        </div>
      )}
    </>
  );

  if (compact) {
    return (
      <section className={`brief brief--compact ${className}`}>
        <header>
          <Heading id={`${id}-heading`}>{contact.label}</Heading>
          <p>{contact.heading}</p>
          <a href={`mailto:${email}`}>{email}</a>
          <a href={`tel:${primaryPhone.replaceAll(" ", "")}`}>{primaryPhone}</a>
          {whatsappUrl && <a target="_blank" rel="noopener noreferrer" href={whatsappUrl}>WhatsApp ↗</a>}
        </header>
        <form onSubmit={submit} noValidate aria-labelledby={`${id}-heading`} aria-busy={busy}>
          <input name="website" autoComplete="off" tabIndex={-1} aria-hidden className="brief-trap" />
          {fields.map(renderField)}
          <button type="submit" className="brief-submit-btn" disabled={busy || available === null}>
            {busy ? "Sending…" : "Send enquiry ↗"}
          </button>
          <div role="status">{statusMessages}</div>
        </form>
      </section>
    );
  }

  const [detailFields, messageField] = [fields.filter(f => f.type !== "textarea"), fields.find(f => f.type === "textarea")];

  return (
    <section id="brief" className={`contact-shell study-band--peach ${className}`}>
      <DotPattern variant="peach" />
      <div className="contact-wrap">
        <div className="contact-split">
          <header className="contact-intro">
            <div className="contact-masthead__meta">
              <span className="contact-eyebrow">{contact.label}<i /></span>
              <span className="contact-index">[ {contact.index} ]</span>
            </div>

            <Heading id={`${id}-heading`} className="contact-masthead__h1">
              Let’s turn your brief into an unforgettable experience.
            </Heading>
            <p className="contact-masthead__lead">
              An experiential partner with architectural vision, speed and unyielding scale.
            </p>

            {/* Brand-matched sculptural orange ribbon accent */}
            <div className="contact-sculpture" aria-hidden="true">
              <svg viewBox="0 0 360 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="contact-sculpture__svg">
                <defs>
                  <linearGradient id="rc-ribbon-a" x1="40" y1="20" x2="310" y2="210" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffb37b" />
                    <stop offset="45%" stopColor="#ee7d2e" />
                    <stop offset="100%" stopColor="#b84a0b" />
                  </linearGradient>
                  <radialGradient id="rc-ribbon-spec" cx="38%" cy="32%" r="60%">
                    <stop offset="0%" stopColor="#ffe5d0" stopOpacity="0.85" />
                    <stop offset="45%" stopColor="#ee7d2e" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#9d3c06" stopOpacity="0" />
                  </radialGradient>
                  <filter id="rc-ribbon-shadow" x="-15%" y="-15%" width="135%" height="145%">
                    <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#8a3808" floodOpacity="0.22" />
                  </filter>
                </defs>
                <g filter="url(#rc-ribbon-shadow)" transform="rotate(-14 180 120)">
                  <rect x="44" y="48" width="96" height="142" rx="48" fill="url(#rc-ribbon-a)" />
                  <rect x="132" y="34" width="96" height="156" rx="48" fill="url(#rc-ribbon-a)" />
                  <rect x="220" y="52" width="96" height="142" rx="48" fill="url(#rc-ribbon-a)" />
                  <rect x="44" y="48" width="96" height="142" rx="48" fill="url(#rc-ribbon-spec)" />
                  <rect x="132" y="34" width="96" height="156" rx="48" fill="url(#rc-ribbon-spec)" />
                  <rect x="220" y="52" width="96" height="142" rx="48" fill="url(#rc-ribbon-spec)" />
                </g>
              </svg>
            </div>
          </header>

          <div className="contact-sheet">
            <form onSubmit={submit} noValidate aria-labelledby={`${id}-heading`} aria-busy={busy} className="contact-form">
              <input name="website" autoComplete="off" tabIndex={-1} aria-hidden className="brief-trap" />

              <div className="contact-grid-2">{detailFields.map(renderField)}</div>
              {messageField && renderField(messageField)}

              <div className="contact-submit-bar">
                <button
                  type="submit"
                  className="brief-submit-btn"
                  data-magnetic
                  data-magnetic-strength="0.18"
                  disabled={busy || available === null}
                >
                  {busy ? "Sending…" : "Send enquiry ↗"}
                </button>
                <p className="contact-submit-note">
                  We reply within one business day, or reach us at{" "}
                  <a href={`mailto:${email}`}>{email}</a>.
                </p>
              </div>

              <div role="status" className="contact-status-region">{statusMessages}</div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
