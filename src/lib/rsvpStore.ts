import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { AIRPORTS, EDIT_DEADLINE, EVENTS, FLIGHT_DATES, MEALS, STAY_DATES } from "@/data/weddingData";

export const SLUGS = EVENTS.map((event) => event.slug);
const AIRPORT_CODES = new Set(AIRPORTS.map((airport) => airport.code));
const FILE = path.join(process.cwd(), "data", "rsvp-mock.json");

const LIMITS = {
  name: 80,
  email: 120,
  phone: 40,
  note: 500,
  dietary: 500,
  date: 20,
  time: 8,
  flight: 20,
  hotel: 120,
} as const;

export type ResponseRow = {
  token: string;
  created_at: string;
  updated_at: string;
  lead_name: string;
  email: string;
  whatsapp: string;
  attending: "yes" | "no";
  guests: string[];
  events: Record<string, string[]>;
  meal: Record<string, string>;
  dietary: Record<string, string>;
  note: string;
  flights_status: "none" | "added";
  flights_updated_at: string;
  last_reminder_at: string;
};

export type FlightGroup = {
  token: string;
  group: number;
  guests: string[];
  arrival_airport: string;
  arrival_date: string;
  arrival_time: string;
  arrival_flight: string;
  departure_airport: string;
  departure_date: string;
  departure_time: string;
  departure_flight: string;
  pickup: "yes" | "no";
  hotel: string;
  check_in: string;
  check_out: string;
  updated_at: string;
};

export type RsvpInput = {
  token?: string;
  attending: "yes" | "no";
  lead_name: string;
  guests: string[];
  email: string;
  whatsapp: string;
  events: Record<string, string[]>;
  meal: Record<string, string>;
  dietary: Record<string, string>;
  note: string;
};

export type FlightsInput = {
  pickup: "yes" | "no";
  groups: Array<{
    guests: string[];
    arrival_airport: string;
    arrival_date: string;
    arrival_time: string;
    arrival_flight: string;
    departure_airport: string;
    departure_date: string;
    departure_time: string;
    departure_flight: string;
    hotel: string;
    check_in: string;
    check_out: string;
  }>;
};

type Store = { responses: ResponseRow[]; flights: FlightGroup[] };

export function editsClosed(now = Date.now()) {
  return now >= Date.parse(`${EDIT_DEADLINE}T23:59:59+02:00`);
}

export function newToken() {
  return randomBytes(18).toString("base64url");
}

