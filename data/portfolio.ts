export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

const still = (name: string, alt: string, portrait = false): Photo => ({
  src: `/stills/${name}.jpg`, alt, width: portrait ? 720 : 854, height: portrait ? 1280 : 480,
});
const photo = (name: string, alt: string): Photo => ({
  src: `/rx/${name}.jpg`, alt,
  ...(name.startsWith("cover") ? { width: 900, height: 970 } : { width: 700, height: 950 }),
});

const bikes = photo("cover-1", "Bicycles displayed in an outdoor festival pavilion");
const lights = photo("service-07-4", "Beams of light over a concert audience");
const sound = photo("service-06-1", "Audio mixing desk beside a stage monitor");
const confetti = photo("service-07-3", "Confetti falling over the crowd at a live show");
const opening = still("mytrident-opening", "Guests cutting the ribbon at the exhibition entrance");
const hall = still("mytrident-hall", "A suspended screen above the myTrident show floor");
const display = still("mytrident-display", "Textile samples displayed on individual plinths");
const entrance = still("mytrident-entrance", "Blue hanging decorations above an illustrated exhibition corridor");
const rooms = still("mytrident-rooms", "Home furnishings arranged inside pink arches");
const design = still("mytrident-design", "A bedroom display framed by illustrated trees");
const crew = still("crew", "Production team at work inside the venue", true);
const craft = still("craft", "A stage builder marking a panel by hand", true);
const build = still("build", "Crew installing the exhibition structure", true);

export type Category = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  services: string;
  coverImage: Photo;
  galleryImages: Photo[];
  displayOrder: number;
};

export const featured = {
  showFilters: true,
  expansion: 0.85,
  intro: "Every experience tells our story—of passion, creativity, and the pursuit of excellence. This is Rock Castle Experiences. A showcase of events we’ve proudly brought to life, together with our clients and partners.",
};

export const fisheye = {
  label: {
    kicker: "Featured work",
    title: "Every experience tells our story.",
    caption: "07 projects · hover to explore",
    position: 0,
  },
  items: [
    { id: "fisheye-3", order: 0, title: "Immersive Brand Pavilion", category: "Activations", image: photo("cover-3", "Immersive Brand Pavilion") },
    { id: "fisheye-2", order: 1, title: "Corporate Landmark Summit", category: "Activations", image: photo("cover-2", "Corporate Landmark Summit") },
    { id: "fisheye-1", order: 2, title: "Green Wheels Bike Festival", category: "Events", image: photo("cover-1", "Green Wheels Bike Festival") },
    { id: "fisheye-4", order: 3, title: "Festival Main Stage", category: "Events", image: photo("cover-4", "Festival Main Stage") },
    { id: "fisheye-5", order: 4, title: "Awards Night", category: "Events", image: photo("service-07-2", "Awards Night") },
    { id: "fisheye-6", order: 5, title: "Show Control Room", category: "Creative Strategy", image: photo("service-06-1", "Show Control Room") },
    { id: "fisheye-7", order: 6, title: "Confetti Finale", category: "Activations", image: photo("service-07-3", "Confetti Finale") },
  ],
};

// Source names are the existing Featured filter matches.
export const categories: Category[] = [
  {
    id: "events", slug: "events", title: "Events", displayOrder: 1,
    shortDescription: "Corporate summits, live spectacles and festivals.",
    services: "Stage engineering, AV production and on-ground execution.",
    coverImage: confetti,
    galleryImages: [confetti, photo("cover-4", "A performer under festival lights"), lights, sound],
  },
  {
    id: "activation", slug: "activation", title: "Activation", displayOrder: 2,
    shortDescription: "Brand activations and immersive experiences.",
    services: "Brand arenas, product displays and multi-sensory visitor engagement.",
    coverImage: bikes,
    galleryImages: [bikes, display, opening],
  },
  {
    id: "exhibition", slug: "exhibition", title: "Exhibition", displayOrder: 3,
    shortDescription: "Exhibitions and experiential brand pavilions.",
    services: "Spatial design, fabrication and installation.",
    coverImage: rooms,
    galleryImages: [rooms, hall, entrance, design],
  },
  {
    id: "creative-strategy", slug: "creative-strategy", title: "Creative Strategy", displayOrder: 4,
    shortDescription: "Brand storytelling and experience design.",
    services: "Concept development, creative direction and spatial planning.",
    coverImage: entrance,
    galleryImages: [entrance, design, craft, crew],
  },
].sort((a, b) => a.displayOrder - b.displayOrder);

