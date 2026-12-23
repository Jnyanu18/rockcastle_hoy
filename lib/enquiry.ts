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

export type EnquiryField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea";
  auto: string;
  max: number;
  required: boolean;
  enabled: boolean;
};

export const fields: EnquiryField[] = ([
  { name: "name", label: "Your name", type: "text", auto: "name", max: 120, required: true, enabled: true },
  { name: "company", label: "Company / Brand name", type: "text", auto: "organization", max: 150, required: true, enabled: true },
  { name: "email", label: "Work email", type: "email", auto: "email", max: 254, required: true, enabled: true },
  { name: "phone", label: "Contact number", type: "tel", auto: "tel", max: 30, required: true, enabled: true },
  { name: "message", label: "Requirement", type: "textarea", auto: "off", max: 5000, required: true, enabled: true },
] satisfies EnquiryField[]).filter(field => field.enabled);

export function validate(input: Record<string, unknown>) {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};

  for (const { name, label, max, required } of fields) {
    const raw = input[name];
    const value = typeof raw === "string" ? raw.trim() : "";
    values[name] = value;

    if (required && !value) {
      const target = name === "message" ? "requirement" : label.toLowerCase().replace(/^your\s+/, "");
      errors[name] = `Enter your ${target}.`;
    } else if (value.length > max) {
      errors[name] = `Use at most ${max} characters.`;
    } else if (value && name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors[name] = "Enter a valid email address.";
    } else if (value && name === "phone" && (!/^\+?[\d ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, "")))) {
      errors[name] = "Enter a phone number with 7 to 15 digits.";
    }
  }
  return { values, errors };
}
