import { unstable_cache } from "next/cache";
import { HOTEL } from "@/data/stay";
import { AIRPORTS, COUPLE, DEPARTURE, EVENTS, FAQS, TRANSFERS, type WeddingEvent } from "@/data/weddingData";
import { callScript, useScript } from "@/lib/rsvpStore";

/**
 * Site text that Nicole and Scott edit in the Google Sheet (Events, Hotels, Airports, FAQ and
 * Settings tabs). Read through the Apps Script bridge, cached for five minutes. Anything missing,
 * blank or unreadable falls back to weddingData.ts and stay.ts, so the site never breaks on a typo.
 */

type Row = Record<string, string>;
type Tabs = Partial<Record<"Events" | "Hotels" | "Airports" | "FAQ" | "Settings", Row[]>>;

export type Airport = { code: string; name: string; toBudva: string; note?: string; badge?: string };
export type Faq = { q: string; a: string };
export type Hotel = typeof HOTEL;

export type SiteContent = {
  events: WeddingEvent[];
  airports: Airport[];
  faqs: Faq[];
  hotel: Hotel;
  transfers: string;
  story: string;
  replyBy: string;
  replyByScript: string;
  departure: string;
};

export const REVALIDATE_SECONDS = 300;

const DEFAULTS: SiteContent = {
  events: EVENTS,
  airports: AIRPORTS,
  faqs: FAQS,
  hotel: HOTEL,
  transfers: TRANSFERS,
  story: COUPLE.story,
  replyBy: COUPLE.replyBy,
  replyByScript: COUPLE.replyByScript,
  departure: DEPARTURE,
};

const text = (value: string | undefined, fallback: string) => {
  const next = (value ?? "").trim();
  return next || fallback;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "August 6, 2027" + "8 PM" -> every date and time string the site shows, or null if either is unclear. */
function when(dateText: string, timeText: string) {
  const d = dateText.trim().match(/^([A-Za-z]+)\s+(\d{1,2})(?:,?\s*(\d{4}))?$/);
  const t = timeText.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!d || !t) return null;
  const month = MONTHS.findIndex((m) => m.toLowerCase().startsWith(d[1].toLowerCase().slice(0, 3)));
  const day = Number(d[2]);
  const year = Number(d[3] ?? 2027);
  let hour = Number(t[1]);
  const minute = Number(t[2] ?? 0);
  const meridiem = t[3]?.toUpperCase();
  if (meridiem === "PM" && hour < 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  if (month < 0 || day < 1 || day > 31 || hour > 23 || minute > 59) return null;
  const weekday = DAYS[new Date(Date.UTC(year, month, day)).getUTCDay()];
  const pad = (n: number) => String(n).padStart(2, "0");
  const h12 = hour % 12 || 12;
  const clock = `${h12}${minute ? `:${pad(minute)}` : ""} ${hour < 12 ? "AM" : "PM"}`;
  const monthName = MONTHS[month];
  return {
    day: weekday as WeddingEvent["day"],
    date: `${monthName} ${day}`,
    when: `${weekday.slice(0, 3)}, ${monthName.slice(0, 3)} ${day} · ${clock}`,
    whenLong: `${weekday}, ${monthName} ${day} · ${clock}`,
    whenShort: `${monthName} ${day} · ${clock}`,
    time: `${pad(hour)}:${pad(minute)}`,
    startISO: `${year}-${pad(month + 1)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+02:00`,
  };
}

function mergeEvents(rows: Row[] | undefined): WeddingEvent[] {
  if (!rows?.length) return EVENTS;
  return EVENTS.map((event) => {
    const row = rows.find((item) => item.Slug?.trim() === event.slug);
    if (!row) return event;
    const timing = when(row.Date ?? "", row.Time ?? "");
    const place = text(row.Place, event.place);
    const link = (row["Map link"] ?? "").trim();
    const dayOk = !timing || ["Friday", "Saturday", "Sunday"].includes(timing.day);
    return {
      ...event,
      ...(timing && dayOk ? timing : {}),
      title: text(row.Title, event.title),
      venue: text(row.Venue, event.venue),
      place,
      placeCaps: place === event.place ? event.placeCaps : place.toUpperCase(),
      dress: text(row["Dress code"], event.dress),
      description: text(row.Description, event.description),
      mapsUrl: /^https:\/\//.test(link) ? link : event.mapsUrl,
    };
  });
}

function mergeAirports(rows: Row[] | undefined): Airport[] {
  const list = (rows ?? [])
    .filter((row) => row.Code?.trim() && row.Airport?.trim())
    .map((row) => ({
      code: row.Code.trim().toUpperCase().slice(0, 4),
      name: row.Airport.trim(),
      toBudva: text(row["Drive to Budva"], ""),
      ...(row.Note?.trim() ? { note: row.Note.trim() } : {}),
      ...(/^y/i.test(row.Closest ?? "") ? { badge: "Closest" } : {}),
    }));
  return list.length ? list : AIRPORTS;
}

function mergeFaqs(rows: Row[] | undefined): Faq[] {
  const list = (rows ?? []).filter((row) => row.Question?.trim() && row.Answer?.trim()).map((row) => ({ q: row.Question.trim(), a: row.Answer.trim() }));
  return list.length ? list : FAQS;
}

function mergeHotel(rows: Row[] | undefined): Hotel {
  const row = rows?.find((item) => item.Hotel?.trim());
  if (!row) return HOTEL;
  const email = (row["Reservations email"] ?? "").trim();
  return {
    ...HOTEL,
    name: text(row.Hotel, HOTEL.name),
    town: text(row.Town, HOTEL.town),
    block: text(row.Offer, HOTEL.block),
    code: text(row["Booking code"], HOTEL.code),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : HOTEL.email,
    kicker: text(row.Label, HOTEL.kicker),
  };
}

export function merge(tabs: Tabs): SiteContent {
  const setting = (name: string) => tabs.Settings?.find((row) => row.Setting?.trim().toLowerCase() === name.toLowerCase())?.Value;
  return {
    events: mergeEvents(tabs.Events),
    airports: mergeAirports(tabs.Airports),
    faqs: mergeFaqs(tabs.FAQ),
    hotel: mergeHotel(tabs.Hotels),
    transfers: text(setting("Shuttles"), DEFAULTS.transfers),
    story: text(setting("Couple story"), DEFAULTS.story),
    replyBy: text(setting("Reply by"), DEFAULTS.replyBy),
    replyByScript: text(setting("Reply by (script line)"), DEFAULTS.replyByScript),
    departure: text(setting("Departure day"), DEFAULTS.departure),
  };
}

const loadTabs = unstable_cache(async () => callScript<Tabs>("content", {}, true), ["sheet-content"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["content"],
});

export async function getContent(): Promise<SiteContent> {
  if (!useScript()) return DEFAULTS;
  try {
    return merge(await loadTabs());
  } catch (error) {
    console.error("[content] using built-in text:", error instanceof Error ? error.message : error);
    return DEFAULTS;
  }
}
