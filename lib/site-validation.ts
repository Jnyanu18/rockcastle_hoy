import { z } from "zod";
import { mediaBase } from "./site-store";
import type { SiteData } from "./site-data";

const text = (max = 500) => z.string().trim().min(1).max(max);
const draftText = (max = 500) => z.string().trim().max(max);
const optionalText = (max = 2000) => z.string().trim().max(max).optional();
const media = z.string().max(500).refine(value => value === "" || (
  (/^\/[A-Za-z0-9/_\-.]+$/.test(value) && !value.includes("..")) || value.startsWith(mediaBase())
), "Use an uploaded file or a site asset.");
const requiredMedia = media.refine(Boolean, "Choose an image.");
const webUrl = z.string().trim().max(500).refine(value => !value || /^https:\/\/[^\s]+$/i.test(value), "Use an HTTPS URL.");
const photo = z.object({ src: media, alt: draftText(220), width: z.number().int().min(1).max(10000), height: z.number().int().min(1).max(10000) });
const status = z.enum(["draft", "published"]);
const common = { id: text(100), order: z.number().int().min(0).max(10000), status };
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.").max(100);
const aliases = z.array(slug).max(30).optional();
const category = z.object({ ...common, slug: z.union([z.literal(""), slug]), aliases, title: draftText(150), shortDescription: draftText(1000), services: draftText(1000), coverImage: photo, galleryImages: z.array(photo).max(30), displayOrder: z.number().int().min(0).max(10000) });
const study = z.object({
  ...common, slug: z.union([z.literal(""), slug]), aliases, brand: draftText(150), title: draftText(150),
  heroHeading: optionalText(200), heroTagline: optionalText(200), heroImage: photo, heroFocal: optionalText(60), cardImage: photo.optional(),
  briefHeading: optionalText(200), introduction: optionalText(), brief: optionalText(),
  conceptHeading: optionalText(300), assignment: optionalText(),
  challenges: optionalText(), challengeImages: z.array(photo).max(12).optional(),
  strategy: optionalText(),
  behindHeading: optionalText(200), execution: optionalText(),
  craftingLabel: optionalText(100), crafting: optionalText(), craftingImages: z.array(photo).max(12).optional(),
  production: optionalText(), productionImages: z.array(photo).max(12).optional(),
  onGround: optionalText(), onGroundImages: z.array(photo).max(12).optional(),
  outcomeLabel: optionalText(100), outcomeHeading: optionalText(300), results: optionalText(),
  outcomeReach: optionalText(600), outcomeEngagement: optionalText(600), outcomeBusiness: optionalText(600),
  outcomeMetrics: z.array(z.object({ value: draftText(50), label: draftText(200) })).max(6).optional(),
  highlightCaptions: z.array(z.object({ title: draftText(150), subtitle: draftText(400) })).max(40).optional(),
  galleryImages: z.array(photo).max(40).optional(), video: media.optional(),
});
const award = z.object({ ...common, year: draftText(20), title: draftText(200) });
const logo = z.object({ ...common, name: draftText(150), src: media, alt: draftText(220) });
const team = z.object({ ...common, name: draftText(150), role: draftText(200), photo: media, alt: draftText(220), linkedin: webUrl.optional(), instagram: webUrl.optional() });
const fisheyeItem = z.object({ id: text(100), order: z.number().int().min(0).max(10000), title: text(150), category: text(100), image: photo });
const fisheye = z.object({
  label: z.object({ kicker: text(100), title: text(200), caption: text(150), position: z.number().int().min(0).max(7) }),
  items: z.array(fisheyeItem).length(7),
});
const strings = (max: number, length: number) => z.array(text(max)).length(length);

