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

/*
 * The emails are the passport in miniature: parchment page, gold crest, gilt double rule.
 * Email clients ignore CSS variables and most web fonts, so colours are written out,
 * layout is tables with inline styles, and the script words are PNGs (public/images/elegant/email).
 */
const LINEN = "#E8DCC5";
const PAPER = "#F8F2E7";
const GOLD = "#B69A60";
const GOLD_SOFT = "#D9C9A3";
const OXBLOOD = "#641F2B";
const INK = "#3E2A2C";
const OLIVE = "#304D3B";
const MUTED = "#7A6458";
const SERIF = "'Cormorant Garamond',Garamond,Georgia,'Times New Roman',serif";
const CAPS = `font-family:${SERIF};font-size:11px;letter-spacing:3px;text-transform:uppercase;`;
const MRZ = "P&lt;MNE&lt;NICOLE&lt;&lt;SCOTT&lt;&lt;&lt;&lt;050827&lt;BAY&lt;OF&lt;KOTOR&lt;&lt;&lt;";

/** Script words drawn as images, with their display size (the files are 2x). */
const SCRIPT_IMG = {
  "thank-you": [244, 75],
  "your-travel": [256, 59],
  friday: [116, 55],
  saturday: [144, 55],
  sunday: [127, 55],
} as const;
type ScriptWord = keyof typeof SCRIPT_IMG;

function scriptImg(origin: string, word: ScriptWord, alt: string, scale = 1) {
  const [w, h] = SCRIPT_IMG[word];
  const W = Math.round(w * scale), H = Math.round(h * scale);
  return `<img src="${origin}/images/elegant/email/${word}@2x.png" width="${W}" height="${H}" alt="${esc(alt)}" style="display:block;border:0;width:${W}px;height:${H}px;color:${OXBLOOD};font-family:${SERIF};font-style:italic;font-size:${Math.round(H * 0.6)}px;">`;
}