function clip(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function emailOf(value: unknown) {
  return String(value ?? "").trim().toLowerCase().slice(0, LIMITS.email);
}

export function validEmail(value: string) {
  return value.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function namesOf(values: unknown, lead: string) {
  const listed = (Array.isArray(values) ? values : []).map((name) => clip(name, LIMITS.name)).filter(Boolean);
  const extras = listed.filter((name) => name !== lead);
  return [lead, ...extras].slice(0, 6);
}

function eventsOf(value: unknown, guests: string[]) {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const allowed = new Set(guests);
  return Object.fromEntries(
    SLUGS.map((slug) => {
      const listed = Array.isArray(source[slug]) ? source[slug] : [];
      const attending = listed.map((name) => clip(name, LIMITS.name)).filter((name) => allowed.has(name));
      return [slug, guests.filter((name) => attending.includes(name))];
    }),
  );
}

export function parseRsvp(body: Record<string, unknown>): RsvpInput | null {
  const attending = body.attending === "no" ? "no" : body.attending === "yes" ? "yes" : null;
  const lead = clip(body.lead_name, LIMITS.name);
  const email = emailOf(body.email);
  if (!attending || !lead || !validEmail(email)) return null;
  const guests = attending === "yes" ? namesOf(body.guests, lead) : [lead];
  if (!guests.length || guests[0] !== lead) return null;
  const events = attending === "yes" ? eventsOf(body.events, guests) : Object.fromEntries(SLUGS.map((slug) => [slug, []]));
  const meals = attending === "yes" ? mealOf(body.meal, guests) : {};
  // a meal is only asked for the wedding dinner
  for (const name of Object.keys(meals)) if (!events.wedding?.includes(name)) meals[name] = "";
  return {
    attending,
    lead_name: lead,
    guests,
    email,
    whatsapp: clip(body.whatsapp, LIMITS.phone),
    events,
    meal: meals,
    dietary: attending === "yes" ? dietaryOf(body.dietary, guests) : {},
    note: attending === "no" ? clip(body.note, LIMITS.note) : "",
    token: typeof body.token === "string" ? body.token : undefined,
  };
}

function dietaryOf(value: unknown, guests: string[]) {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(guests.map((name) => [name, clip(source[name], LIMITS.dietary)]));
}

function mealOf(value: unknown, guests: string[]) {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(guests.map((name) => {
    const meal = clip(source[name], 20);
    return [name, MEALS.includes(meal) ? meal : ""];
  }));
}

export function formatDietary(dietary: Record<string, string>) {
  return Object.entries(dietary)
    .filter(([, note]) => note)
    .map(([name, note]) => `${name}: ${note}`)
    .join(" | ");
}

export function parseDietary(value: string) {
  const dietary: Record<string, string> = {};
  for (const part of value.split("|")) {
    const split = part.indexOf(":");
    if (split < 1) continue;
    const name = part.slice(0, split).trim();
    const note = part.slice(split + 1).trim();
    if (name) dietary[name] = note;
  }
  return dietary;
}

function airportOf(value: unknown) {
  const code = clip(value, 8).toUpperCase();
  return AIRPORT_CODES.has(code) ? code : "";
}

export function parseFlights(body: Record<string, unknown>, guests: string[]): FlightsInput | null {
  const listed = Array.isArray(body.groups) ? body.groups.slice(0, 3) : [];
  if (!listed.length) return null;
  const allowed = new Set(guests);
  const dates = new Set(FLIGHT_DATES);
  const stays = new Set(STAY_DATES);
  const stayDate = (value: unknown) => {
    const next = clip(value, LIMITS.date);
    return stays.has(next) ? next : "";
  };
  const groups = listed.map((item) => {
    const group = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    const names = (Array.isArray(group.guests) ? group.guests : []).map((name) => clip(name, LIMITS.name)).filter((name) => allowed.has(name));
    const date = (value: unknown) => {
      const next = clip(value, LIMITS.date);
      return dates.has(next) ? next : "";
    };
    return {
      guests: guests.filter((name) => names.includes(name)),
      arrival_airport: airportOf(group.arrival_airport),
      arrival_date: date(group.arrival_date),
      arrival_time: clip(group.arrival_time, LIMITS.time),
      arrival_flight: clip(group.arrival_flight, LIMITS.flight),
      departure_airport: airportOf(group.departure_airport),
      departure_date: date(group.departure_date),
      departure_time: clip(group.departure_time, LIMITS.time),
      departure_flight: clip(group.departure_flight, LIMITS.flight),
      hotel: clip(group.hotel, LIMITS.hotel),
      check_in: stayDate(group.check_in),
      check_out: stayDate(group.check_out),
    };
  }).filter((group) => group.guests.length);
  if (!groups.length) return null;
  return { pickup: body.pickup === "yes" ? "yes" : "no", groups };
}

/* ---------------------------------------------------------------- storage
 * Production: the Google Sheet, through the Apps Script web app in scripts/apps-script/Code.gs
 * (RSVP_SCRIPT_URL + RSVP_SCRIPT_SECRET). The script writes one party at a time under a lock.
 * Local development without those vars: data/rsvp-mock.json.
 */

export function useScript() {
  return Boolean(process.env.RSVP_SCRIPT_URL && process.env.RSVP_SCRIPT_SECRET);
}

type SheetRow = Record<string, string>;

/** `cacheable` is for the content read, which unstable_cache wraps; guest data is never cached. */
export async function callScript<T>(action: string, payload: Record<string, unknown> = {}, cacheable = false): Promise<T> {
  const res = await fetch(process.env.RSVP_SCRIPT_URL as string, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ secret: process.env.RSVP_SCRIPT_SECRET, action, ...payload }),
    ...(cacheable ? {} : { cache: "no-store" as const }),
    redirect: "follow",
  });
  const text = await res.text();
  let data: { ok?: boolean; result?: T; error?: string };
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`[sheet] ${action}: HTTP ${res.status}, not JSON`);
  }
  if (!data.ok) throw new Error(`[sheet] ${action}: ${data.error ?? "failed"}`);
  return data.result as T;
}

