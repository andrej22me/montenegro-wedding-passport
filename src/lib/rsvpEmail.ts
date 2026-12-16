import { CONTACT, EVENTS } from "@/data/weddingData";
import type { ResponseRow } from "@/lib/rsvpStore";

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

function joinNames(names: string[]) {
  const firsts = names.map(firstName);
  if (firsts.length <= 1) return firsts[0] ?? "";
  if (firsts.length === 2) return `${firsts[0]} and ${firsts[1]}`;
  return `${firsts.slice(0, -1).join(", ")} and ${firsts.at(-1)}`;
}

function esc(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* Email clients ignore CSS variables, so the token values are written out. */
const LINEN = "#E8DCC5";
const BURGUNDY = "#641F2B";
const CREAM = "#F8F2E7";
const SERIF = "'Cottage Dreams',Garamond,Georgia,'Times New Roman',serif";
const SCRIPT = "'Cottage Dreams Script','Snell Roundhand',cursive";

function page(origin: string, title: string, body: string, button?: { href: string; label: string }, extra?: string) {
  return `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
@font-face{font-family:'Cottage Dreams';font-weight:400;src:url(${origin}/fonts/cottagedreams-webfont.woff2) format('woff2');}
@font-face{font-family:'Cottage Dreams Script';font-weight:400;src:url(${origin}/fonts/cottagedreams-script-webfont.woff2) format('woff2');}
</style>
</head>
<body style="margin:0;background:${LINEN};color:${BURGUNDY};">
  <div style="max-width:480px;margin:0 auto;padding:40px 24px 48px;font-family:${SERIF};text-align:center;">
    <img src="${origin}/images/elegant/wax-seal@email.png" width="120" height="120" alt="" style="display:block;margin:0 auto 16px;border:0;">
    <h1 style="margin:0 0 24px;font-family:${SCRIPT};font-weight:400;font-size:44px;line-height:1.15;color:${BURGUNDY};">${title}</h1>
    <div style="font-size:18px;line-height:1.5;">${body}</div>
    ${button ? `<a href="${button.href}" style="display:block;margin-top:28px;background:${BURGUNDY};color:${CREAM};text-align:center;text-decoration:none;font-family:${SERIF};font-size:15px;letter-spacing:0.22em;text-transform:uppercase;line-height:58px;">${button.label}</a>` : ""}
    ${extra ? `<p style="margin:20px 0 0;font-size:17px;font-style:italic;">${extra}</p>` : ""}  </div>
</body>
</html>`;
}

async function deliver(to: string, subject: string, text: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!key || !from) {
    console.log(`[rsvp email]\nTo: ${to}\nSubject: ${subject}\n${text}`);
    return;
  }
  const { Resend } = await import("resend");
  const resend = new Resend(key);
  const result = await resend.emails.send({ from, to, subject, text, html });
  if (result.error) throw new Error(result.error.message);
}

export async function sendRsvpEmail(row: ResponseRow, origin: string) {
  const names = joinNames(row.guests.length ? row.guests : [row.lead_name]);
  if (row.attending === "no") {
    const text = "Thank you, we'll miss you.";
    await deliver(row.email, "Thank you", text, page(origin, "Thank you, we'll miss you.", `<p style="margin:0;">${text}</p>`));
    return;
  }
  const lines = row.guests.map((name) => {
    const count = EVENTS.filter((event) => row.events[event.slug]?.includes(name)).length;
    const food = [row.meal[name], row.dietary[name]].filter(Boolean).join(", ");
    const events = count === 0 ? "Not attending" : `${count} of ${EVENTS.length} events`;
    return `${firstName(name)}: ${events}${food ? ` · ${food}` : ""}`;
  });
  const flights = `${origin}/flights/${row.token}`;
  const edit = `${origin}/rsvp/edit/${row.token}`;
  const text = [`Thank you, ${names}.`, "", ...lines, "", `Add your flights and hotel, now or later: ${flights}`, `Change your reply: ${edit}`].join("\n");
  const html = page(
    origin,
    `Thank you, ${esc(names)}.`,
    lines.map((line) => `<p style="margin:0 0 8px;">${esc(line)}</p>`).join(""),
    { href: flights, label: "Add flights and hotel" },
    `<a href="${edit}" style="color:${BURGUNDY};">Change your reply</a>`,
  );
  await deliver(row.email, "You're coming", text, html);
}

export async function sendFlightReminder(row: ResponseRow, origin: string) {
  const url = `${origin}/flights/${row.token}`;
  const text = `Add your flights and hotel for Nicole & Scott's wedding, so we can plan your transfers: ${url}`;
  const html = page(
    origin,
    "Your travel",
    `<p style="margin:0;">Add your flights and hotel for Nicole &amp; Scott's wedding, so we can plan your transfers.</p>`,
    { href: url, label: "Add flights and hotel" },
    `Or email <a href="mailto:${CONTACT.email}" style="color:${BURGUNDY};">${CONTACT.person}</a>.`,
  );
  await deliver(row.email, "Your travel for Nicole & Scott's wedding", text, html);
}
