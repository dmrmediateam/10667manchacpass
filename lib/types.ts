/* ==========================================================================
   The shape of one property page.

   Everything a client page says lives in `site.config.ts` and is typed here.
   Components never hard-code listing copy, so a new property is a new config
   file plus photos, never a component edit.
   ========================================================================== */

export type FormKey = "request" | "showing";

/** A call to action. `form` opens that lead form; otherwise `href` is followed. */
export type Cta = {
  label: string;
  href?: string;
  form?: FormKey;
  /** Where on the page this sits, sent with the analytics event. */
  location?: string;
};

export type TitleLine = { text: string; italic?: boolean };

export type AmenityIcon =
  | "pool"
  | "waterfront"
  | "dock"
  | "views"
  | "kitchen"
  | "wine"
  | "spa"
  | "fitness"
  | "fireplace"
  | "terrace"
  | "garden"
  | "garage"
  | "parking"
  | "smart-home"
  | "security"
  | "floorplan"
  | "elevator"
  | "laundry"
  | "office"
  | "community"
  | "sun"
  | "pet";

export type GalleryImage = {
  src: string;
  label: string;
  /** Lightbox filter chip this photo belongs to, e.g. "Interior". */
  category?: string;
  alt?: string;
};

export type Stat = {
  value: string;
  label: string;
  body?: string;
  /** Count the number up from zero when it scrolls into view. */
  count?: boolean;
};

export type ChoiceOption = {
  label: string;
  /** Picking this marks the lead not qualified (email still sent, no SMS). */
  disqualifies?: boolean;
};

export type FormQuestion =
  | {
      kind: "choice";
      /** Payload field the answer is sent as, e.g. "timeline". */
      name: string;
      /** Label used in the agent email, e.g. "Timeline". */
      label: string;
      question: string;
      options: ChoiceOption[];
    }
  | {
      /** Next N days plus a time-of-day row, for booking a showing. */
      kind: "schedule";
      name: string;
      label: string;
      question: string;
      days: number;
      times: string[];
    };

export type LeadFormConfig = {
  /** Shown in the agent email header and subject, e.g. "Tour request". */
  label: string;
  eyebrow: string;
  title: string;
  body: string;
  questions: FormQuestion[];
  contactQuestion: string;
  /** Speed-to-lead runs on the phone. Leave on unless a client insists. */
  requirePhone: boolean;
  messagePlaceholder?: string;
  submitLabel: string;
  successTitle: string;
  successBody: string;
  /** Files offered on the success screen (the Owner's File). */
  downloads?: { label: string; href: string }[];
  /** Relative weight sent to ad platforms so bidding favours the better form. */
  conversionValue: number;
};

/** One room of the schematic floor plan. x/y/w/h are in feet from the plan's top-left corner. */
export type FloorPlanRoom = {
  name: string;
  wing: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Shown on tap, e.g. "16 × 21 ft". Omit for halls, porches and the like. */
  size?: string;
  /** Dashed outline: not in the original drawings (a later addition). */
  added?: boolean;
  /** Draw without a label (too small, or decorative like the pool). */
  quiet?: boolean;
  /** Pool and spa water. */
  water?: boolean;
};

export type FloorPlanLevel = {
  label: string;
  /** Plan extent in feet. */
  width: number;
  depth: number;
  rooms: FloorPlanRoom[];
  /** Small text at the plan's edges, e.g. the street side. */
  marks?: { text: string; x: number; y: number }[];
};