/** Guests tab column for each event. */
const EVENT_COLUMN: Record<string, string> = Object.fromEntries(
  EVENTS.map((event) => [event.slug, event.slug === "wedding" ? "Wedding" : event.title]),
);

const yes = (value: boolean) => (value ? "Yes" : "No");
const isYes = (value: string | undefined) => String(value ?? "").trim().toLowerCase() === "yes";
const listOf = (value: string | undefined) => String(value ?? "").split(",").map((item) => item.trim()).filter(Boolean);

function replyToSheet(row: ResponseRow): SheetRow {
  return {
    "Token": row.token,
    "Lead guest": row.lead_name,
    "Email": row.email,
    "WhatsApp": row.whatsapp,
    "Attending": yes(row.attending === "yes"),
    "Party size": String(row.attending === "yes" ? row.guests.length : 0),
    "Guests": row.guests.join(", "),
    "Note": row.note,
    "Travel": row.flights_status === "added" ? "Added" : "",
    "Travel updated": row.flights_updated_at,
    "Last reminder": row.last_reminder_at,
    "First replied": row.created_at,
    "Last updated": row.updated_at,
  };
}

function guestsToSheet(row: ResponseRow): SheetRow[] {
  return row.guests.map((name) => ({
    "Token": row.token,
    "Lead guest": row.lead_name,
    "Guest": name,
    ...Object.fromEntries(SLUGS.map((slug) => [EVENT_COLUMN[slug], yes(row.attending === "yes" && (row.events[slug] ?? []).includes(name))])),
    "Meal": row.meal[name] ?? "",
    "Dietary": row.dietary[name] ?? "",
  }));
}

function sheetToReplies(replies: SheetRow[], guests: SheetRow[]): ResponseRow[] {
  return replies.filter((reply) => reply["Token"]).map((reply) => {
    const party = guests.filter((guest) => guest["Token"] === reply["Token"] && guest["Guest"]);
    const names = party.map((guest) => guest["Guest"]);
    return {
      token: reply["Token"],
      created_at: reply["First replied"] ?? "",
      updated_at: reply["Last updated"] ?? "",
      lead_name: reply["Lead guest"] ?? "",
      email: reply["Email"] ?? "",
      whatsapp: reply["WhatsApp"] ?? "",
      attending: isYes(reply["Attending"]) ? "yes" : "no",
      guests: names.length ? names : [reply["Lead guest"] ?? ""].filter(Boolean),
      events: Object.fromEntries(SLUGS.map((slug) => [slug, party.filter((guest) => isYes(guest[EVENT_COLUMN[slug]])).map((guest) => guest["Guest"])])),
      meal: Object.fromEntries(party.filter((guest) => guest["Meal"]).map((guest) => [guest["Guest"], guest["Meal"]])),
      dietary: Object.fromEntries(party.filter((guest) => guest["Dietary"]).map((guest) => [guest["Guest"], guest["Dietary"]])),
      note: reply["Note"] ?? "",
      flights_status: String(reply["Travel"] ?? "").trim().toLowerCase() === "added" ? "added" : "none",
      flights_updated_at: reply["Travel updated"] ?? "",
      last_reminder_at: reply["Last reminder"] ?? "",
    };
  });
}

function travelToSheet(row: FlightGroup, lead: string): SheetRow {
  return {
    "Token": row.token,
    "Lead guest": lead,
    "Group": String(row.group),
    "Guests": row.guests.join(", "),
    "Arrival airport": row.arrival_airport,
    "Arrival date": row.arrival_date,
    "Arrival time": row.arrival_time,
    "Arrival flight": row.arrival_flight,
    "Departure airport": row.departure_airport,
    "Departure date": row.departure_date,
    "Departure time": row.departure_time,
    "Departure flight": row.departure_flight,
    "Airport pickup": yes(row.pickup === "yes"),
    "Hotel": row.hotel,
    "Check-in": row.check_in,
    "Check-out": row.check_out,
    "Updated": row.updated_at,
  };
}

