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
    title: "Behind every experience, there’s a story.",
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
  heroHeading?: string;
  heroTagline?: string;
  heroImage: Photo;
  heroFocal?: string;
  cardImage?: Photo;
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
  craftingLabel?: string;
  crafting?: string;
  craftingImages?: Photo[];
  production?: string;
  productionImages?: Photo[];
  onGround?: string;
  onGroundImages?: Photo[];
  outcomeLabel?: string;
  outcomeHeading?: string;
  results?: string;
  outcomeReach?: string;
  outcomeEngagement?: string;
  outcomeBusiness?: string;
  outcomeMetrics?: { value: string; label: string }[];
  highlightCaptions?: { title: string; subtitle: string }[];
  galleryImages?: Photo[];
  video?: string;
};

// Real case studies supplied as Word documents. Images are in public/case-studies/<folder>/NN.jpg.
const docPhoto = (folder: string, n: number, width: number, height: number, alt: string): Photo => ({
  src: `/case-studies/${folder}/${String(n).padStart(2, "0")}.jpg`, alt, width, height,
});

const slamBook = "slam-book-travel";
const slamBookStudy: CaseStudy = {
  slug: "order-a-country-slam-book",
  brand: "Order A Country 2.0",
  title: "Travel Slambook",
  heroTagline: "A Larger-than-Life Travel Slambook Experience",
  heroImage: docPhoto(slamBook, 5, 1600, 900, "Order A Country 2.0 travel slambook installation"),
  briefHeading: "Create an engaging retail activation.",
  brief: "Invite consumers to share their travel aspirations through an interactive slambook.",
  assignment: "Retail activation and installation.",
  conceptHeading: "From a Blank Page to a Collective Story",
  strategy: "A larger-than-life slambook transformed individual travel dreams into a shared visual installation. Consumers in Gurugram were invited to describe what travel meant to them and name their ultimate dream country. Destination-inspired illustrations, branded panels and a registration point created a cohesive retail experience. Each response card added another personal expression to the growing display.",
  behindHeading: "Designed for participation.",
  execution: "Developed a giant slambook concept centred on travel aspirations. Created a destination-inspired visual language with illustrations and branded graphics. Designed a simple response journey so each contribution became part of the display.",
  crafting: "Created custom book-style panels on a raised display base. Used blue framing, spotlights and branded signage to define the installation. Added a dedicated registration stand to complement the display.",
  craftingImages: [docPhoto(slamBook, 2, 1048, 1280, "Order A Country 2.0 book-style display panel"), docPhoto(slamBook, 3, 950, 1280, "Order A Country 2.0 book-style display panel"), docPhoto(slamBook, 4, 1045, 1280, "Order A Country 2.0 book-style display panel")],
  challenges: "Integrate a large installation into an active retail environment. Keep participation simple and organise response-card placement. Maintain visual appeal as contributions accumulate.",
  challengeImages: [docPhoto(slamBook, 9, 1050, 1280, "Order A Country 2.0 response cards"), docPhoto(slamBook, 10, 900, 1600, "Order A Country 2.0 response cards"), docPhoto(slamBook, 11, 1600, 900, "Order A Country 2.0 response cards")],
  outcomeHeading: "28,416 personal expressions.",
  results: "The installation brought together 28,416 personal expressions, creating a tangible record of consumer travel dreams.",
  outcomeReach: "28,416 personal expressions collected.",
  outcomeEngagement: "Two simple prompts captured individual travel aspirations.",
  outcomeBusiness: "Showcased as India’s Largest Slam Book Installation.",
  galleryImages: [
    docPhoto(slamBook, 5, 1600, 900, "Order A Country 2.0 installation gallery"),
    docPhoto(slamBook, 6, 1600, 900, "Order A Country 2.0 installation gallery"),
    docPhoto(slamBook, 7, 1600, 900, "Order A Country 2.0 installation gallery"),
    docPhoto(slamBook, 12, 1600, 900, "Order A Country 2.0 installation gallery"),
    docPhoto(slamBook, 13, 1600, 900, "Order A Country 2.0 installation gallery"),
    docPhoto(slamBook, 14, 1600, 900, "Order A Country 2.0 installation gallery"),
  ],
};

