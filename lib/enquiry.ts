import { categories } from "@/data/portfolio";

export const contactConfig = {
  presentation: "page" as "drawer" | "page",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  whatsappMessage: "Hello Rock Castle, I’d like to discuss an enquiry.",
  services: categories.map(category => category.title),
};

const number = contactConfig.whatsappNumber.trim().replace(/^\+/, "");
export const whatsappUrl = /^[1-9]\d{7,14}$/.test(number)
  ? `https://wa.me/${number}?text=${encodeURIComponent(contactConfig.whatsappMessage)}`
  : null;

export const preferredContactOptions = ["Email", "Phone Call", "WhatsApp", "Video Meeting"] as const;

export const referralOptions = [
  "Google Search",
  "LinkedIn",
  "Instagram",
  "Client / Partner Referral",
  "Attended a Rock Castle Event",
  "Other",
] as const;

export type EnquiryField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "url" | "select" | "textarea";
  auto: string;
  max: number;
  required: boolean;
  enabled: boolean;
  compact?: boolean;
  placeholder?: string;
};

export const fields: EnquiryField[] = ([
  { name: "name", label: "Your name", type: "text", auto: "name", max: 120, required: true, enabled: true, compact: true, placeholder: "Priya Sharma" },
  { name: "company", label: "Company / Brand name", type: "text", auto: "organization", max: 150, required: true, enabled: true, compact: true, placeholder: "Brand or organization (or Individual)" },
  { name: "email", label: "Work email", type: "email", auto: "email", max: 254, required: true, enabled: true, compact: true, placeholder: "you@company.com" },
  { name: "phone", label: "Contact number", type: "tel", auto: "tel", max: 30, required: true, enabled: true, compact: true, placeholder: "+91 98XXX XXXXX" },
  { name: "preferredContact", label: "Preferred contact method", type: "select", auto: "off", max: 60, required: false, enabled: true },
  { name: "service", label: "Service interested in", type: "select", auto: "off", max: 400, required: false, enabled: true, compact: true },
  { name: "message", label: "Requirement details / Share your brief", type: "textarea", auto: "off", max: 5000, required: true, enabled: true, compact: true, placeholder: "Share your objectives, key deliverables, creative vision, or anything else we should know..." },
  { name: "referenceUrl", label: "Brief / RFP / reference deck link", type: "url", auto: "url", max: 500, required: false, enabled: true, placeholder: "https://drive.google.com/... or Figma / Notion link" },
  { name: "referralSource", label: "How did you hear about us?", type: "select", auto: "off", max: 120, required: false, enabled: true },
  { name: "ndaRequired", label: "NDA requested", type: "text", auto: "off", max: 10, required: false, enabled: true },
] satisfies EnquiryField[]).filter(field => field.enabled);

export function validate(input: Record<string, unknown>, options: { compact?: boolean } = {}) {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const activeFields = options.compact
    ? fields.filter(f => f.compact)
    : fields.filter(f => f.name !== "service");

  for (const { name, label, max, required } of activeFields) {
    const raw = input[name];
    let value = typeof raw === "string" ? raw.trim() : "";
    if (name === "ndaRequired") {
      value = raw === true || value === "true" || value === "on" || value.toLowerCase() === "yes" ? "Yes" : "";
    }
    values[name] = value;

    if (required && !value) {
      const target = name === "message"
        ? "requirement details or project brief"
        : label.toLowerCase().replace(/^your\s+/, "");
      errors[name] = `Enter your ${target}.`;
    } else if (value.length > max) {
      errors[name] = `Use at most ${max} characters.`;
    } else if (value && name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors[name] = "Enter a valid email address.";
    } else if (value && name === "phone" && (!/^\+?[\d ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, "")))) {
      errors[name] = "Enter a phone number with 7 to 15 digits.";
    } else if (value && name === "referenceUrl") {
      try {
        const parsed = new URL(value);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          errors[name] = "Use a link starting with https:// or http://.";
        }
      } catch {
        errors[name] = "Enter a valid URL starting with https:// or http://.";
      }
    }
  }
  return { values, errors };
}