function sheetToTravel(rows: SheetRow[]): FlightGroup[] {
  return rows.filter((row) => row["Token"]).map((row) => ({
    token: row["Token"],
    group: Number(row["Group"]) || 1,
    guests: listOf(row["Guests"]),
    arrival_airport: row["Arrival airport"] ?? "",
    arrival_date: row["Arrival date"] ?? "",
    arrival_time: row["Arrival time"] ?? "",
    arrival_flight: row["Arrival flight"] ?? "",
    departure_airport: row["Departure airport"] ?? "",
    departure_date: row["Departure date"] ?? "",
    departure_time: row["Departure time"] ?? "",
    departure_flight: row["Departure flight"] ?? "",
    pickup: isYes(row["Airport pickup"]) ? "yes" : "no",
    hotel: row["Hotel"] ?? "",
    check_in: row["Check-in"] ?? "",
    check_out: row["Check-out"] ?? "",
    updated_at: row["Updated"] ?? "",
  }));
}

async function readMock(): Promise<Store> {
  try {
    const raw = JSON.parse(await fs.readFile(FILE, "utf8")) as { responses?: Partial<ResponseRow>[]; flights?: Partial<FlightGroup>[] };
    return {
      responses: (raw.responses ?? []).map(normaliseResponse),
      flights: (raw.flights ?? []).map((row) => ({ hotel: "", check_in: "", check_out: "", ...row }) as FlightGroup),
    };
  } catch {
    return { responses: [], flights: [] };
  }
}

function normaliseResponse(row: Partial<ResponseRow>): ResponseRow {
  const dietary = row.dietary && typeof row.dietary === "object" ? row.dietary : parseDietary(String(row.dietary ?? ""));
  const meal = row.meal && typeof row.meal === "object" ? row.meal : parseDietary(String(row.meal ?? ""));
  return {
    token: row.token ?? "",
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
    lead_name: row.lead_name ?? "",
    email: row.email ?? "",
    whatsapp: row.whatsapp ?? "",
    attending: row.attending === "no" ? "no" : "yes",
    guests: row.guests ?? [],
    events: row.events ?? {},
    meal,
    dietary,
    note: row.note ?? "",
    flights_status: row.flights_status === "added" ? "added" : "none",
    flights_updated_at: row.flights_updated_at ?? "",
    last_reminder_at: row.last_reminder_at ?? "",
  };
}

async function writeMock(data: Store) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, `${JSON.stringify(data, null, 2)}\n`);
}

async function readStore(): Promise<Store> {
  if (!useScript()) return readMock();
  const data = await callScript<{ Replies: SheetRow[]; Guests: SheetRow[]; Travel: SheetRow[] }>("read");
  return { responses: sheetToReplies(data.Replies ?? [], data.Guests ?? []), flights: sheetToTravel(data.Travel ?? []) };
}

/* ---------------------------------------------------------------- operations */

