export type TeamMember = {
  id: string;
  name: string;
  role: string;
  photo: string;
  linkedin?: string;
  instagram?: string;
};

// Groups of four fill the R-O-C-K showcase across scroll stages.
export const teamMembers: TeamMember[] = [
  { id: "alok-nagpal", name: "Alok Nagpal", role: "Founder & Managing Director", photo: "/team/alok-cutout.png" },
  { id: "pooja-dugar", name: "Pooja Dugar", role: "Director & Head of Experiences", photo: "/team/pooja-cutout.png" },
  { id: "stage-technical", name: "Stage & Technical", role: "Architecture & Fabrication", photo: "/team/stage-cutout.png" },
  { id: "live-production", name: "Live Production", role: "Experiential Execution", photo: "/team/live-cutout.png" },
  { id: "creative-strategy", name: "Creative & Strategy", role: "Concept & Brand Storytelling", photo: "/team/alok-cutout.png" },
  { id: "show-calling-av", name: "Show Calling & AV", role: "Sound, Lighting & Cueing", photo: "/team/pooja-cutout.png" },
  { id: "spatial-fabrication", name: "Spatial Fabrication", role: "Set Craft & Venue Build", photo: "/team/stage-cutout.png" },
  { id: "audience-experiences", name: "Audience Experiences", role: "Festival & Crowd Operations", photo: "/team/live-cutout.png" },
];