export type CaseStudy = {
  slug: string;
  brand: string;
  title: string;
  heroTagline?: string;
  heroImage: Photo;
  briefHeading?: string;
  introduction?: string;
  brief?: string;
  conceptHeading?: string;
  assignment?: string;
  challenges?: string;
  challengeImages?: Photo[];
  strategy?: string;
  behindHeading?: string;
  execution?: string;
  crafting?: string;
  craftingImages?: Photo[];
  production?: string;
  productionImages?: Photo[];
  onGround?: string;
  onGroundImages?: Photo[];
  outcomeHeading?: string;
  results?: string;
  outcomeReach?: string;
  outcomeEngagement?: string;
  outcomeBusiness?: string;
  galleryImages?: Photo[];
  video?: string;
};

// Sources: the two supplied films and the existing Green Wheels story.
// Do not publish placeholder client identities or unverified impact numbers.
const realCaseStudies: CaseStudy[] = [
  {
    slug: "mytrident-home-furnishing-show",
    brand: "myTrident",
    title: "Home Furnishing Show",
    heroTagline: "Every expression.",
    heroImage: design,
    briefHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
    introduction: "What did the client need to achieve?",
    brief: "Translate myTrident's home textile collections into an immersive walk-through showcase where visitors experience fabric, craftsmanship and room styling first-hand.",
    assignment: "Event curation and spatial production.",
    conceptHeading: "One clear concept.\nA consistent creative expression.",
    strategy: "Visitors followed an illustrated cotton trail connecting tactile display plinths, arched room vignettes and suspended spatial media into a cohesive brand journey.",
    behindHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
    execution: "From entrance ribbon-cutting to bespoke room installations, every zone balanced architectural scale with approachable domestic warmth.",
    crafting: "Document the concept, illustrated wall panels and textile display plinths crafted for the showcase.",
    craftingImages: [design, display, opening],
    production: "Spatial fabrication, arched room builds, custom lighting and suspended overhead media.",
    productionImages: [rooms, hall, entrance],
    onGround: "Entrance orchestration, guest flow management and live showcase operations across the exhibition floor.",
    onGroundImages: [opening, hall, display],
    challenges: "Maintaining consistent visual quality and unobstructed visitor flow across interconnected themed rooms.",
    challengeImages: [entrance, rooms, design],
    outcomeHeading: "The experience is the story.\nThe evidence completes it.",
    results: "A cohesive exhibition journey uniting brand storytelling, product touchpoints and film documentation.",
    outcomeReach: "Full-floor exhibition showcase spanning entrance corridor, plinth gallery and styled rooms.",
    outcomeEngagement: "Guided walk-through format encouraging visitors to explore multiple room vignettes.",
    outcomeBusiness: "Unified brand presentation for trade buyers, partners and show visitors.",
    galleryImages: [opening, entrance, hall, rooms, display, design],
    video: "/rockcastle.mp4",
  },
  {
    slug: "green-wheels-bike-festival",
    brand: "Green Wheels",
    title: "Green Wheels Bike Festival",
    heroTagline: "Every stride forward.",
    heroImage: bikes,
    briefHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
    introduction: "What did the festival set out to build?",
    brief: "A nationwide festival celebrating sustainable mobility with live entertainment, cycling zones and interactive brand arenas.",
    assignment: "IP concept and turnkey live production.",
    conceptHeading: "One clear concept.\nA movement built for the outdoors.",
    strategy: "Bring riders, families and mobility partners together in an open-air festival ground uniting sport, music and brand engagement.",
    behindHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
    execution: "Engineered outdoor arenas, main-stage production and multi-zone brand pavilions built for continuous crowd movement.",
    crafting: "Festival identity, rider paddock structures and modular outdoor staging zones.",
    craftingImages: [bikes, photo("cover-4", "Festival stage lighting"), lights],
    production: "Main stage audio, lighting trusses and outdoor power and safety infrastructure.",
    productionImages: [lights, sound, confetti],
    onGround: "Rider check-in, crowd coordination, live show-calling and partner zone operations.",
    onGroundImages: [confetti, bikes, sound],
    challenges: "Coordinating high-energy live entertainment alongside active cycling arenas in an open-air venue.",
    challengeImages: [photo("cover-4", "Festival audience"), lights, bikes],
    outcomeHeading: "The experience is the story.\nThe evidence completes it.",
    results: "An owned mobility festival IP pairing large-scale outdoor engagement with brand partner activations.",
    outcomeReach: "Multi-zone outdoor festival grounds accommodating riders, spectators and partner pavilions.",
    outcomeEngagement: "Continuous live programming linking cycling participation with main-stage performances.",
    outcomeBusiness: "Turnkey festival IP built for recurring brand partnerships and regional editions.",
    galleryImages: [bikes, lights, confetti, sound, photo("cover-4", "Festival main stage"), photo("cover-2", "Event pavilion structure")],
  },
  {
    slug: "rock-castle-13th-anniversary",
    brand: "Rock Castle",
    title: "13th Anniversary",
    heroTagline: "Every build remembered.",
    heroImage: craft,
    briefHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
    introduction: "What story did we want to tell?",
    brief: "Capture thirteen years of spatial design, workshop craftsmanship and on-ground execution through the people behind every build.",
    assignment: "Behind-the-scenes documentation and milestone film.",
    conceptHeading: "One clear concept.\nHonouring the hands behind the stage.",
    strategy: "Turn the camera toward the workshop floor, carpenters, riggers and show callers who transform blueprints into live environments.",
    behindHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
    execution: "Behind the scenes with the production crew, from raw timber fabrication in the workshop to final cues on the exhibition floor.",
    crafting: "Hand-marked scenic panels, structural timber framing and custom workshop detailing.",
    craftingImages: [craft, build, crew],
    production: "Load-in logistics, stage assembly and technical checks ahead of show opening.",
    productionImages: [build, sound, lights],
    onGround: "Crew coordination across carpentry, rigging, AV cueing and live floor readiness.",
    onGroundImages: [crew, craft, confetti],
    challenges: "Documenting real build progress in active workshop and venue zones without interrupting production schedules.",
    challengeImages: [build, crew, craft],
    outcomeHeading: "The experience is the story.\nThe evidence completes it.",
    results: "A milestone showcase spotlighting Rock Castle's in-house fabrication and execution culture.",
    outcomeReach: "Workshop-to-venue documentation covering fabrication, load-in and live show delivery.",
    outcomeEngagement: "First-person crew perspective showcasing real craft behind experiential builds.",
    outcomeBusiness: "Strengthened brand trust by highlighting in-house engineering and production capability.",
    galleryImages: [crew, build, craft, sound, lights, confetti],
    video: "/video1.mp4",
  },
];