export async function upsertResponse(input: RsvpInput) {
  const now = new Date().toISOString();
  const draft: ResponseRow = {
    token: input.token || newToken(),
    created_at: now,
    updated_at: now,
    lead_name: input.lead_name,
    email: input.email,
    whatsapp: input.whatsapp,
    attending: input.attending,
    guests: input.guests,
    events: input.events,
    meal: input.meal,
    dietary: input.dietary,
    note: input.note,
    flights_status: "none",
    flights_updated_at: "",
    last_reminder_at: "",
  };

  if (useScript()) {
    // The script matches the party by token, then email, and keeps its token, first-reply time and travel status.
    const saved = await callScript<SheetRow>("saveReply", { reply: replyToSheet(draft), guests: guestsToSheet(draft) });
    return {
      ...draft,
      token: saved["Token"] || draft.token,
      created_at: saved["First replied"] || draft.created_at,
      flights_status: String(saved["Travel"] ?? "").toLowerCase() === "added" ? "added" : "none",
      flights_updated_at: saved["Travel updated"] ?? "",
      last_reminder_at: saved["Last reminder"] ?? "",
    } satisfies ResponseRow;
  }

  const data = await readMock();
  const byToken = input.token ? data.responses.find((row) => row.token === input.token) : undefined;
  const existing = byToken ?? data.responses.find((row) => emailOf(row.email) === input.email);
  const row: ResponseRow = {
    ...draft,
    token: existing?.token || draft.token,
    created_at: existing?.created_at || now,
    flights_status: existing?.flights_status ?? "none",
    flights_updated_at: existing?.flights_updated_at ?? "",
    last_reminder_at: existing?.last_reminder_at ?? "",
  };
  const responses = existing ? data.responses.map((item) => (item === existing ? row : item)) : [...data.responses, row];
  await writeMock({ responses, flights: data.flights });
  return row;
}

export async function getResponse(token: string) {
  if (!/^[A-Za-z0-9_-]{16,}$/.test(token)) return null;
  const data = await readStore();
  return data.responses.find((row) => row.token === token) ?? null;
}

export async function getFlights(token: string) {
  if (!/^[A-Za-z0-9_-]{16,}$/.test(token)) return null;
  const data = await readStore();
  const response = data.responses.find((row) => row.token === token);
  if (!response || response.attending !== "yes") return null;
  const groups = data.flights.filter((row) => row.token === token).sort((a, b) => a.group - b.group);
  return { response, groups, closed: editsClosed() };
}

export async function saveFlights(token: string, input: FlightsInput) {
  if (editsClosed()) return "closed" as const;
  const now = new Date().toISOString();
  const next: FlightGroup[] = input.groups.map((group, index) => ({
    token,
    group: index + 1,
    guests: group.guests,
    arrival_airport: group.arrival_airport,
    arrival_date: group.arrival_date,
    arrival_time: group.arrival_time,
    arrival_flight: group.arrival_flight,
    departure_airport: group.departure_airport,
    departure_date: group.departure_date,
    departure_time: group.departure_time,
    departure_flight: group.departure_flight,
    pickup: input.pickup,
    hotel: group.hotel,
    check_in: group.check_in,
    check_out: group.check_out,
    updated_at: now,
  }));

  if (useScript()) {
    const response = await getResponse(token);
    if (!response) return "missing" as const;
    const result = await callScript<string>("saveTravel", { token, rows: next.map((row) => travelToSheet(row, response.lead_name)), at: now });
    return result === "saved" ? ("saved" as const) : ("missing" as const);
  }

  const data = await readMock();
  if (!data.responses.some((row) => row.token === token)) return "missing" as const;
  const flights = [...data.flights.filter((row) => row.token !== token), ...next];
  const responses = data.responses.map((row) => (row.token === token ? { ...row, flights_status: "added" as const, flights_updated_at: now } : row));
  await writeMock({ responses, flights });
  return "saved" as const;
}

/** Travel counts as complete when every guest is on a group with an arrival flight and a hotel. */
export function travelComplete(guests: string[], groups: FlightGroup[]) {
  return guests.every((name) => groups.some((group) => group.guests.includes(name) && group.arrival_flight && group.hotel));
}

export async function listAccepted(options: { missingFlightsOnly?: boolean } = {}) {
  const data = await readStore();
  return data.responses.filter((row) => {
    if (row.attending !== "yes" || !row.token) return false;
    if (!options.missingFlightsOnly) return true;
    return !travelComplete(row.guests, data.flights.filter((group) => group.token === row.token));
  });
}

export async function markReminded(tokens: string[], at: string) {
  if (!tokens.length) return;
  if (useScript()) {
    await callScript("markReminded", { tokens, at });
    return;
  }
  const data = await readMock();
  const chosen = new Set(tokens);
  const responses = data.responses.map((row) => (chosen.has(row.token) ? { ...row, last_reminder_at: at } : row));
  await writeMock({ responses, flights: data.flights });
}
