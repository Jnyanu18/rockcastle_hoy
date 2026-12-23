"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useSiteData } from "@/components/SiteDataProvider";
import Sparkle from "@/components/ui/Sparkle";
import DotPattern from "@/components/ui/DotPattern";
import {
  fields,
  preferredContactOptions,
  referralOptions,
  validate,
} from "@/lib/enquiry";
import "./BriefForm.css";

type BriefFormProps = {
  className?: string;
  compact?: boolean;
  active?: boolean;
};

export default function BriefForm({ className = "", compact = false, active = true }: BriefFormProps) {
  const { footer, categories, contact, whatsappNumber, social } = useSiteData();
  const cleanNumber = whatsappNumber.replace(/^\+/, "");
  const whatsappUrl = /^[1-9]\d{7,14}$/.test(cleanNumber) ? `https://wa.me/${cleanNumber}` : null;
  const id = useId();
  const pending = useRef(false);

  const [available, setAvailable] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "copied" | "unavailable" | "error">("idle");
  const [referenceCode, setReferenceCode] = useState("");
  const [emailCopied, setEmailCopied] = useState(false);

  const [preferredContact, setPreferredContact] = useState<string>("Email");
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

  const [primaryPhone, email, secondaryPhone] = footer.contact.lines;
  const Heading = compact ? "h2" : "h1";
  const busy = status === "sending";

  function clearError(fieldName: string) {
    if (errors[fieldName]) setErrors(prev => ({ ...prev, [fieldName]: "" }));
    if (status !== "idle") setStatus("idle");
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      // Clipboard denied — mailto link remains available
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || available === null) return;
    const form = event.currentTarget;
    const rawEntries = Object.fromEntries(new FormData(form)) as Record<string, unknown>;
    if (!compact) {
      rawEntries.preferredContact = preferredContact;
    }

    const { errors: nextErrors } = validate(rawEntries, { compact });
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) {
      setStatus("idle");
      const target = form.elements.namedItem(first) as HTMLElement | null;
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus();
      return;
    }

    if (!available) {
      const text = fields
        .filter(({ name }) => rawEntries[name])
        .map(({ name, label }) => `${label} — ${rawEntries[name]}`)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
      } catch {
        setStatus("unavailable");
      }
      return;
    }

    pending.current = true;
    setStatus("sending");
    setReferenceCode("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...rawEntries, _compact: compact }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.sent === true) {
        form.reset();
        setPreferredContact("Email");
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

  if (compact) {
    const compactFields = fields.filter(f => f.compact);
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
          {available === false && (
            <p>Online submission is unavailable. Copy your enquiry below and send it to <a href={`mailto:${email}`}>{email}</a>.</p>
          )}
          <input name="website" autoComplete="off" tabIndex={-1} aria-hidden className="brief-trap" />
          {compactFields.map(({ name, label, type, required, max, auto, placeholder }) => {
            const fieldId = `${id}-${name}`;
            const attributes = {
              name,
              id: fieldId,
              required,
              disabled: busy,
              autoComplete: auto,
              placeholder,
              "aria-invalid": Boolean(errors[name]),
              "aria-describedby": errors[name] ? `${fieldId}-error` : undefined,
              onChange: () => clearError(name),
            };
            return (
              <div className="brief-field" key={name}>
                <label htmlFor={fieldId}>{label}{required && " *"}</label>
                {type === "select" ? (
                  <select {...attributes}>
                    <option value="">Select a service</option>
                    {categories.map(service => <option key={service.id}>{service.title}</option>)}
                  </select>
                ) : type === "textarea" ? (
                  <textarea {...attributes} rows={3} maxLength={max} />
                ) : <input {...attributes} type={type} maxLength={max} />}
                {errors[name] && <p id={`${fieldId}-error`} role="alert">{errors[name]}</p>}
              </div>
            );
          })}
          <button type="submit" className="brief-submit-btn" disabled={busy || available === null}>
            {busy ? "Sending…" : available === false ? "Copy enquiry" : "Send enquiry ↗"}
          </button>
          <p role="status">
            {status === "copied" && <>Copied, not sent. Paste your enquiry into an email to <a href={`mailto:${email}`}>{email}</a>.</>}
            {status === "sent" && "Thank you. Your enquiry was sent."}
            {status === "unavailable" && <>The form is currently unavailable. Your enquiry was not sent. Please email <a href={`mailto:${email}`}>{email}</a>.</>}
            {status === "error" && <>We couldn’t confirm delivery. Try again or email <a href={`mailto:${email}`}>{email}</a>.</>}
          </p>
        </form>
      </section>
    );
  }

  return (
    <section id="brief" className={`contact-shell study-band--peach ${className}`}>
      <DotPattern variant="peach" />
      <div className="contact-wrap">
        {/* Top Editorial Masthead */}
        <header className="contact-masthead">
          <div className="contact-masthead__top">
            <Link href="/" className="contact-back">
              <span aria-hidden="true">←</span> Back to home
            </Link>
            <div className="contact-masthead__meta">
              <span className="contact-eyebrow">{contact.label}<i /></span>
              <span className="contact-index">[ {contact.index} ]</span>
            </div>
          </div>

          <div className="contact-masthead__titles">
            <Heading id={`${id}-heading`} className="contact-masthead__h1">
              Let’s turn your brief into an unforgettable experience.
            </Heading>
            <p className="contact-masthead__lead">{contact.heading}</p>
          </div>
        </header>

        {/* Full-Page 38% / 62% Asymmetric Ratio Split */}
        <div className="contact-split">
          {/* Left ~38%: Direct Studio Channels */}
          <aside className="contact-rail" aria-label="Studio contact details">
            <div className="contact-studio-card">
              <div className="contact-studio-card__head">
                <span className="contact-eyebrow-light">Direct Channels<i /></span>
                <Sparkle size={26} className="contact-studio-card__sparkle" />
              </div>

              <div className="contact-channel-group">
                <span className="contact-channel-label">Project Desk Email</span>
                <div className="contact-channel-row">
                  <a href={`mailto:${email}`} className="contact-channel-primary">{email}</a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="contact-copy-chip"
                    aria-label={`Copy ${email}`}
                  >
                    {emailCopied ? "Copied ✓" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="contact-channel-group">
                <span className="contact-channel-label">Phone &amp; WhatsApp</span>
                <div className="contact-phone-list">
                  <a href={`tel:${primaryPhone.replaceAll(" ", "")}`} className="contact-channel-link">
                    {primaryPhone}
                  </a>
                  {secondaryPhone && (
                    <a href={`tel:${secondaryPhone.replaceAll(" ", "")}`} className="contact-channel-link">
                      {secondaryPhone}
                    </a>
                  )}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-whatsapp-pill"
                    >
                      Message on WhatsApp <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="contact-channel-group">
                <span className="contact-channel-label">Studio &amp; Fabrication HQ</span>
                <address className="contact-address">
                  {footer.office.lines.map(line => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
              </div>

              <div className="contact-sla-grid">
                <div>
                  <span className="contact-channel-label">Response Time</span>
                  <p>Within 1 business day</p>
                </div>
                <div>
                  <span className="contact-channel-label">Studio Hours</span>
                  <p>Mon – Sat · 10:00 – 19:00 IST</p>
                </div>
              </div>

              <div className="contact-socials-row">
                {social.linkedin && (
                  <a href={social.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn <span aria-hidden="true">↗</span>
                  </a>
                )}
                {social.instagram && (
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </aside>

          {/* Right ~62%: Project Brief Sheet */}
          <div className="contact-sheet">
            <div className="contact-sheet__head">
              <div>
                <span className="contact-eyebrow">Project Brief &amp; Enquiry Inbox<i /></span>
                <h2>Share your requirement details</h2>
              </div>
              <p className="contact-sheet__hint">Fields marked <strong>*</strong> are required.</p>
            </div>

            {available === false && (
              <div className="contact-banner contact-banner--warn" role="note">
                Online submission is currently unavailable. Fill in your brief below to copy it directly and email{" "}
                <a href={`mailto:${email}`}>{email}</a>.
              </div>
            )}

            <form onSubmit={submit} noValidate aria-labelledby={`${id}-heading`} aria-busy={busy} className="contact-form">
              <input name="website" autoComplete="off" tabIndex={-1} aria-hidden className="brief-trap" />

              {/* Section 01: Contact & Company Details */}
              <fieldset className="contact-fieldset">
                <legend>
                  <span className="contact-step-num">[ 01 ]</span>
                  <span>Your &amp; Company Details</span>
                </legend>

                <div className="contact-grid-2">
                  <div className="brief-field">
                    <label htmlFor={`${id}-name`}>Your name *</label>
                    <input
                      id={`${id}-name`}
                      name="name"
                      type="text"
                      required
                      disabled={busy}
                      autoComplete="name"
                      maxLength={120}
                      placeholder="Priya Sharma"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? `${id}-name-error` : undefined}
                      onChange={() => clearError("name")}
                    />
                    {errors.name && <p id={`${id}-name-error`} role="alert">{errors.name}</p>}
                  </div>

                  <div className="brief-field">
                    <label htmlFor={`${id}-company`}>Company / Brand name *</label>
                    <input
                      id={`${id}-company`}
                      name="company"
                      type="text"
                      required
                      disabled={busy}
                      autoComplete="organization"
                      maxLength={150}
                      placeholder="Acme Brand Pvt. Ltd. (or Individual)"
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={errors.company ? `${id}-company-error` : undefined}
                      onChange={() => clearError("company")}
                    />
                    {errors.company && <p id={`${id}-company-error`} role="alert">{errors.company}</p>}
                  </div>

                  <div className="brief-field">
                    <label htmlFor={`${id}-email`}>Work email *</label>
                    <input
                      id={`${id}-email`}
                      name="email"
                      type="email"
                      required
                      disabled={busy}
                      autoComplete="email"
                      maxLength={254}
                      placeholder="you@company.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? `${id}-email-error` : undefined}
                      onChange={() => clearError("email")}
                    />
                    {errors.email && <p id={`${id}-email-error`} role="alert">{errors.email}</p>}
                  </div>

                  <div className="brief-field">
                    <label htmlFor={`${id}-phone`}>Contact number (Phone / WhatsApp) *</label>
                    <input
                      id={`${id}-phone`}
                      name="phone"
                      type="tel"
                      required
                      disabled={busy}
                      autoComplete="tel"
                      maxLength={30}
                      placeholder="+91 98XXX XXXXX"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? `${id}-phone-error` : undefined}
                      onChange={() => clearError("phone")}
                    />
                    {errors.phone && <p id={`${id}-phone-error`} role="alert">{errors.phone}</p>}
                  </div>

                  <div className="brief-field contact-field-full">
                    <span className="brief-field__label" id={`${id}-preferred-label`}>Preferred way to reach you</span>
                    <div className="contact-chip-row" role="radiogroup" aria-labelledby={`${id}-preferred-label`}>
                      {preferredContactOptions.map(option => {
                        const checked = preferredContact === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={checked}
                            disabled={busy}
                            onClick={() => {
                              setPreferredContact(option);
                              clearError("preferredContact");
                            }}
                            className={`contact-chip ${checked ? "is-selected" : ""}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </fieldset>

              {/* Section 02: Requirement Details & Brief */}
              <fieldset className="contact-fieldset">
                <legend>
                  <span className="contact-step-num">[ 02 ]</span>
                  <span>Requirement Details &amp; Brief</span>
                </legend>

                <div className="brief-field contact-field-full">
                  <div className="brief-label-row">
                    <label htmlFor={`${id}-message`}>Share more about your requirements / project brief *</label>
                    <span className="brief-char-count">{messageCount} / 5000</span>
                  </div>
                  <textarea
                    id={`${id}-message`}
                    name="message"
                    required
                    disabled={busy}
                    rows={6}
                    maxLength={5000}
                    placeholder="Share your objectives, key deliverables (stage, pavilion, activation, AV/tech, fabrication), brand guidelines, venue ideas, or anything else that helps us prepare a tailored response..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? `${id}-message-error` : undefined}
                    onChange={e => {
                      setMessageCount(e.target.value.length);
                      clearError("message");
                    }}
                  />
                  {errors.message && <p id={`${id}-message-error`} role="alert">{errors.message}</p>}
                </div>

                <div className="contact-grid-2">
                  <div className="brief-field">
                    <label htmlFor={`${id}-referenceUrl`}>Brief / RFP / reference deck link</label>
                    <input
                      id={`${id}-referenceUrl`}
                      name="referenceUrl"
                      type="url"
                      disabled={busy}
                      maxLength={500}
                      placeholder="https://drive.google.com/... or Notion / Figma"
                      aria-invalid={Boolean(errors.referenceUrl)}
                      aria-describedby={errors.referenceUrl ? `${id}-referenceUrl-error` : undefined}
                      onChange={() => clearError("referenceUrl")}
                    />
                    {errors.referenceUrl && <p id={`${id}-referenceUrl-error`} role="alert">{errors.referenceUrl}</p>}
                  </div>

                  <div className="brief-field">
                    <label htmlFor={`${id}-referralSource`}>How did you hear about Rock Castle?</label>
                    <select
                      id={`${id}-referralSource`}
                      name="referralSource"
                      disabled={busy}
                      defaultValue=""
                      onChange={() => clearError("referralSource")}
                    >
                      <option value="">Select an option</option>
                      {referralOptions.map(item => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                </div>

                <label className="contact-checkbox">
                  <input type="checkbox" name="ndaRequired" value="yes" disabled={busy} />
                  <span>Request a mutual NDA before sharing confidential decks, CAD files, or commercial budgets.</span>
                </label>
              </fieldset>

              {/* Form Actions & Live Feedback */}
              <div className="contact-submit-bar">
                <button
                  type="submit"
                  className="brief-submit-btn"
                  data-magnetic
                  data-magnetic-strength="0.18"
                  disabled={busy || available === null}
                >
                  {busy ? "Sending brief…" : available === false ? "Copy enquiry ↗" : "Submit project brief ↗"}
                </button>
                <p className="contact-submit-note">
                  Prefer direct email? Write to <a href={`mailto:${email}`}>{email}</a>
                </p>
              </div>

              <div role="status" className="contact-status-region">
                {status === "sent" && (
                  <div className="contact-banner contact-banner--success">
                    <strong>Project brief received{referenceCode ? ` · Ref ${referenceCode}` : ""}.</strong>
                    <span>
                      Thank you for reaching out. Our production desk will review your brief and reply within one business day.
                    </span>
                  </div>
                )}
                {status === "copied" && (
                  <div className="contact-banner contact-banner--warn">
                    Copied, not sent. Paste your brief into an email to <a href={`mailto:${email}`}>{email}</a>.
                  </div>
                )}
                {status === "unavailable" && (
                  <div className="contact-banner contact-banner--error">
                    Online submission is currently unavailable. Please email your brief directly to{" "}
                    <a href={`mailto:${email}`}>{email}</a>.
                  </div>
                )}
                {status === "error" && (
                  <div className="contact-banner contact-banner--error">
                    We couldn’t confirm delivery. Please try again or email{" "}
                    <a href={`mailto:${email}`}>{email}</a>.
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
