/**
 * Nicole & Scott wedding site: Google Sheet bridge.
 *
 * Paste this into the Sheet (Extensions > Apps Script), set SITE_SECRET below to the value
 * in Vercel's RSVP_SCRIPT_SECRET, then Deploy > New deployment > Web app,
 * Execute as: Me, Who has access: Anyone. Put the web app URL in Vercel as RSVP_SCRIPT_URL.
 *
 * The website writes the Replies, Guests and Travel tabs through this script and reads the
 * Events, Hotels, Airports, FAQ and Settings tabs from it. Every write holds a lock, so two
 * guests replying at the same moment cannot overwrite each other.
 */

const SITE_SECRET = "PASTE_SECRET_HERE";

const DATA_TABS = ["Replies", "Guests", "Travel"];
const CONTENT_TABS = ["Events", "Hotels", "Airports", "FAQ", "Settings"];

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return reply_({ ok: false, error: "bad json" });
  }
  if (!SITE_SECRET || SITE_SECRET === "PASTE_SECRET_HERE" || body.secret !== SITE_SECRET) {
    return reply_({ ok: false, error: "unauthorised" });
  }
  try {
    switch (body.action) {
      case "read":
        return reply_({ ok: true, result: readTabs_(DATA_TABS) });
      case "content":
        return reply_({ ok: true, result: readTabs_(CONTENT_TABS) });
      case "saveReply":
        return reply_({ ok: true, result: locked_(() => saveReply_(body.reply, body.guests)) });
      case "saveTravel":
        return reply_({ ok: true, result: locked_(() => saveTravel_(body.token, body.rows, body.at)) });
      case "markReminded":
        return reply_({ ok: true, result: locked_(() => markReminded_(body.tokens, body.at)) });
      default:
        return reply_({ ok: false, error: "unknown action" });
    }
  } catch (err) {
    return reply_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/** Content only, for a quick check in the browser: .../exec?secret=... */
function doGet(e) {
  if (!e || !e.parameter || e.parameter.secret !== SITE_SECRET || SITE_SECRET === "PASTE_SECRET_HERE") {
    return reply_({ ok: false, error: "unauthorised" });
  }
  return reply_({ ok: true, result: readTabs_(CONTENT_TABS) });
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function locked_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const result = fn();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function sheet_(name) {
  const sheet = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sheet) throw new Error("Missing tab: " + name);
  return sheet;
}

function header_(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map((h) => String(h).trim());
}

/** Every row below the header as an object keyed by the header text. */
function rows_(sheet) {
  const header = header_(sheet);
  const last = sheet.getLastRow();
  if (last < 2) return { header: header, rows: [] };
  const values = sheet.getRange(2, 1, last - 1, header.length).getDisplayValues();
  const rows = values.map((cells) => {
    const row = {};
    header.forEach((h, i) => { if (h) row[h] = cells[i]; });
    return row;
  });
  return { header: header, rows: rows };
}

function readTabs_(names) {
  const out = {};
  names.forEach((name) => {
    out[name] = rows_(sheet_(name)).rows.filter((row) => Object.keys(row).some((k) => String(row[k]).trim() !== ""));
  });
  return out;
}

/** Guest text is stored as text: a leading = + - @ would otherwise run as a formula. */
function safe_(value) {
  const text = value == null ? "" : String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function toCells_(header, row) {
  return header.map((h) => safe_(row[h]));
}

function deleteWhere_(sheet, column, value) {
  const header = header_(sheet);
  const index = header.indexOf(column);
  const last = sheet.getLastRow();
  if (index < 0 || last < 2) return;
  const values = sheet.getRange(2, index + 1, last - 1, 1).getDisplayValues();
  for (let i = values.length - 1; i >= 0; i--) {
    if (values[i][0] === value) sheet.deleteRow(i + 2);
  }
}

function append_(sheet, rows) {
  if (!rows.length) return;
  const header = header_(sheet);
  const start = sheet.getLastRow() + 1;
  sheet.getRange(start, 1, rows.length, header.length).setValues(rows.map((row) => toCells_(header, row)));
}

/**
 * Adds or updates one party. Matches on Token, then on Email. Keeps the existing token,
 * first-reply time and travel status, and replaces that party's rows on the Guests tab.
 */
function saveReply_(reply, guests) {
  const sheet = sheet_("Replies");
  const data = rows_(sheet);
  const email = String(reply["Email"] || "").trim().toLowerCase();
  let index = reply["Token"] ? data.rows.findIndex((row) => row["Token"] === reply["Token"]) : -1;
  if (index < 0 && email) index = data.rows.findIndex((row) => String(row["Email"]).trim().toLowerCase() === email);

  let merged = Object.assign({}, reply);
  if (index >= 0) {
    const existing = data.rows[index];
    merged = Object.assign({}, reply, {
      "Token": existing["Token"] || reply["Token"],
      "First replied": existing["First replied"] || reply["First replied"],
      "Travel": existing["Travel"],
      "Travel updated": existing["Travel updated"],
      "Last reminder": existing["Last reminder"],
    });
    sheet.getRange(index + 2, 1, 1, data.header.length).setValues([toCells_(data.header, merged)]);
  } else {
    append_(sheet, [merged]);
  }

  const guestSheet = sheet_("Guests");
  deleteWhere_(guestSheet, "Token", merged["Token"]);
  append_(guestSheet, (guests || []).map((guest) => Object.assign({}, guest, { "Token": merged["Token"] })));
  return merged;
}

/** Replaces one party's travel rows and marks their reply as having travel. */
function saveTravel_(token, rows, at) {
  const replies = sheet_("Replies");
  const data = rows_(replies);
  const index = data.rows.findIndex((row) => row["Token"] === token);
  if (!token || index < 0) return "missing";

  const travel = sheet_("Travel");
  deleteWhere_(travel, "Token", token);
  append_(travel, (rows || []).map((row) => Object.assign({}, row, { "Token": token })));

  const updated = Object.assign({}, data.rows[index], { "Travel": "Added", "Travel updated": at });
  replies.getRange(index + 2, 1, 1, data.header.length).setValues([toCells_(data.header, updated)]);
  return "saved";
}

function markReminded_(tokens, at) {
  const chosen = {};
  (tokens || []).forEach((t) => { chosen[t] = true; });
  const sheet = sheet_("Replies");
  const data = rows_(sheet);
  const column = data.header.indexOf("Last reminder");
  if (column < 0) return 0;
  let count = 0;
  data.rows.forEach((row, i) => {
    if (chosen[row["Token"]]) {
      sheet.getRange(i + 2, column + 1).setValue(at);
      count++;
    }
  });
  return count;
}