export type SiteConfig = {
  /** Production origin, no trailing slash. Used for email links and SEO. */
  siteUrl: string;
  brand: {
    /** Short wordmark shown in the nav when there is no logo file. */
    wordmark: string;
    logoSrc?: string;
    /** "A DMR Media Production" style credit in the footer. */
    credit?: { label: string; href: string };
  };
  /**
   * Colour tokens. Swap `accent` per client and the page re-themes; `accentInk`
   * is a darker shade of it that stays readable on the cream sections.
   */
  theme: {
    accent: string;
    accentInk: string;
    /** Text on accent-filled buttons: dark for light accents, white for deep ones. */
    onAccent?: string;
    ink: string;
    canvas: string;
    cream: string;
    creamAlt: string;
  };
  seo: {
    title: string;
    description: string;
    ogImage: string;
    /** Ad landing pages are sometimes kept out of organic search. */
    index: boolean;
  };
  tracking: {
    gtmId?: string;
    ga4Id?: string;
    googleAdsId?: string;
    /** Google Ads conversion label for a submitted lead, e.g. "AbC-dEfGhI". */
    googleAdsLeadLabel?: string;
    metaPixelId?: string;
    clarityId?: string;
  };
  property: {
    name: string;
    street: string;
    city: string;
    region: string;
    postalCode: string;
    neighborhood: string;
    /** Short badge over the hero, e.g. "Just Listed" or "Price Improved". */
    status?: string;
    price: string;
    /** Set after a reduction to show the old price struck through. */
    previousPrice?: string;
    beds: number;
    baths: number;
    halfBaths?: number;
    sqft: number;
    /** Rounded figure for marketing ("~5,000"); the Details table keeps sqft. */
    sqftDisplay?: string;
    lotSize?: string;
    yearBuilt: number;
    type: string;
    mlsNumber?: string;
  };
  agent: {
    name: string;
    title: string;
    brokerage: string;
    license?: string;
    phoneDisplay: string;
    /** E.164, e.g. +17165550100 */
    phone: string;
    email: string;
    photoSrc?: string;
    bio: string;
    highlights: string[];
  };
  nav: { href: string; label: string }[];
  navCta: Cta;
  hero: {
    eyebrow: string;
    titleLines: TitleLine[];
    subline: string;
    lead: string;
    imageSrc: string;
    /** Optional looping background video; the image is its poster. */
    videoSrc?: string;
    /** Portrait cut for phones; falls back to videoSrc. */
    videoSrcMobile?: string;
    /** AV1 encodes of the same loops, used when the browser can decode AV1. */
    videoSrcAv1?: string;
    videoSrcMobileAv1?: string;
    /** Plays once per visit before the loop: the zoom from the whole U.S. down to the house. */
    intro?: { src: string; srcMobile?: string; srcAv1?: string; srcMobileAv1?: string };
    ctas: [Cta, Cta?];
  };
  /** Gallery indexes shown in the auto-scrolling strip under the hero. */
  marquee: number[];
  overview: {
    eyebrow: string;
    titleLines: TitleLine[];
    lede: string;
    body: string;
    imageSrc: string;
    imageAlt: string;
    stats: Stat[];
    highlights: { kicker?: string; title: string; body: string }[];
    cta: Cta;
  };
  gallery: {
    eyebrow: string;
    titleLines: TitleLine[];
    images: GalleryImage[];
    /** Five gallery indexes for the mosaic; the first is the large tile. */
    featured: [number, number, number, number, number];
  };
  amenities: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    items: { label: string; icon: AmenityIcon }[];
  };
  splits: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    imageSrc: string;
    imageAlt: string;
    cta: Cta;
    tone: "light" | "dark";
    reverse?: boolean;
  }[];
  quote?: { text: string; imageSrc: string; imageAlt: string };
  specs: {
    eyebrow: string;
    titleLines: TitleLine[];
    groups: { title: string; rows: [string, string][] }[];
    note?: string;
    cta: Cta;
  };
  investment?: {
    eyebrow: string;
    titleLines: TitleLine[];
    stats: Stat[];
  };
  location: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    /** Overrides the address for the map pin, e.g. when the street is private. */
    mapQuery?: string;
    distances: { value: string; label: string }[];
    nearby: string[];
  };
  enquire: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
  };
  finalCta: {
    titleLines: TitleLine[];
    body: string;
  };
  forms: Record<FormKey, LeadFormConfig>;
  footer: {
    disclosures: string[];
  };

  /* ---- Property-specific chapters (10667 Manchac Pass) ---- */

  /** Short facts that scroll in a band under the hero. */
  ticker?: string[];
  /** Hero quick-start: the request form's first question, answerable in the hero. */
  heroCard?: {
    eyebrow: string;
    title: string;
    body: string;
    /** Name of the request-form question these options answer. */
    question: string;
  };
  film?: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    src: string;
    poster: string;
    duration: string;
    endCta: Cta;
  };
  land?: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    videoSrc: string;
    videoSrcMobile: string;
    poster: string;
    facts: { value: string; label: string }[];
    plan: {
      front: string;
      house: string;
      rear: string;
      beyond: string;
      note: string;
      /** One per numbered area (front, house, rear, beyond), revealed on hover or tap. */
      details?: { title: string; body: string; src: string; cta?: Cta }[];
    };
    cards: { src: string; label: string; body: string }[];
    cta: Cta;
  };
  day?: {
    eyebrow: string;
    titleLines: TitleLine[];
    moments: { time: string; title: string; body: string; src: string; alt: string }[];
  };
  floorPlan?: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    wings: { id: string; name: string; color: string; body: string }[];
    levels: FloorPlanLevel[];
    note: string;
    cta: Cta;
  };
  ownersFile?: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    items: { title: string; body: string }[];
    cta: Cta;
  };
  craft?: {
    eyebrow: string;
    titleLines: TitleLine[];
    body: string;
    pillars: { title: string; body: string }[];
    ledgerTitle: string;
    ledger: { year: string; items: string[] }[];
    /** "Built by" credit under the ledger. */
    builder?: { name: string; logoSrc: string; href?: string };
    /** Trades and suppliers credited with a link. */
    partners?: { name: string; role: string; href: string }[];
    imageSrc: string;
    imageAlt: string;
  };
};