const bharat = "bharat-tex-2026";
const bharatStudy: CaseStudy = {
  slug: "trident-bharat-tex-2026",
  brand: "Trident Group",
  title: "Beyond Textiles",
  heroTagline: "An Immersive Lifestyle Experience",
  heroImage: docPhoto(bharat, 1, 992, 558, "Trident Group stall at Bharat Tex 2026"),
  briefHeading: "A premium lifestyle showcase.",
  brief: "Designed as a premium lifestyle showcase, the Trident Group stall at Bharat Tex 2026 transformed textile presentation into an immersive design experience. The concept brought together diverse interior aesthetics, curated product displays and bespoke installations to showcase textiles through real-life lifestyle settings.",
  assignment: "Exhibition design and bespoke installations.",
  conceptHeading: "Five distinctive lifestyle zones.",
  strategy: "The Expressionist: Artistic, contemporary and statement-driven interiors. The Maximalist: Rich Indian heritage, brass artefacts and layered décor. The Minimalist: Clean aesthetics, natural textures and understated elegance. The Signature Lover: European-inspired styling with premium decorative elements. The Practical One: Functional displays highlighting everyday textile applications.",
  behindHeading: "From entrance to every detail.",
  execution: "From a nature-inspired entrance façade and bespoke reception areas to detailed lifestyle installations, furniture, lighting and curated props, every element was designed to create a cohesive brand experience.",
  outcomeHeading: "A thoughtfully designed exhibition experience.",
  results: "Textiles positioned beyond products, as an integral part of modern living, personal style and lifestyle expression.",
  outcomeReach: "Platinum Partner presence at Bharat Tex 2026.",
  outcomeEngagement: "Five individually curated lifestyle zones.",
  outcomeBusiness: "Integrated textile and lifestyle product displays.",
  galleryImages: [
    docPhoto(bharat, 1, 992, 558, "Trident Group stall at Bharat Tex 2026"),
    docPhoto(bharat, 2, 992, 558, "Trident Group stall at Bharat Tex 2026"),
    docPhoto(bharat, 3, 992, 558, "Trident Group stall at Bharat Tex 2026"),
    docPhoto(bharat, 4, 871, 490, "Trident Group stall at Bharat Tex 2026"),
    docPhoto(bharat, 5, 948, 438, "Trident Group stall at Bharat Tex 2026"),
    docPhoto(bharat, 6, 875, 404, "Trident Group stall at Bharat Tex 2026"),
  ],
};

