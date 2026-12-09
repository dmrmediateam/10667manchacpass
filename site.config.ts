import type { GalleryImage, SiteConfig } from "@/lib/types";

/* ==========================================================================
   10667 Manchac Pass Ave, Baton Rouge, LA 70817
   The Original Modern Farmhouse · The Landing at Mallard Lakes

   Sources (see LAUNCH.md): Calvin Clement's Typeform (Dec 7 2026) wins any
   conflict; the "10667 Manchac Pass Amenities" brochure fills everything
   else. Aerial stills and the background loop are cut from "The Life Video".
   ========================================================================== */

const p = (file: string) => `/images/property/${file}.jpg`;
const a = (file: string) => `/images/aerial/${file}.jpg`;

// Lightbox order: hero shots, interiors in walking order, the outdoor arc,
// then the air and the community.
const images: GalleryImage[] = [
  { src: p("front-elevation-dusk"), label: "Front Elevation At Dusk", category: "Exterior" },
  { src: p("pool-courtyard"), label: "Pool Courtyard", category: "Exterior" },
  { src: p("great-room"), label: "Great Room Under Antique Beams", category: "Interior" },
  { src: p("chefs-kitchen"), label: "Chef's Kitchen", category: "Interior" },
  { src: p("primary-suite"), label: "Primary Suite", category: "Interior" },
  { src: a("aerial-front"), label: "The Estate From Above", category: "Aerial" },

  { src: p("living-room"), label: "Living Room Fireplace", category: "Interior" },
  { src: p("dining-room"), label: "Dining Room", category: "Interior" },
  { src: p("dining-beams"), label: "Dining Under Reclaimed Timbers", category: "Interior" },
  { src: p("kitchen-island"), label: "Kitchen Island", category: "Interior" },
  { src: p("range-timber-hood"), label: "Range And Timber Hood", category: "Interior" },
  { src: p("kitchen-window-wall"), label: "Island And Window Wall", category: "Interior" },
  { src: p("farmhouse-sink"), label: "Sink Beneath Wood Windows", category: "Interior" },
  { src: p("kitchen-to-living"), label: "Kitchen Open To Living", category: "Interior" },
  { src: p("walk-in-pantry"), label: "Walk-In Pantry", category: "Interior" },
  { src: p("primary-bath"), label: "Primary Bath", category: "Interior" },
  { src: p("soaking-tub"), label: "Neptune Soaking Tub", category: "Interior" },
  { src: p("double-vanities"), label: "His And Hers Vanities", category: "Interior" },
  { src: p("marble-shower"), label: "Custom Marble Shower", category: "Interior" },
  { src: p("her-closet"), label: "Her Closet By Inspired Closets", category: "Interior" },
  { src: p("guest-bedroom"), label: "Garden View Bedroom", category: "Interior" },
  { src: p("garden-bedroom"), label: "Bedroom With Garden Window", category: "Interior" },
  { src: p("marble-bath"), label: "Marble Vanity Bath", category: "Interior" },
  { src: p("loft-bedroom"), label: "Bedroom With Loft", category: "Interior" },
  { src: p("guest-bath"), label: "Guest Bath", category: "Interior" },
  { src: p("laundry"), label: "Laundry Room", category: "Interior" },
  { src: p("timber-stair"), label: "Timber Tread Stair", category: "Interior" },
  { src: p("game-room"), label: "Upstairs Game Room", category: "Interior" },
  { src: p("game-room-bar"), label: "Game Room And Bar", category: "Interior" },
  { src: p("billiards"), label: "Billiards", category: "Interior" },
  { src: p("full-bar"), label: "Full Bar", category: "Interior" },
  { src: p("bar-kitchen"), label: "Bar Half Kitchen", category: "Interior" },
  { src: p("upstairs-office"), label: "Office Or Guest Suite", category: "Interior" },
  { src: p("upstairs-bath"), label: "Upstairs Bath", category: "Interior" },

  { src: p("front-elevation"), label: "Front Elevation", category: "Exterior" },
  { src: p("front-lawn"), label: "Front Lawn", category: "Exterior" },
  { src: p("front-porch"), label: "Front Gallery Porch", category: "Exterior" },
  { src: p("side-porch"), label: "Brick Side Porch", category: "Exterior" },
  { src: p("timber-courtyard"), label: "Timber-Framed Courtyard", category: "Exterior" },
  { src: p("covered-dining"), label: "Covered Outdoor Dining", category: "Exterior" },
  { src: p("outdoor-fireplace"), label: "Wood-Burning Outdoor Fireplace", category: "Exterior" },
  { src: p("outdoor-kitchen"), label: "Outdoor Kitchen", category: "Exterior" },
  { src: p("outdoor-kitchen-bar"), label: "Outdoor Kitchen Counter", category: "Exterior" },
  { src: p("pool-and-spa"), label: "Pool And Infinity-Edge Spa", category: "Exterior" },
  { src: p("pool-balcony"), label: "Pool And Balcony", category: "Exterior" },
  { src: p("pool-from-balcony"), label: "Pool From The Balcony", category: "Exterior" },
  { src: p("spa-and-lawn"), label: "Spa And Back Lawn", category: "Exterior" },
  { src: p("balcony-view"), label: "Balcony Over The Pool", category: "Exterior" },

  { src: a("aerial-top-down"), label: "Courtyard From Directly Above", category: "Aerial" },
  { src: a("aerial-grounds"), label: "The Grounds Behind The House", category: "Aerial" },
  { src: a("aerial-woods-pond"), label: "Back Acreage And Woods", category: "Aerial" },

  { src: p("gated-entrance"), label: "Gated Entrance To The Landing", category: "Community" },
  { src: a("pond-aerial"), label: "Stocked Fishing Pond", category: "Community" },
  { src: a("pond-lawn"), label: "Pond Beyond The Lawn", category: "Community" },
  { src: a("nature-trail"), label: "Private Nature Trail", category: "Community" },
  { src: a("the-landing-aerial"), label: "The Landing From Above", category: "Community" },
];

