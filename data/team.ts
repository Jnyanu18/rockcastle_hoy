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
  { id: "alok-nagpal", name: "Alok Nagpal", role: "Founder & Director", photo: "/team/alok-cutout.png" },
  { id: "pooja-dugar", name: "Pooja Dugar", role: "Director, Corporate Business", photo: "/team/pooja-cutout.png" },
  { id: "stage-technical", name: "Stage & Technical", role: "Architecture & Fabrication", photo: "/team/stage-cutout.png" },
  { id: "live-production", name: "Live Production", role: "Experiential Execution", photo: "/team/live-cutout.png" },
  { id: "rahul-rawat", name: "Rahul Rawat", role: "Sr. Executive - Operations & Production", photo: "/team/rahul-rawat-portrait.png" },
  { id: "ritu-singh", name: "Ritu Singh", role: "Assistant Manager - Client Service", photo: "/team/ritu-singh-portrait.png" },
  { id: "abhishek-kumar", name: "Abhishek Kumar", role: "Sr. Executive - Operations & Production", photo: "/team/abhishek-kumar-portrait.png" },
  { id: "harsh-vardhan-dubey", name: "Harsh Vardhan Dubey", role: "Head Operations & Production", photo: "/team/harsh-vardhan-dubey-portrait.png" },
  { id: "deepali", name: "Deepali", role: "HR & Admin", photo: "/team/deepali-portrait.png" },
  { id: "kartik-sharma", name: "Kartik Sharma", role: "Head - Client Servicing", photo: "/team/kartik-sharma-portrait.png" },
  { id: "vivek", name: "Vivek Rawat", role: "Creative Head", photo: "/team/vivek-portrait.png" },
  { id: "deepak", name: "Deepak", role: "", photo: "/team/deepak-portrait.png" },
  { id: "pramod", name: "Parmod", role: "Head 3D Design", photo: "/team/parmod-portrait.png" },
  { id: "sukhbir-singh", name: "Sukhbir Singh", role: "Junior 3D Visualizer", photo: "/team/sukhbir-singh-portrait.png" },
];