const sip = "sip-of-luxury-3";
const sipStudy: CaseStudy = {
  slug: "sip-of-luxury-3",
  brand: "Sip of Luxury",
  title: "Sip of Luxury 3.0",
  heroTagline: "The Gift of Premium Experiences",
  heroImage: docPhoto(sip, 4, 960, 1280, "Sip of Luxury 3.0 retail activation"),
  briefHeading: "A premium liquor retail activation across selected outlets.",
  introduction: "The 2026 campaign introduces a structured Gift with Purchase (GWP) strategy with purchase slabs of ₹25,000, ₹50,000 and ₹1 lakh, offering premium gifts from Mokobara and Da Milano. The campaign will also feature a mega gratification of a 4-day cruise experience for a Holi Party.",
  brief: "The activation will focus on selected retail outlets, supported by trained manpower, premium in-store installations and seamless execution to drive consumer engagement, premium purchases and brand visibility.",
  assignment: "Luxury retail activation, gifting programme and in-store installations.",
  conceptHeading: "A Celebration of Luxury – The Gift of Premium Experiences",
  strategy: "The concept revolves around transforming selected liquor retail outlets into premium luxury destinations, where shopping becomes an exclusive and rewarding experience. The execution follows a Luxury Retail Takeover approach, combining sophisticated black-and-gold visual aesthetics, statement-making product installations, premium shelf branding and experiential displays that immediately capture consumer attention.",
  behindHeading: "Luxury installations, trained teams.",
  execution: "Developed a premium luxury retail activation concept focused on an aspirational shopping and gifting experience. Created thematic installation directions using black-and-gold aesthetics. Explored 3D product display concepts, including statement bottle installations. Designed premium in-store branding, including illuminated shelf branding, shelf danglers and product display units. Integrated the GWP strategy into retail communication to highlight purchase slabs and premium gifting rewards.",
  crafting: "Developing premium retail installation concepts featuring bespoke 3D structures and product display units. Incorporated illuminated branding elements, premium shelf displays and branded shelf danglers. Proposed premium finishes with a black-and-gold visual language, with clean detailing and structured product placement.",
  craftingImages: [docPhoto(sip, 1, 514, 687, "Sip of Luxury 3.0 retail installation"), docPhoto(sip, 2, 510, 680, "Sip of Luxury 3.0 retail installation"), docPhoto(sip, 3, 569, 759, "Sip of Luxury 3.0 retail installation")],
  production: "Luxury Visual Experience: premium installations, illuminated displays, branded shelves and thematic retail décor. The Art of Gifting: a tier-based gifting programme offering aspirational rewards from Mokobara and Da Milano against qualifying purchases. Beyond the Purchase: a mega gratification of a four-day cruise experience.",
  productionImages: [docPhoto(sip, 2, 510, 680, "Sip of Luxury 3.0 retail installation"), docPhoto(sip, 4, 960, 1280, "Sip of Luxury 3.0 retail installation")],
  challenges: "Creating a consistent premium experience across multiple retail outlets. Developing visually impactful installations within retail environments. Ensuring trained manpower and seamless on-ground execution. Encouraging higher purchase values through tier-based gifting and mega gratification.",
  challengeImages: [docPhoto(sip, 1, 514, 687, "Sip of Luxury 3.0 retail installation"), docPhoto(sip, 3, 569, 759, "Sip of Luxury 3.0 retail installation")],
  outcomeHeading: "Routine purchases became premium brand experiences.",
  results: "Sip of Luxury 3.0 aimed to transform routine retail purchases into premium brand experiences, strengthening consumer engagement, luxury perception and purchase aspiration.",
  outcomeReach: "Premium installations and trained promoters across selected outlets.",
  outcomeEngagement: "Tier-based gifting from Mokobara and Da Milano against qualifying purchases.",
  outcomeBusiness: "A four-day cruise experience as the mega gratification.",
  galleryImages: [
    docPhoto(sip, 1, 514, 687, "Sip of Luxury 3.0 retail installation"),
    docPhoto(sip, 2, 510, 680, "Sip of Luxury 3.0 retail installation"),
    docPhoto(sip, 3, 569, 759, "Sip of Luxury 3.0 retail installation"),
    docPhoto(sip, 4, 960, 1280, "Sip of Luxury 3.0 retail installation"),
  ],
};