const at = (src: string) => {
  const i = images.findIndex((img) => img.src === src);
  if (i < 0) throw new Error(`Not in gallery: ${src}`);
  return i;
};

export const site: SiteConfig = {
  siteUrl: "https://10667manchacpass.vercel.app",
  brand: {
    wordmark: "Manchac Pass",
    credit: { label: "A DMR Media Production", href: "https://dmrmedia.org" },
  },
  theme: {
    accent: "#cf9a5e",
    accentInk: "#87511f",
    onAccent: "#1a1108",
    ink: "#191b15",
    canvas: "#10130e",
    cream: "#f3eee4",
    creamAlt: "#e8e0cf",
  },
  seo: {
    title: "10667 Manchac Pass Ave · 5-Acre Waterfront Estate · Baton Rouge, LA",
    description:
      "The Original Modern Farmhouse: 5 beds, 5.5 baths and 4,848 sq ft on five private waterfront acres in the gated Landing at Mallard Lakes. Offered at $2,495,000.",
    ogImage: "/images/og.jpg",
    index: true,
  },
  tracking: {
    // gtmId: "GTM-XXXXXXX",
    // metaPixelId: "",
    // googleAdsId: "AW-",
    // googleAdsLeadLabel: "",
    // clarityId: "",
  },
  property: {
    name: "10667 Manchac Pass Ave",
    street: "10667 Manchac Pass Ave",
    city: "Baton Rouge",
    region: "LA",
    postalCode: "70817",
    neighborhood: "The Landing at Mallard Lakes",
    price: "$2,495,000",
    previousPrice: "$2,695,000",
    beds: 5,
    baths: 5,
    halfBaths: 1,
    sqft: 4848,
    lotSize: "5 acres, including a separate 0.51-acre lot",
    yearBuilt: 2013,
    type: "Single-Family Residence",
    mlsNumber: "2026014227",
  },
  agent: {
    name: "Calvin A. Clement",
    title: "Listing Agent",
    brokerage: "Pennant Real Estate",
    phoneDisplay: "(225) 445-4152",
    phone: "+12254454152",
    email: "Calvin@PennantRealEstate.com",
    photoSrc: "/images/agent/calvin-clement-portrait.jpg",
    bio:
      "Calvin represents the estate personally and knows it from the workshop to the bayou launch. Ask him anything about the house, the land or the neighborhood.",
    highlights: [
      "Private tours seven days a week, by appointment.",
      "Live video walkthroughs for buyers relocating from out of state.",
      "Site plan, plat, room dimensions and restrictions on request.",
    ],
  },
  nav: [
    { href: "#overview", label: "The Estate" },
    { href: "#land", label: "The Land" },
    { href: "#gallery", label: "Gallery" },
    { href: "#details", label: "Details" },
    { href: "#location", label: "Location" },
  ],
  navCta: { label: "Book a Tour", form: "showing", location: "navbar" },
  hero: {
    eyebrow: "The Landing at Mallard Lakes · Baton Rouge",
    titleLines: [{ text: "The Original" }, { text: "Modern Farmhouse", italic: true }],
    subline: "Five private acres · Gated cul-de-sac · The builder's own home since 2013",
    lead:
      "A five-acre waterfront estate in the City of St. George, with twenty acres of community woods past the back line and a private launch onto Bayou Manchac.",
    imageSrc: p("front-elevation-dusk"),
    // 12 s loop cut from the film. It opens and closes on the twilight photo
    // above, so the fade from photo to video and the loop point are seamless.
    videoSrc: "/videos/hero-loop.mp4",
    videoSrcMobile: "/videos/hero-loop-mobile.mp4",
    ctas: [
      { label: "Book a Private Tour", form: "showing", location: "hero" },
      { label: "Get the Owner's File", form: "request", location: "hero" },
    ],
  },
  heroCard: {
    eyebrow: "The Owner's File",
    title: "Site plan, room dimensions and utility history",
    body: "Two taps and we send it. No obligation.",
    question: "timeline",
  },
  ticker: [
    "Largest lot in The Landing",
    "24 homesites on one gated street",
    "The builder's own residence since 2013",
    "Private boat launch on Bayou Manchac",
    "20+ acres of community woods out back",
    "50 kW whole-house generator",
    "Roofs replaced 2021 and 2023",
  ],
  marquee: [],
  overview: {
    eyebrow: "The Estate",
    titleLines: [{ text: "A private five\u2011acre estate," }, { text: "hidden in Baton Rouge", italic: true }],
    lede:
      "The quiet of a country retreat without leaving Baton Rouge. Five waterfront acres at the end of a gated cul-de-sac, where deer and wild turkey cross the grounds and the city is minutes away.",
    body:
      "Designed, built and refined over thirteen years by a third-generation master craftsman as his own home. Inside: 4,848 square feet of living space and roughly 7,600 under roof, reclaimed antique pine timbers, more than 4,000 square feet of antique pine floors, natural stone counters, and an upstairs entertainment wing over the pool. Outside: a pool and infinity-edge spa, an outdoor kitchen, a wood-burning fireplace and a four-bay workshop garage.",
    imageSrc: p("great-room"),
    imageAlt: "Great room under reclaimed antique pine beams",
    stats: [
      { value: "5", label: "Private acres" },
      { value: "4,848", label: "Living sq ft" },
      { value: "5", label: "Bedrooms" },
      { value: "5.5", label: "Baths" },
    ],
    highlights: [
      {
        title: "The largest lot in The Landing",
        body: "One gated street of 24 homesites. This is the biggest, at the quiet end of the cul-de-sac.",
      },
      {
        title: "The builder's own home",
        body: "One owner since 2013. He designed the systems and the envelope with a retired NASA mechanical engineer.",
      },
      {
        title: "The woods start at the back line",
        body: "More than 20 acres of community land with trails, a stocked pond and a launch on Bayou Manchac.",
      },
    ],
    cta: { label: "Request the Owner's File", form: "request", location: "overview" },
  },
  film: {
    eyebrow: "The Film",
    titleLines: [{ text: "Ninety seconds," }, { text: "from the air and on foot", italic: true }],
    body: "The house, the pool courtyard, the pond, the trail and the bayou launch, in one short film.",
    src: "/videos/the-estate-film.mp4",
    poster: a("aerial-front"),
    duration: "1:30",
    endCta: { label: "Book a Private Tour", form: "showing", location: "film-end" },
  },
  land: {
    eyebrow: "The Land",
    titleLines: [{ text: "Five acres at the front." }, { text: "Twenty more behind.", italic: true }],
    body:
      "The house sits at the cul-de-sac end of the largest lot in the neighborhood, and the land runs deep behind it. Past the rear line, more than twenty acres of wooded community land carry walking trails toward Bayou Manchac, where the neighborhood keeps a private boat launch and pier.",
    videoSrc: "/videos/estate-loop.mp4",
    videoSrcMobile: "/videos/estate-loop-mobile.mp4",
    poster: "/videos/estate-loop-poster.jpg",
    facts: [
      { value: "5", label: "Private acres, including a separate 0.51-acre lot" },
      { value: "20+", label: "Acres of community woods and trails" },
      { value: "4", label: "Acres of underground dog fencing" },
      { value: "24", label: "Homesites on one gated street" },
    ],
    plan: {
      front: "Cul-de-sac",
      house: "Residence, pool courtyard & workshop",
      rear: "Open lawn & back acreage",
      beyond: "Trail access to 20+ acres of community woods, the pond & Bayou Manchac",
      note: "Drawn from the builder's site plan. Not a survey; ask for the recorded plat.",
      // Shown when a numbered area of the plan is hovered or tapped (same order as above).
      details: [
        {
          title: "The end of a gated street",
          body: "One gated street of 24 homesites, and this lot sits at the quiet, closed end of the cul-de-sac. The only traffic past the drive is your own.",
          src: p("gated-entrance"),
          cta: { label: "Book a private tour", form: "showing", location: "siteplan-front" },
        },
        {
          title: "House, pool courtyard and workshop",
          body: "4,848 sq ft of living space wrapped around a pool and infinity-edge spa, with an outdoor kitchen, a wood-burning fireplace and a four-bay workshop garage.",
          src: p("pool-courtyard"),
          cta: { label: "Get the floor plan details", form: "request", location: "siteplan-house" },
        },
        {
          title: "Open lawn, deep acreage",
          body: "The land runs deep behind the house: room to hit golf balls, practice archery or ride the property by ATV, with four acres of underground dog fencing.",
          src: a("aerial-grounds"),
          cta: { label: "Get the site plan and plat", form: "request", location: "siteplan-lawn" },
        },
        {
          title: "Woods, pond and the bayou",
          body: "Past the rear line, 20+ acres of community woods carry walking trails to a stocked pond and the neighborhood's private launch on Bayou Manchac.",
          src: a("nature-trail"),
          cta: { label: "Walk the grounds in person", form: "showing", location: "siteplan-woods" },
        },
      ],
    },
    cards: [
      { src: a("pond-aerial"), label: "Stocked fishing pond", body: "Mature bass, bream, sac-a-lait and catfish." },
      { src: a("nature-trail"), label: "Private nature trail", body: "Walking trails with direct access from the rear of the property." },
      {
        src: a("the-landing-aerial"),
        label: "The Landing from above",
        body: "The whole neighborhood sits inside the woods. From the community launch, boats reach the Amite River, the Diversion Canal and Lake Maurepas.",
      },
    ],
    cta: { label: "Walk the grounds in person", form: "showing", location: "land" },
  },
  day: {
    eyebrow: "A Day Here",
    titleLines: [{ text: "A Saturday," }, { text: "start to finish", italic: true }],
    moments: [
      {
        time: "Morning",
        title: "Trail, kayak, first cast",
        body: "Walk the neighborhood trails, launch a kayak from the backyard, or cast into the stocked pond before the day starts.",
        src: a("pond-lawn"),
        alt: "The pond beyond the lawn on a clear morning",
      },
      {
        time: "Afternoon",
        title: "Room to roam",
        body: "Hit golf balls into open green space without fetching them, practice archery, ride the property by ATV, or take the boat out from the community launch.",
        src: a("aerial-grounds"),
        alt: "Aerial view of the grounds behind the house",
      },
      {
        time: "Evening",
        title: "Fire, pool, open sky",
        body: "Kids on the zip line, dinner from the outdoor kitchen, the wood-burning fireplace lit, then the spa under the stars.",
        src: p("outdoor-fireplace"),
        alt: "Wood-burning fireplace on the covered patio",
      },
    ],
  },
  gallery: {
    eyebrow: "The House",
    titleLines: [{ text: "Antique pine," }, { text: "stone and light", italic: true }],
    images,
    featured: [
      at(a("aerial-front")),
      at(p("range-timber-hood")),
      at(p("primary-suite")),
      at(p("timber-courtyard")),
      at(p("full-bar")),
    ],
  },
  amenities: {
    eyebrow: "Features",
    titleLines: [{ text: "Features" }],
    body: "",
    items: [],
  },
  splits: [
    {
      eyebrow: "The Interiors",
      titleLines: [{ text: "Seven thousand board feet" }, { text: "of antique pine", italic: true }],
      body:
        "Reclaimed antique pine timbers carry vaulted, cathedral and beamed ceilings over more than 4,000 square feet of antique pine “Dirty Top” floors. Exterior doors stand a custom 9′2″, and the counters are marble, limestone and granite.",
      imageSrc: p("chefs-kitchen"),
      imageAlt: "Chef's kitchen with island beneath antique pine beams",
      cta: { label: "See all photos", href: "#gallery" },
      tone: "dark",
    },
    {
      eyebrow: "The Primary Suite",
      titleLines: [{ text: "A suite built" }, { text: "around the bath", italic: true }],
      body:
        "A primary bath with a custom marble shower, a freestanding Neptune soaking tub, garden doors and his and hers vanities, plus a closet designed and installed by Inspired Closets in 2024.",
      imageSrc: p("soaking-tub"),
      imageAlt: "Primary bath with freestanding soaking tub and garden doors",
      cta: { label: "Book a private tour", form: "showing", location: "primary-suite" },
      tone: "light",
      reverse: true,
    },
    {
      eyebrow: "Upstairs",
      titleLines: [{ text: "A bar upstairs," }, { text: "over the pool", italic: true }],
      body:
        "The upstairs entertainment wing looks over the pool from its own balcony. A full bar with a half kitchen, a Scotsman commercial ice machine that makes 227 pounds a day, a Bev-Air keg cooler, an office or guest suite, and a full bath.",
      imageSrc: p("game-room"),
      imageAlt: "Upstairs game room with billiards table and bar",
      cta: { label: "Request the floor dimensions", form: "request", location: "upstairs" },
      tone: "dark",
    },
    {
      eyebrow: "Outdoor Living",
      titleLines: [{ text: "Pool, spa" }, { text: "and an outdoor kitchen", italic: true }],
      body:
        "An 850-square-foot pool and an infinity-edge spa set in about 2,800 square feet of decking, an outdoor kitchen under a timber-framed courtyard, fire pit areas and a raised vegetable garden. Pool and spa run from your phone.",
      imageSrc: p("pool-courtyard"),
      imageAlt: "Pool courtyard with infinity-edge spa and covered patio",
      cta: { label: "Book a private tour", form: "showing", location: "outdoor" },
      tone: "light",
      reverse: true,
    },
  ],
  ownersFile: {
    eyebrow: "The Owner's File",
    titleLines: [{ text: "The paperwork," }, { text: "before the second visit", italic: true }],
    body: "We send the documents buyers usually request before a second visit, so you can weigh the estate properly from wherever you are.",
    items: [
      { title: "Site plan and recorded plat", body: "Lot lines, setbacks and drainage servitudes for all five acres." },
      { title: "Room-by-room dimensions", body: "Measured sizes for the primary suite and every bedroom." },
      { title: "Restrictions and HOA", body: "The Landing's acts of restriction, both amendments, and dues of $855 billed twice a year." },
      { title: "Utility history", body: "Average electric of about $575 a month; the May 2026 bill was $476.97." },
      { title: "Upgrade record", body: "Roofs, HVAC, pool equipment, generator and AV, with the year of each." },
    ],
    cta: { label: "Send Me the Owner's File", form: "request", location: "owners-file" },
  },
  craft: {
    eyebrow: "Built Differently",
    titleLines: [{ text: "Designed with" }, { text: "a NASA engineer", italic: true }],
    body:
      "The mechanical systems, insulation and thermal envelope were engineered by a retired NASA mechanical engineer. The builder describes it as a mechanically high-performance structure, a method he puts at fewer than 1% of buildings. In South Louisiana, the house holds indoor humidity near 45%.",
    pillars: [
      {
        title: "Sealed envelope",
        body: "Fully encapsulated EnergyWise construction, Andersen 400 Series Low-E windows, all rigid ductwork and a 1″ stucco system with Sto-Lotusan finish.",
      },
      {
        title: "Five-stage air",
        body: "Carbon VOC pre-filter, HEPA, two UV germicidal lamps, photocatalytic oxidation and a carbon/potassium permanganate filter.",
      },
      {
        title: "Always on",
        body: "A 50 kW Cummins whole-house generator, gas detection and shutoff, ten security cameras with remote access, and three Noritz tankless water heaters.",
      },
    ],
    ledgerTitle: "Recent upgrades",
    ledger: [
      { year: "2021", items: ["Rheem two-stage HVAC systems", "Atlas Pinnacle architectural roof"] },
      { year: "2023", items: ["Standing seam metal roofing", "Whole-home audio, video and network", "Pentair pool and spa heater"] },
      { year: "2024", items: ["Pentair automated pool equipment", "Inspired Closets primary closet"] },
      { year: "2026", items: ["50 kW Cummins whole-house generator"] },
    ],
    imageSrc: p("timber-stair"),
    imageAlt: "Timber tread stair with stainless cable railing",
  },
  quote: {
    text: "This is not a cookie-cutter luxury home. It was built with purpose, character and craftsmanship, for generations to gather.",
    imageSrc: a("aerial-woods-pond"),
    imageAlt: "The back acreage, woods and pond from the air",
  },
  specs: {
    eyebrow: "The Details",
    titleLines: [{ text: "Specifications" }, { text: "and running costs", italic: true }],
    groups: [
      {
        title: "Interior",
        rows: [
          ["Bedrooms", "5"],
          ["Bathrooms", "5.5"],
          ["Living area", "4,848 sq ft"],
          ["Under roof", "About 7,600 sq ft"],
          ["Floors", "Antique pine “Dirty Top”, 4,000+ sq ft"],
          ["Ceilings", "Vaulted, cathedral, antique pine beams"],
          ["Counters", "Marble, limestone and granite"],
        ],
      },
      {
        title: "Grounds & Systems",
        rows: [
          ["Land", "5 acres, incl. a separate 0.51-acre lot"],
          ["Year built", "2013, one owner"],
          ["Garage", "Four bays, workshop, 400-amp service"],
          ["Pool", "850 sq ft pool, 110 sq ft infinity-edge spa"],
          ["Roofs", "Architectural 2021, standing seam 2023"],
          ["HVAC", "Rheem two-stage, 2021"],
          ["Generator", "50 kW Cummins, 2026"],
        ],
      },
      {
        title: "Financials",
        rows: [
          ["List price", "$2,495,000"],
          ["HOA", "$855, billed twice a year"],
          ["Electric", "About $575 a month on average"],
          ["Taxes", "On request"],
          ["Status", "Active"],
          ["MLS#", "2026014227"],
          ["Showings", "By appointment"],
        ],
      },
    ],
    note: "All information deemed reliable but not guaranteed. Buyers should verify square footage, acreage and all other details independently.",
    cta: { label: "Request the Owner's File", form: "request", location: "specs" },
  },
  location: {
    eyebrow: "Location",
    titleLines: [{ text: "In the City" }, { text: "of St. George", italic: true }],
    body:
      "In the City of St. George, minutes from Woman's Hospital, with easy access to Baton Rouge's private schools and the amenities of Ascension Parish. Gated, at the end of a one-street neighborhood, with the bayou at its back.",
    mapQuery: "10667 Manchac Pass Ave, Baton Rouge, LA 70817",
    distances: [],
    nearby: [
      "Woman's Hospital, minutes away",
      "Baton Rouge private schools",
      "Ascension Parish shopping and dining",
      "Bayou Manchac, the Amite River and Lake Maurepas by boat",
    ],
  },
  enquire: {
    eyebrow: "Private Tours",
    titleLines: [{ text: "Walk the land" }, { text: "before you decide", italic: true }],
    body:
      "Five acres don't fit in a listing photo. We'll walk you through the house, the grounds and the trail toward the bayou, in person or on a live video call if you're relocating.",
  },
  finalCta: {
    titleLines: [{ text: "Come see" }, { text: "the land", italic: true }],
    body: "Private tours are available this week.",
  },
  forms: {
    request: {
      label: "Owner's File request",
      eyebrow: "The Owner's File",
      title: "Get the Owner's File",
      body: "Site plan and plat, room dimensions, restrictions, utility history and the upgrade record, sent straight to you.",
      questions: [
        {
          kind: "choice",
          name: "timeline",
          label: "Timeline",
          question: "When are you hoping to move?",
          options: [
            { label: "Within 3 months" },
            { label: "3–6 months" },
            { label: "6–12 months" },
            { label: "Just exploring", disqualifies: true },
          ],
        },
        {
          kind: "choice",
          name: "purchase",
          label: "Purchase",
          question: "How would you purchase?",
          options: [
            { label: "Cash" },
            { label: "Pre-approved" },
            { label: "Selling a home first" },
            { label: "Not started yet", disqualifies: true },
          ],
        },
      ],
      contactQuestion: "Where should we send it?",
      requirePhone: true,
      messagePlaceholder: "Anything you'd like to know first? (optional)",
      submitLabel: "Send Me the Owner's File",
      successTitle: "It's on its way",
      successBody:
        "Thank you. The Owner's File is on its way, and we can set up a private tour or a live video walkthrough whenever you're ready.",
      conversionValue: 60,
    },
    showing: {
      label: "Tour request",
      eyebrow: "Private Tour",
      title: "Book a private tour",
      body: "Pick a day. We confirm the exact time, usually the same day.",
      questions: [
        {
          kind: "schedule",
          name: "preferredTime",
          label: "Preferred time",
          question: "When would you like to visit?",
          days: 7,
          times: ["Morning", "Afternoon", "Evening"],
        },
        {
          kind: "choice",
          name: "tourType",
          label: "Tour type",
          question: "How would you like to tour?",
          options: [{ label: "In person" }, { label: "Live video walkthrough" }],
        },
        {
          kind: "choice",
          name: "agentStatus",
          label: "Working with an agent",
          question: "Are you working with a buyer's agent?",
          options: [{ label: "No, not yet" }, { label: "Yes, I have an agent" }, { label: "I am an agent" }],
        },
      ],
      contactQuestion: "Where can we reach you to confirm?",
      requirePhone: true,
      messagePlaceholder: "Questions before the tour? (optional)",
      submitLabel: "Request My Tour",
      successTitle: "Your tour request is in",
      successBody: "Thank you. We'll be in touch shortly to confirm your time. If it's urgent, call or text us directly.",
      conversionValue: 100,
    },
  },
  footer: {
    disclosures: [
      "Equal Housing Opportunity. All information deemed reliable but not guaranteed. Buyers should verify all details, including square footage, acreage and school assignments, independently.",
      "Listing courtesy of Pennant Real Estate. Calvin A. Clement, Listing Agent, (225) 445-4152.",
      "Aerial images are stills from the property film. The site plan drawing is illustrative only and is not a survey.",
    ],
  },
};