/** Two thin gold lines, like the rule under the site's titles. */
function rule(width = "100%", top = 24, bottom = 24) {
  return `<table role="presentation" width="${width}" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:${top}px auto ${bottom}px;border-collapse:collapse;"><tr><td style="border-top:1px solid ${GOLD};height:2px;line-height:2px;font-size:0;">&nbsp;</td></tr><tr><td style="border-top:1px solid ${GOLD_SOFT};height:1px;line-height:1px;font-size:0;">&nbsp;</td></tr></table>`;
}

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr><td bgcolor="${OXBLOOD}" style="background:${OXBLOOD};border:1px solid ${OXBLOOD};"><a href="${href}" style="display:block;padding:17px 26px;border:1px solid ${GOLD};margin:3px;font-family:${SERIF};font-size:13px;letter-spacing:2.5px;white-space:nowrap;text-transform:uppercase;color:${PAPER};text-decoration:none;">${label}</a></td></tr></table>`;
}

function section(title: string) {
  return `<p style="margin:0 0 12px;${CAPS}color:${OLIVE};text-align:center;">${title}</p>`;
}

interface Page {
  preheader: string;
  heading: string; // script image html
  sub?: string; // line under the script heading
  body: string;
}

function page(origin: string, { preheader, heading, sub, body }: Page) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>Nicole &amp; Scott</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<style>
  a { color: ${OXBLOOD}; }
  @media (max-width: 520px) {
    .pad { padding: 32px 22px 30px !important; }
    .outer { padding: 12px 8px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${LINEN};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${esc(preheader)}&nbsp;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${LINEN}" style="background:${LINEN};">
<tr><td class="outer" align="center" style="padding:28px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
  <tr><td bgcolor="${PAPER}" style="background:${PAPER};border:1px solid ${GOLD};padding:6px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${GOLD_SOFT};">
    <tr><td class="pad" align="center" style="padding:40px 40px 34px;font-family:${SERIF};color:${INK};text-align:center;">
      <img src="${origin}/images/elegant/email/crest@2x.png" width="92" height="125" alt="Nicole and Scott" style="display:block;margin:0 auto 22px;border:0;width:92px;height:125px;">
      <p style="margin:0 0 14px;${CAPS}color:${MUTED};">The wedding passport</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr><td>${heading}</td></tr></table>
      ${sub ? `<p style="margin:10px 0 0;font-family:${SERIF};font-size:15px;letter-spacing:3px;text-transform:uppercase;color:${OXBLOOD};">${sub}</p>` : ""}
      ${rule("72%", 24, 26)}
      ${body}
      ${rule("100%", 32, 18)}
      <p style="margin:0;font-size:15px;line-height:1.5;color:${MUTED};">Questions about the weekend? Write to ${esc(CONTACT.person)} at ${esc(CONTACT.planner)},<br><a href="mailto:${CONTACT.email}" style="color:${OXBLOOD};">${CONTACT.email}</a></p>
      <p style="margin:16px 0 0;${CAPS}letter-spacing:2px;color:${OXBLOOD};">Nicole &amp; Scott &middot; Montenegro<br>August 5&ndash;8, 2027</p>
      <p style="margin:14px 0 0;font-family:'Courier New',Courier,monospace;font-size:9px;letter-spacing:1px;color:#B3A08C;word-break:break-all;">${MRZ}</p>
    </td></tr>
    </table>
  </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const DAY_WORD: Record<string, ScriptWord> = { Friday: "friday", Saturday: "saturday", Sunday: "sunday" };

async function deliver(to: string, subject: string, text: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!key || !from) {
    console.log(`[rsvp email]\nTo: ${to}\nSubject: ${subject}\n${text}`);
    return;
  }
  const { Resend } = await import("resend");
  const resend = new Resend(key);
  // a guest hitting Reply reaches the planners (the sending address has no inbox)
  // comma separated, e.g. "silvana@...,ivana@..."
  const replyTo = (process.env.RESEND_REPLY_TO ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  const result = await resend.emails.send({ from, to, subject, text, html, replyTo: replyTo.length ? replyTo : undefined });
  if (result.error) throw new Error(result.error.message);
}

type Email = { subject: string; text: string; html: string };

export async function sendRsvpEmail(row: ResponseRow, origin: string) {
  const email = renderRsvpEmail(row, origin);
  await deliver(row.email, email.subject, email.text, email.html);
}

export async function sendFlightReminder(row: ResponseRow, origin: string) {
  const email = renderFlightReminder(row, origin);
  await deliver(row.email, email.subject, email.text, email.html);
}

/** Builds the reply email without sending it (also used by the local preview). */
export function renderRsvpEmail(row: ResponseRow, origin: string): Email {
  const people = row.guests.length ? row.guests : [row.lead_name];
  const names = joinNames(people);

  if (row.attending === "no") {
    const lead = firstName(row.lead_name || people[0] || "");
    const text = [`Thank you, ${lead}.`, "", "We'll miss you, and we'll raise a glass to you on the Adriatic.", "", `If anything changes, write to ${CONTACT.person} at ${CONTACT.email}.`].join("\n");
    const html = page(origin, {
      preheader: "Thank you for letting us know. We'll miss you.",
      heading: scriptImg(origin, "thank-you", "Thank you"),
      sub: esc(lead),
      body: `<p style="margin:0;font-size:19px;line-height:1.55;">We&rsquo;ll miss you, and we&rsquo;ll raise a glass to you on the Adriatic.</p>
      <p style="margin:14px 0 0;font-size:17px;line-height:1.55;font-style:italic;color:${MUTED};">If anything changes, just write to us.</p>`,
    });
    return { subject: "Thank you for letting us know", text, html };
  }

  const flights = `${origin}/flights/${row.token}`;
  const edit = `${origin}/rsvp/edit/${row.token}`;
  const going = (slug: string) => people.filter((name) => row.events[slug]?.includes(name));
  const events = EVENTS.filter((event) => going(event.slug).length > 0);

  // Plain text, for clients that show no HTML and for spam filters.
  const guestLines = people.map((name) => {
    const count = EVENTS.filter((event) => row.events[event.slug]?.includes(name)).length;
    const food = [row.meal[name] ? `${row.meal[name]} at the wedding dinner` : "", row.dietary[name]].filter(Boolean).join(", ");
    return `${name}: ${count === 0 ? "Not attending" : `${count} of ${EVENTS.length} events`}${food ? ` · ${food}` : ""}`;
  });
  const eventLines = events.map((event) => {
    const who = going(event.slug);
    return `${event.day}, ${event.title}: ${event.whenShort}, ${event.venue}, ${event.place}${who.length < people.length ? ` (${joinNames(who)})` : ""}`;
  });
  const text = [
    `Thank you, ${names}. We can't wait to celebrate with you in Montenegro.`,
    "",
    "YOUR PARTY",
    ...guestLines,
    "",
    "YOUR WEEKEND",
    ...(eventLines.length ? eventLines : ["No events selected"]),
    "",
    "ONE MORE THING",
    `Add your flights and hotel so we can arrange your transfers: ${flights}`,
    "",
    `Change your reply: ${edit}`,
    "",
    `Questions? ${CONTACT.person} at ${CONTACT.planner}, ${CONTACT.email}`,
  ].join("\n");

  const party = people
    .map((name) => {
      const count = EVENTS.filter((event) => row.events[event.slug]?.includes(name)).length;
      const food = [row.meal[name] ? `${row.meal[name]} at the wedding dinner` : "", row.dietary[name]].filter(Boolean).join(", ");
      return `<tr>
        <td style="padding:12px 0;border-bottom:1px solid ${GOLD_SOFT};font-size:19px;color:${OXBLOOD};text-align:left;">${esc(name)}${food ? `<br><span style="font-size:15px;font-style:italic;color:${MUTED};">${esc(food)}</span>` : ""}</td>
        <td style="padding:12px 0;border-bottom:1px solid ${GOLD_SOFT};font-size:16px;color:${INK};text-align:right;vertical-align:top;white-space:nowrap;">${count === 0 ? "Not attending" : `${count} of ${EVENTS.length} events`}</td>
      </tr>`;
    })
    .join("");

  const weekend = events
    .map((event) => {
      const who = going(event.slug);
      const word = DAY_WORD[event.day];
      const day = word ? scriptImg(origin, word, event.day, 0.7) : `<span style="font-size:24px;font-style:italic;color:${OXBLOOD};">${esc(event.day)}</span>`;
      return `<tr>
        <td width="104" style="padding:14px 10px 14px 0;border-bottom:1px solid ${GOLD_SOFT};vertical-align:middle;">${day}</td>
        <td style="padding:14px 0;border-bottom:1px solid ${GOLD_SOFT};text-align:left;vertical-align:middle;">
          <span style="${CAPS}font-size:11px;letter-spacing:2px;color:${OXBLOOD};">${esc(event.title)}</span><br>
          <span style="font-size:17px;font-style:italic;color:${INK};">${esc(event.whenShort)}</span><br>
          <span style="font-size:15px;color:${MUTED};">${esc(event.venue)}, ${esc(event.place)}</span>${
            who.length < people.length ? `<br><span style="font-size:14px;font-style:italic;color:${MUTED};">${esc(joinNames(who))}</span>` : ""
          }
        </td>
      </tr>`;
    })
    .join("");

  const html = page(origin, {
    preheader: "Your reply is in. Add your flights and hotel so we can arrange your transfers.",
    heading: scriptImg(origin, "thank-you", "Thank you"),
    sub: esc(names),
    body: `<p style="margin:0 0 30px;font-size:19px;line-height:1.55;">We can&rsquo;t wait to celebrate with you in Montenegro. Here is your reply, all in one place.</p>
      ${section("Your party")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${OXBLOOD};margin:0 0 32px;">${party}</table>
      ${
        events.length
          ? `${section("Your weekend")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${OXBLOOD};margin:0 0 34px;">${weekend}</table>`
          : ""
      }
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1E7D4" style="background:#F1E7D4;border:1px solid ${GOLD_SOFT};">
      <tr><td align="center" style="padding:26px 22px 28px;text-align:center;">
        ${section("One more thing")}
        <p style="margin:0 0 20px;font-size:18px;line-height:1.5;">Add your flights and hotel so we can arrange your transfers. You can do it now, or later from this email.</p>
        ${button(flights, "Add flights and hotel")}
      </td></tr>
      </table>
      <p style="margin:22px 0 0;font-size:16px;"><a href="${edit}" style="color:${OXBLOOD};">Change your reply</a></p>`,
  });
  return { subject: "You're coming to Montenegro", text, html };
}

export function renderFlightReminder(row: ResponseRow, origin: string): Email {
  const url = `${origin}/flights/${row.token}`;
  const lead = firstName(row.lead_name || row.guests[0] || "");
  const text = [
    `Hi ${lead},`,
    "",
    "We're starting to plan the transfers for Nicole & Scott's wedding weekend. Add your flights and hotel so we can meet you on arrival:",
    url,
    "",
    `Questions? ${CONTACT.person} at ${CONTACT.planner}, ${CONTACT.email}`,
  ].join("\n");
  const html = page(origin, {
    preheader: "Add your flights and hotel so we can arrange your transfers.",
    heading: scriptImg(origin, "your-travel", "Your travel"),
    sub: lead ? `For ${esc(lead)}` : undefined,
    body: `<p style="margin:0 0 26px;font-size:19px;line-height:1.55;">We&rsquo;re starting to plan the transfers for the wedding weekend. Add your flights and hotel so we can meet you on arrival.</p>
      ${button(url, "Add flights and hotel")}
      <p style="margin:18px 0 0;font-size:16px;font-style:italic;color:${MUTED};">It takes about a minute.</p>`,
  });
  return { subject: "Your travel for Nicole & Scott's wedding", text, html };
}
