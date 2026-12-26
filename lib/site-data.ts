import { about, clients, contact, footer, social, stats, videoSources } from "@/lib/content";
import { categories, caseStudies, featured, fisheye, type Category, type CaseStudy, type Photo } from "@/data/portfolio";
import { teamMembers, type TeamMember } from "@/data/team";

export type Publishable = { id: string; order: number; status: "draft" | "published" };
export type CategoryEntry = Category & Publishable & { aliases?: string[] };
export type StudyEntry = CaseStudy & Publishable & { aliases?: string[] };
export type AwardEntry = Publishable & { year: string; title: string };
export type LogoEntry = Publishable & { name: string; src: string; alt: string };
export type TeamEntry = TeamMember & Publishable & { alt: string };
export type FisheyeItem = { id: string; order: number; title: string; category: string; image: Photo };
export type FisheyeData = {
  label: { kicker: string; title: string; caption: string; position: number };
  items: FisheyeItem[];
};

export type SiteData = {
  revision: number;
  about: typeof about;
  featured: typeof featured;
  fisheye: FisheyeData;
  videoSources: typeof videoSources;
  stats: typeof stats;
  social: typeof social;
  whatsappNumber: string;
  contact: typeof contact;
  footer: typeof footer;
  storyIntro: { line1: string; line2: string; desc: string };
  categories: CategoryEntry[];
  caseStudies: StudyEntry[];
  awards: AwardEntry[];
  logos: LogoEntry[];
  team: TeamEntry[];
};

export const initialData: SiteData = {
  revision: 1,
  about, featured, fisheye, videoSources, stats, social, contact, footer,
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  storyIntro: {
    line1: "Ideas Realised. Impact Delivered.",
    line2: "",
    desc: "Every brief holds a possibility. Our case studies reveal how we turn brand ambitions into distinctive experiences—shaped by strategic thinking, thoughtful design and precision in execution.",
  },
  categories: categories.map((item, i) => ({ ...item, order: i, status: "published" })),
  caseStudies: caseStudies.map((item, i) => ({ ...item, id: item.slug, order: i, status: "published" })),
  awards: [
    { id: "award-1", year: "2025", title: "Best Luxury Brand Activation" },
    { id: "award-2", year: "2024", title: "B2B Marketing Programme of the Year" },
    { id: "award-3", year: "2024", title: "B2B Exhibition of the Year" },
    { id: "award-4", year: "2025", title: "Innovative MICE Conference of the Year" },
    { id: "award-5", year: "2025", title: "Best Employee Engagement Event of the Year" },
  ].map((item, i) => ({ ...item, order: i, status: "published" })),
  logos: clients.logos.map((item, i) => ({ ...item, id: `logo-${i + 1}`, alt: `${item.name} logo`, order: i, status: "published" })),
  team: teamMembers.map((item, i) => ({ ...item, alt: `Portrait of ${item.name}`, order: i, status: "published" })),
};

export function withSiteDefaults(data?: Partial<SiteData> | null): SiteData {
  if (!data) return initialData;
  const fisheyeData = data.fisheye?.items?.length === 7 ? data.fisheye : initialData.fisheye;
  return {
    ...initialData,
    ...data,
    fisheye: {
      label: { ...initialData.fisheye.label, ...fisheyeData.label },
      items: fisheyeData.items,
    },
  };
}

export function publicData(data: SiteData): SiteData {
  const normalized = withSiteDefaults(data);
  return {
    ...normalized,
    fisheye: {
      label: normalized.fisheye.label,
      items: [...normalized.fisheye.items].sort((a, b) => a.order - b.order),
    },
    categories: normalized.categories.filter(x => x.status === "published").sort((a, b) => a.order - b.order),
    caseStudies: normalized.caseStudies.filter(x => x.status === "published").sort((a, b) => a.order - b.order),
    awards: normalized.awards.filter(x => x.status === "published").sort((a, b) => a.order - b.order),
    logos: normalized.logos.filter(x => x.status === "published").sort((a, b) => a.order - b.order),
    team: normalized.team.filter(x => x.status === "published").sort((a, b) => a.order - b.order),
  };
}