const jameson = "jameson-bluorng";
const jamesonStudy: CaseStudy = {
  slug: "jameson-bluorng",
  brand: "Jameson × BLUORNG",
  title: "Larger Than Life",
  heroHeading: "Some collaborations\nare larger than life.",
  heroImage: {
    src: `/case-studies/${jameson}/hero.jpg`,
    alt: "16-ft Jameson × BLUORNG installation outside Daily Dose",
    width: 1899,
    height: 479,
  },
  heroFocal: "72% 40%",
  cardImage: {
    src: `/case-studies/${jameson}/01.png`,
    alt: "16-ft Jameson × BLUORNG installation outside Daily Dose",
    width: 594,
    height: 594,
  },
  briefHeading: "Two brands,\nOne larger than life ambition....",
  brief:
    "Jameson wanted to move beyond conventional retail activations and create one monumental installation instead of multiple smaller setups. The objective was to bring its collaboration with BLUORNG to life through a bold visual statement that connected brand identity, streetwear culture and consumer experiences.",
  assignment: "Monumental retail installation and brand activation.",
  conceptHeading: "An iconic letter. A whole new identity.",
  strategy:
    "We reimagined Jameson's iconic 'J' as a towering 16-ft installation, dressed in BLUORNG's signature wear and cap. A striking intersection of two brand identities, designed to turn a retail space into a cultural conversation.",
  highlightCaptions: [
    {
      title: "Larger Than Life",
      subtitle: "A 16-ft statement celebrating two distinct brand identities.",
    },
    {
      title: "Culture Meets Creativity",
      subtitle: "Jameson's iconic identity reimagined through BLUORNG's streetwear culture.",
    },
    {
      title: "A Record-Breaking Milestone",
      subtitle: "An ambitious creative vision transformed into a record-worthy achievement.",
    },
    {
      title: "Designed Beyond Convention",
      subtitle: "Translating a bold creative vision into a meticulously detailed structural design.",
    },
    {
      title: "Engineering the Extraordinary",
      subtitle: "Precision fabrication and production craftsmanship bringing an unconventional concept to life.",
    },
    {
      title: "From Vision to Reality",
      subtitle: "A seamless culmination of creativity, engineering and on-ground execution.",
    },
  ],
  galleryImages: [
    { src: `/case-studies/${jameson}/01.png`, alt: "16-ft Jameson × BLUORNG installation outside Daily Dose", width: 594, height: 594 },
    { src: `/case-studies/${jameson}/02.png`, alt: "Close-up of BLUORNG × Jameson striped cap and collar", width: 594, height: 594 },
    { src: `/case-studies/${jameson}/03.png`, alt: "Team with record plaques in front of the 16-ft installation", width: 594, height: 594 },
    { src: `/case-studies/${jameson}/04.png`, alt: "Concept sketches, planning meeting and 3D wireframe render", width: 594, height: 594 },
    { src: `/case-studies/${jameson}/05.png`, alt: "Workshop welding, stitching and close-up craftsmanship", width: 594, height: 594 },
    { src: `/case-studies/${jameson}/06.png`, alt: "Illuminated nighttime Daily Dose storefront with glowing J installation", width: 594, height: 594 },
  ],
  behindHeading: "BOLD THINKING.\nSEAMLESS EXECUTION.",
  execution:
    "Bringing together two distinct brand identities through creative thinking, technical expertise and on-ground execution. From the first sketch to a 16-ft reality, every detail was designed to celebrate culture, creativity and connection.",
  craftingLabel: "Creative",
  crafting:
    "Reimagining an iconic letter to celebrate culture, challenge conventions and create connections.",
  craftingImages: [
    { src: `/case-studies/${jameson}/07.png`, alt: "BLUORNG Jameson concept print study", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/08.png`, alt: "Design studio pencils, scissors and sketching tools", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/09.png`, alt: "Creative team planning session around the table", width: 541, height: 374 },
  ],
  production:
    "Transforming an ambitious concept into a 16-ft reality through precision, craftsmanship and structural innovation.",
  productionImages: [
    { src: `/case-studies/${jameson}/10.png`, alt: "Craftsman focused closely on fabrication detailing", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/11.png`, alt: "Industrial sewing machine stitching giant custom apparel", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/12.png`, alt: "Welder assembling the steel internal frame of the J structure", width: 541, height: 374 },
  ],
  onGround:
    "Bringing the collaboration to life through seamless coordination, interactive experiences and meaningful consumer engagement.",
  onGroundImages: [
    { src: `/case-studies/${jameson}/13.png`, alt: "Site technician inspecting striped BLUORNG Jameson garment fabric", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/14.png`, alt: "Nighttime crane rigging of the oversized shirt outside Daily Dose", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/15.png`, alt: "Crane lifting the oversized bucket hat onto the 16-ft J structure", width: 541, height: 374 },
  ],
  challenges:
    "Turning a structurally challenging 16-ft freestanding 'J' into a larger-than-life brand statement without compromising stability, aesthetics or creative vision.",
  challengeImages: [
    { src: `/case-studies/${jameson}/16.png`, alt: "1x1 foot structural grid elevation for the 16-ft J", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/17.png`, alt: "Hand-drawn initial pencil concept of the J structure", width: 541, height: 374 },
    { src: `/case-studies/${jameson}/03.png`, alt: "Completed 16-ft installation with the execution and brand teams", width: 594, height: 594 },
  ],
  outcomeLabel: "The impact",
  outcomeHeading: "The installation made a statement.\nThe experience made it personal.",
  results:
    "More than an installation, it was a meeting point of brand identity, streetwear culture, creativity and human connection.",
  outcomeMetrics: [
    { value: "16 FT", label: "Iconic installation" },
    { value: "2", label: "Distinct brand identities" },
    { value: "1", label: "Bold creative vision" },
  ],
};

export const caseStudies: CaseStudy[] = [jamesonStudy, slamBookStudy, bharatStudy, sipStudy];
