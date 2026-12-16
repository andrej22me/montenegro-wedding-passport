// Single source of truth for the wedding content.
// Map coordinates (x, y) are in map units from src/data/mapGeo.ts (use project(lon, lat) for new points).
// Placeholders in [brackets] still need answers from Adriatic Events.

/** US date format everywhere on the site. */
export const DATES_LINE = "August 5–8, 2027";

export const COUPLE = {
  names: "Nicole & Scott",
  dates: DATES_LINE,
  datesShort: "Aug 5–8, 2027",
  replyByISO: "2027-05-01",
  place: "Montenegro",
  invite: "Together with their families, Nicole and Scott invite you to a long weekend on the Adriatic.",
  replyBy: "May 1, 2027",
  replyByScript: "by the first of May",
  region: "Budva · Montenegro",
  wedding: { when: "Sat, Aug 7 · 6 PM", where: "The Citadela, Budva", aside: "The wedding · Saturday, August 7 · 6 PM · The Citadela, Budva" },
  /** Closing section of the home page. `story` is a placeholder until Nicole and Scott send their lines. */
  photo: "/images/elegant/couple.webp",
  photoAlt: "Nicole and Scott in a stone courtyard at dusk",
  story: "[A few lines from Nicole and Scott]",
  weddingISO: "2027-08-07T18:00:00+02:00",
};

export const SAVE_THE_DATE = {
  card: "/images/elegant/save-the-date/perast-card.webp", // 480x672, deckled, transparent outside the card
  boat: "/images/elegant/save-the-date/boat.webp", // 309x93, bow to the right
  gull: "/images/elegant/save-the-date/gull.webp", // 70x59, flying left
  alt: "Watercolour of Perast on the Bay of Kotor, from Nicole and Scott's save-the-date",
};

/** Passport entry on "/" (visa page). */
export const ENTRY_VISA = {
  destination: "Bay of Kotor, Montenegro",
  arrival: "5 Aug 2027",
  departure: "8 Aug 2027",
};

/** Meal preference options on the RSVP, one per guest. */
export const MEALS = ["Meat", "Fish", "Vegetarian", "Vegan"];

/** Replies and flights stay editable through the end of this day, Europe/Podgorica. */
export const EDIT_DEADLINE = "2027-07-15";

export const FLIGHT_DATES = ["Aug 1, 2027", "Aug 2, 2027", "Aug 3, 2027", "Aug 4, 2027", "Aug 5, 2027", "Aug 6, 2027", "Aug 7, 2027", "Aug 8, 2027", "Aug 9, 2027", "Aug 10, 2027", "Aug 11, 2027", "Aug 12, 2027"];

/** Check-in and check-out choices on the travel form. */
export const STAY_DATES = ["Aug 1, 2027", "Aug 2, 2027", "Aug 3, 2027", "Aug 4, 2027", "Aug 5, 2027", "Aug 6, 2027", "Aug 7, 2027", "Aug 8, 2027", "Aug 9, 2027", "Aug 10, 2027", "Aug 11, 2027", "Aug 12, 2027", "Aug 13, 2027", "Aug 14, 2027"];

export const FLIGHT_REMINDER_DATES = ["2027-05-15", "2027-06-15", "2027-07-05"];

export const CONTACT = {
  planner: "Adriatic Events",
  person: "Silvana",
  email: "silvana@adriaticevents.com",
};

/** Approved footer lines. The guide screen uses the longer one. */
export const FOOTER_LINE = "Planned by Adriatic Events";
export const GUIDE_FOOTER_LINE = "Anything else? Planned by Adriatic Events";

export type DayName = "Friday" | "Saturday" | "Sunday";