export const siteSchema = z.object({
  revision: z.number().int().min(1),
  about: z.object({ label: text(100), title: strings(200, 2), intro: text(3000), sub: strings(500, 2) }),
  featured: z.object({ showFilters: z.boolean(), expansion: z.number().min(0).max(2), intro: text(3000) }),
  fisheye,
  videoSources: z.object({ desktop: requiredMedia, film: media, mobile: media, mobileQuery: text(200), poster: requiredMedia, mobilePoster: media, social: requiredMedia }),
  stats: z.object({ index: text(10), label: text(100), heading: text(3000), mobile: z.object({ label: text(200), body: text(2000) }), figures: z.array(z.object({ label: text(100), value: text(50) })).max(12) }),
  social: z.object({ linkedin: webUrl, instagram: webUrl, showInstagram: z.boolean() }),
  whatsappNumber: z.string().trim().max(16).refine(value => !value || /^\+?[1-9]\d{7,14}$/.test(value), "Use an international number with 8 to 15 digits."),
  contact: z.object({ index: text(10), label: text(100), heading: text(2000), subheading: text(500), cta: text(100), href: z.literal("/contact") }),
  footer: z.object({ logo: requiredMedia, office: z.object({ title: text(100), lines: z.array(text(200)).min(1).max(8) }),
    contact: z.object({ title: text(100), lines: z.tuple([z.string().trim().regex(/^\+?[\d ().-]{7,30}$/), z.email(), z.string().trim().regex(/^\+?[\d ().-]{7,30}$/)]) }), sitemap: z.unknown(), join: z.unknown(), copyright: text(300), legal: z.unknown() }),
  storyIntro: z.object({ line1: text(200), line2: text(200), desc: text(2000) }),
  categories: z.array(category).max(100), caseStudies: z.array(study).max(200), awards: z.array(award).max(100), logos: z.array(logo).max(200), team: z.array(team).max(40),
});

export function validateSiteData(input: unknown): SiteData {
  const parsed = siteSchema.parse(input) as SiteData;
  for (const collection of [parsed.fisheye.items, parsed.categories, parsed.caseStudies, parsed.awards, parsed.logos, parsed.team]) {
    if (new Set(collection.map(x => x.id)).size !== collection.length) throw new Error("Entry IDs must be unique.");
  }
  for (const collection of [parsed.categories, parsed.caseStudies]) {
    const slugs = collection.flatMap(x => [x.slug, ...(x.aliases ?? [])]).filter(Boolean);
    if (new Set(slugs).size !== slugs.length) throw new Error("Slugs and previous slugs must be unique.");
  }
  if (parsed.team.filter(x => x.status === "published").length > 12) throw new Error("The ROCK scroll showcase supports up to twelve published team entries (three groups of four).");
  const checkPhoto = (value: { src: string; alt: string }, label: string) => { if (!value.src || !value.alt) throw new Error(`${label} needs an image and alt text before publishing.`); };
  for (const item of parsed.fisheye.items) checkPhoto(item.image, item.title || "Fisheye tile");
  for (const item of parsed.categories.filter(x => x.status === "published")) {
    if (!item.slug || !item.title || !item.shortDescription || !item.services) throw new Error("Published featured entries need a slug, title, description and services.");
    checkPhoto(item.coverImage, item.title);
    item.galleryImages.forEach(photo => checkPhoto(photo, item.title));
  }
  for (const item of parsed.caseStudies.filter(x => x.status === "published")) {
    if (!item.slug || !item.brand || !item.title) throw new Error("Published case studies need a slug, brand and title.");
    checkPhoto(item.heroImage, item.title);
    if (item.cardImage?.src) checkPhoto(item.cardImage, item.title);
    for (const photos of [item.galleryImages, item.craftingImages, item.productionImages, item.onGroundImages, item.challengeImages]) {
      (photos ?? []).forEach(photo => checkPhoto(photo, item.title));
    }
  }
  for (const item of parsed.awards.filter(x => x.status === "published")) if (!item.year || !item.title) throw new Error("Published awards need a year and title.");
  for (const item of parsed.logos.filter(x => x.status === "published")) if (!item.name || !item.src || !item.alt) throw new Error("Published clients need a name, logo and alt text.");
  for (const item of parsed.team.filter(x => x.status === "published")) if (!item.name || !item.role || !item.photo || !item.alt) throw new Error("Published team members need a name, role, portrait and alt text.");
  return parsed;
}