// Demo entries so the case-study slider can be reviewed with 7 cards.
// Replace the copy, images and names (or remove them in the admin) when real work is ready.
const demoStudy = (n: number, title: string, tagline: string, hero: Photo, gallery: Photo[]): CaseStudy => ({
  slug: `demo-case-study-${n}`,
  brand: `Demo Brand ${String(n).padStart(2, "0")}`,
  title,
  heroTagline: tagline,
  heroImage: hero,
  briefHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
  introduction: "What did the client need to achieve?",
  brief: "Demo case study. Replace this text with the client brief.",
  assignment: "Demo assignment.",
  conceptHeading: "One clear concept.\nA consistent creative expression.",
  strategy: "Demo strategy. Replace this text with how the idea was shaped.",
  behindHeading: "WE TURN IDEAS\nINTO EXPERIENCES.",
  execution: "Demo execution. Replace this text with how the experience was delivered.",
  crafting: "Demo crafting notes.",
  craftingImages: gallery.slice(0, 3),
  production: "Demo production notes.",
  productionImages: gallery.slice(0, 3),
  onGround: "Demo on-ground notes.",
  onGroundImages: gallery.slice(0, 3),
  challenges: "Demo challenges.",
  challengeImages: gallery.slice(0, 3),
  outcomeHeading: "The experience is the story.\nThe evidence completes it.",
  results: "Demo results.",
  outcomeReach: "Demo reach.",
  outcomeEngagement: "Demo engagement.",
  outcomeBusiness: "Demo business impact.",
  galleryImages: gallery,
});

const demoCaseStudies: CaseStudy[] = [
  demoStudy(4, "Product Launch Evening", "Every reveal.", photo("cover-2", "Corporate event pavilion"), [photo("cover-2", "Corporate event pavilion"), lights, sound]),
  demoStudy(5, "Leadership Summit", "Every idea, on stage.", lights, [lights, photo("cover-4", "Festival stage lighting"), sound]),
  demoStudy(6, "City Roadshow Activation", "Every street, a stage.", photo("cover-3", "Immersive brand pavilion"), [photo("cover-3", "Immersive brand pavilion"), bikes, confetti]),
  demoStudy(7, "Awards Night", "Every moment, celebrated.", confetti, [confetti, lights, sound]),
];

export const caseStudies: CaseStudy[] = [...realCaseStudies, ...demoCaseStudies];