export interface WeddingEvent {
  n: number;
  numeral: "I" | "II" | "III";
  slug: string;
  day: DayName;
  date: string; // "August 6"
  when: string; // "Fri, Aug 6 · 8 PM"
  whenLong: string; // "Friday, August 6 · 8 PM"
  whenShort: string; // "August 6 · 8 PM" (day name shown separately in script)
  time: string; // 24h
  startISO: string; // for .ics, Europe/Podgorica
  title: string;
  venue: string;
  place: string;
  placeCaps: string; // map tab label
  dress: string;
  description: string; // shown on the event page and, clamped, in the map panel
  image: string;
  alt: string;
  /** Watercolor of the venue, shown when the map zooms in and on the event page. */
  painting: string;
  paintingAlt: string;
  /** Chapter colour (see --cypress, --burgundy-rich, --adriatic) and passport stamp shape. */
  tone: "cypress" | "burgundy" | "adriatic";
  stamp: "round" | "rect" | "oval";
  mapsUrl: string | null; // null = pier not confirmed yet
  lon: number;
  lat: number;
  /** Map position of the pin (map units). */
  x: number;
  y: number;
  /** Camera when this stop is selected: focus point and visible width in map units. */
  cam: { cx: number; cy: number; w: number };
}

export const EVENTS: WeddingEvent[] = [
  {
    n: 1, numeral: "I", slug: "rehearsal-dinner", day: "Friday", date: "August 6",
    when: "Fri, Aug 6 · 8 PM", whenLong: "Friday, August 6 · 8 PM", whenShort: "August 6 · 8 PM", time: "20:00",
    startISO: "2027-08-06T20:00:00+02:00",
    title: "Rehearsal dinner", venue: "Savina", place: "Herceg Novi", placeCaps: "HERCEG NOVI", dress: "Mediterranean chic", description: "[Description from Nicole and Scott]",
    image: "/images/elegant/drawings/savina.webp", alt: "Ink drawing of the Savina monastery with its bell tower and pines",
    painting: "/images/elegant/venues/savina.webp", paintingAlt: "Watercolor of a terrace above the bay, a long table set with wine and olives, an olive tree and sailboats below", tone: "cypress", stamp: "round",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Savina+Herceg+Novi",
    lon: 18.5598, lat: 42.4555, x: 181.4, y: 198.4, cam: { cx: 181.4, cy: 198.4, w: 250 },
  },
  {
    n: 2, numeral: "II", slug: "wedding", day: "Saturday", date: "August 7",
    when: "Sat, Aug 7 · 6 PM", whenLong: "Saturday, August 7 · 6 PM", whenShort: "August 7 · 6 PM", time: "18:00",
    startISO: "2027-08-07T18:00:00+02:00",
    title: "The wedding", venue: "The Citadela", place: "Budva Old Town", placeCaps: "BUDVA", dress: "Black tie", description: "[Description from Nicole and Scott]",
    image: "/images/elegant/drawings/citadela.webp", alt: "Ink drawing of the stone walls and bell tower at the Citadela in Budva",
    painting: "/images/elegant/venues/citadela.webp", paintingAlt: "Watercolor of Budva Old Town, the Citadela walls on the rocks, the bell tower and terracotta roofs above the sea", tone: "burgundy", stamp: "rect",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Citadela+Budva",
    lon: 18.8378, lat: 42.2777, x: 813.2, y: 745.5, cam: { cx: 813.2, cy: 745.5, w: 250 },
  },
  {
    n: 3, numeral: "III", slug: "farewell", day: "Sunday", date: "August 8",
    when: "Sun, Aug 8 · 1 PM", whenLong: "Sunday, August 8 · 1 PM", whenShort: "August 8 · 1 PM", time: "13:00",
    startISO: "2027-08-08T13:00:00+02:00",
    title: "Farewell", venue: "Aura Beach Club", place: "Tivat", placeCaps: "TIVAT", dress: "Beach attire", description: "[Description from Nicole and Scott]",
    image: "/images/elegant/drawings/tivat.webp", alt: "Ink drawing of palms and a pool by the sea in Tivat",
    painting: "/images/elegant/venues/tivat.webp", paintingAlt: "Watercolor of the stone frame over the pool at Aura, palms and a sunset over the bay", tone: "adriatic", stamp: "oval",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Aura+Beach+Club+Tivat",
    lon: 18.694, lat: 42.435, x: 486.4, y: 261.5, cam: { cx: 486.4, cy: 261.5, w: 250 },
  },
];

/** Overview camera (all three stops) and the far-out intro camera it zooms in from. */
export const CAM_OVERVIEW = { cx: 497, cy: 470, w: 760 };
export const CAM_INTRO = { cx: 497, cy: 470, w: 1150 };

/** Map labels. water and mount use the script face; town uses small caps. `max` = hide when the visible map width (map units) is larger than this. */
export const MAP_LABELS = [
  { t: "Adriatic Sea", kind: "water", x: 300, y: 690, max: 4000 },
  { t: "Bay of Kotor", kind: "water", x: 345, y: 262, max: 1200 },
  { t: "HERCEG NOVI", kind: "town", x: 110, y: 170, max: 900 },
  { t: "PERAST", kind: "town", x: 528, y: 92, max: 900 },
  { t: "KOTOR", kind: "town", x: 676, y: 296, max: 900 },
  { t: "TIVAT", kind: "town", x: 540, y: 298, max: 900 },
  { t: "BUDVA", kind: "town", x: 770, y: 712, max: 900 },
  { t: "SVETI STEFAN", kind: "town", x: 930, y: 800, max: 700 },
  { t: "Lovćen", kind: "mount", x: 842, y: 430, max: 900 },
  { t: "Luštica", kind: "mount", x: 340, y: 440, max: 900 },
] as const;

export const AIRPORTS = [
  { code: "TIV", name: "Tivat", toBudva: "25 min", badge: "Closest" },
  { code: "TGD", name: "Podgorica", toBudva: "1 hr" },
  { code: "DBV", name: "Dubrovnik", note: "Croatia, border crossing", toBudva: "2 hrs" },
];

export const TRANSFERS = "Shuttles to every event, from every guest hotel";

export const STAY = [
  { town: "Perast", nights: "Thu · Fri" },
  { town: "Budva", nights: "Sat · Sun" },
];
export const STAY_NOTE = "Hotel names and booking codes will follow by email.";

/** Watercolour drawings on white, height 640. Show them with mix-blend-mode: multiply so the white drops out on linen. */
export const ATTIRE = [
  { when: "Rehearsal dinner", what: "Mediterranean chic" },
  { when: "Wedding", what: "Black tie" },
  { when: "Farewell", what: "Beach attire" },
];

export const PALETTE = [
  { name: "Dusty blue", hex: "#5E7487" },
  { name: "Blush", hex: "#D9A5A3" },
  { name: "Sage", hex: "#9CAE8C" },
  { name: "Linen", hex: "#EDE6D6" },
  { name: "Ochre", hex: "#C9A35B" },
];

export const FAQS = [
  { q: "Do I need a visa?", a: "Not for stays under 90 days with an EU, UK, US or Canadian passport." },
  { q: "Which currency?", a: "Euro. Cards work almost everywhere." },
  { q: "Weather?", a: "Around 30°C." },
  { q: "Shoes?", a: "The old towns are cobbled stone. Block heels are a good idea." },
  { q: "Plus-ones?", a: "[Answer from Nicole and Scott]" },
  { q: "Children?", a: "[Answer from Nicole and Scott]" },
];

export const DEPARTURE = "Monday, August 9 · Departures";

export const CREDITS = [
  { what: "Map data", source: "© OpenStreetMap contributors", note: "Open Database License", href: "https://www.openstreetmap.org/copyright" },
  { what: "Save-the-date painting", source: "[Illustrator to credit]", note: "" },
  { what: "Venue drawings", source: "[Source to confirm]", note: "Placeholders until redrawn" },
  { what: "Cottage Dreams", source: "Andrew Pixel", note: "" },
  { what: "Cormorant Garamond", source: "Christian Thalmann", note: "SIL Open Font License" },
];
