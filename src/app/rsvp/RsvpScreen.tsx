"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import RsvpShell from "@/components/RsvpShell";
import { CONTACT, COUPLE, EVENTS as DEFAULT_EVENTS, MEALS, type WeddingEvent } from "@/data/weddingData";

const STORAGE = "ns-rsvp-draft";
const STEPS = ["choose", "who", "events", "meal", "contact", "decline", "done", "declined"] as const;
type Step = (typeof STEPS)[number];

type Draft = {
  guests: string[];
  att: Record<string, boolean[]>;
  meal: string[];
  diet: string[];
  email: string;
  phone: string;
  note: string;
  dname: string;
  done: { declined: boolean; names: string[]; counts: string[]; token: string } | null;
};

export type ReplySeed = {
  token: string;
  guests: string[];
  events: Record<string, string[]>;
  meal: Record<string, string>;
  dietary: Record<string, string>;
  email: string;
  whatsapp: string;
};

const stepButton = "btn btn-solid h-[58px] w-full border-0 bg-burgundy text-[15px] tracking-[0.22em] text-cream uppercase";
const capsLink = "inline-flex min-h-11 items-center text-[13px] tracking-[0.2em] text-sea uppercase no-underline hover:text-olive-dark";

function attendanceFrom(seed?: ReplySeed) {
  if (!seed) return {};
  return Object.fromEntries(
    DEFAULT_EVENTS.map((event, eventIndex) => [
      eventIndex,
      seed.guests.map((name) => seed.events[event.slug]?.includes(name) !== false),
    ]),
  );
}

function isStep(value: string | null): value is Step {
  return STEPS.includes(value as Step);
}

function firstName(name: string, index: number) {
  const word = name.trim().split(/\s+/)[0];
  return word || `Guest ${index + 1}`;
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function emailOk(value: string) {
  return /\S+@\S+\.\S+/.test(value);
}

function loadDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(STORAGE);
    if (!raw) return null;
    const data = JSON.parse(raw) as Draft;
    return data && Array.isArray(data.guests) ? data : null;
  } catch {
    return null;
  }
}

export default function RsvpScreen({
  seed, locked = false, events = DEFAULT_EVENTS, replyByScript = COUPLE.replyByScript,
}: { seed?: ReplySeed; locked?: boolean; events?: WeddingEvent[]; replyByScript?: string }) {
  const EVENTS = events;
  const router = useRouter();
  const params = useSearchParams();
  const editing = Boolean(seed);
  const base = seed ? `/rsvp/edit/${seed.token}` : "/rsvp";
  const requested = params.get("step");
  const asked: Step = isStep(requested) ? requested : editing ? "who" : "choose";
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);
  const [guests, setGuests] = useState<string[]>(seed?.guests.length ? seed.guests : [""]);
  const [att, setAtt] = useState<Record<string, boolean[]>>(() => attendanceFrom(seed));
  const [meal, setMeal] = useState<string[]>(() => (seed?.guests ?? [""]).map((name) => seed?.meal[name] ?? ""));
  const [diet, setDiet] = useState<string[]>(() => (seed?.guests ?? [""]).map((name) => seed?.dietary[name] ?? ""));
  const [email, setEmail] = useState(seed?.email ?? "");
  const [phone, setPhone] = useState(seed?.whatsapp ?? "");
  const [note, setNote] = useState("");
  const [dname, setDname] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<Draft["done"]>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const finished = asked === "done" || asked === "declined";
  const step: Step = finished && ready && !done ? "choose" : asked;

  useEffect(() => {
    if (editing) {
      setReady(true);
      return;
    }
    const draft = loadDraft();
    if (draft) {
      setGuests(draft.guests.length ? draft.guests : [""]);
      setAtt(draft.att ?? {});
      setMeal(draft.meal ?? draft.guests.map(() => ""));
      setDiet(draft.diet ?? draft.guests.map(() => ""));
      setEmail(draft.email ?? "");
      setPhone(draft.phone ?? "");
      setNote(draft.note ?? "");
      setDname(draft.dname ?? "");
      setDone(draft.done ?? null);
    }
    setReady(true);
  }, [editing]);

  useEffect(() => {
    if (!ready || editing) return;
    const draft: Draft = { guests, att, meal, diet, email, phone, note, dname, done };
    sessionStorage.setItem(STORAGE, JSON.stringify(draft));
  }, [ready, editing, guests, att, meal, diet, email, phone, note, dname, done]);

  useEffect(() => {
    if (step === "choose") return;
    titleRef.current?.focus();
  }, [step]);

  const go = (next: Step) => {
    setMessage("");
    if (next === "choose" && editing) {
      router.push("/weekend");
      return;
    }
    // Only ?step= changes, so switch in the browser: router.push would wait on a server round trip.
    const href = next === "choose" ? "/rsvp" : `${base}?step=${next}`;
    window.history.pushState(null, "", href);
  };

  const on = (eventIndex: number, guestIndex: number) => att[eventIndex]?.[guestIndex] !== false;
  // Meal choice only matters for the wedding dinner (the rehearsal dinner is served family style).
  const W = EVENTS.findIndex((item) => item.slug === "wedding");
  const atWedding = (guestIndex: number) => W >= 0 && on(W, guestIndex);
  const atAny = (guestIndex: number) => EVENTS.some((_, eventIndex) => on(eventIndex, guestIndex));
  const diners = guests.map((_, index) => index).filter(atAny);
  const afterEvents: Step = diners.length ? "meal" : "contact";
  const backTo = { who: "choose", events: "who", meal: "events", contact: afterEvents === "meal" ? "meal" : "events", decline: "choose" } as const;
  const counts = guests.map((_, guestIndex) => EVENTS.filter((_, eventIndex) => on(eventIndex, guestIndex)).length);
  const summary = guests.map((guest, index) => ({
    name: guest.trim() || `Guest ${index + 1}`,
    count: counts[index] === 0 ? "Not attending" : `${counts[index]} of ${EVENTS.length} events`,
  }));
  const nameOk = (index: number) => (guests[index] ?? "").trim().length > 1;
  // Every card needs a name; the X is the only way to drop a guest.
  const whoOk = guests.every((_, index) => nameOk(index));
  const mealOk = guests.every((_, index) => !atWedding(index) || Boolean(meal[index]));
  const eventsFor = (index: number) => EVENTS.filter((_, eventIndex) => on(eventIndex, index)).map((item) => item.title.replace(/^The (\w)/, (_, first: string) => first.toUpperCase())).join(", ") || "Not attending";
  const food = (index: number) => [atWedding(index) ? meal[index] : "", diet[index]?.trim()].filter(Boolean).join(", ") || "None";
  const declineOk = dname.trim().length > 1 && emailOk(email);
  const stepTotal = afterEvents === "meal" ? 4 : 3;
  const stepNum = step === "who" ? 1 : step === "events" ? 2 : step === "meal" ? 3 : step === "contact" ? stepTotal : 0;

  const toggle = (eventIndex: number, guestIndex: number) => {
    setAtt((current) => {
      const row = [...(current[eventIndex] ?? [])];
      row[guestIndex] = current[eventIndex]?.[guestIndex] === false;
      return { ...current, [eventIndex]: row };
    });
  };

  const removeGuest = (index: number) => {
    setGuests((current) => current.filter((_, guestIndex) => guestIndex !== index));
    setMeal((current) => current.filter((_, guestIndex) => guestIndex !== index));
    setDiet((current) => current.filter((_, guestIndex) => guestIndex !== index));
    setAtt((current) =>
      Object.fromEntries(
        Object.entries(current).map(([key, row]) => [key, row.filter((_, guestIndex) => guestIndex !== index)]),
      ),
    );
  };

  const send = async (event: React.FormEvent<HTMLFormElement>, attending: "yes" | "no") => {
    event.preventDefault();
    const company = String(new FormData(event.currentTarget).get("hp") ?? "");
    const people = attending === "yes"
      ? guests.map((name, index) => ({ name: name.trim(), index })).filter((person) => person.name)
      : [{ name: dname.trim(), index: 0 }];
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attending,
        lead_name: people[0]?.name ?? "",
        guests: people.map((person) => person.name),
        email,
        whatsapp: attending === "yes" ? phone : "",
        note: attending === "no" ? note : "",
        token: seed?.token,
        meal: Object.fromEntries(people.map((person) => [person.name, attending === "yes" && atWedding(person.index) ? meal[person.index] ?? "" : ""])),
        dietary: Object.fromEntries(people.map((person) => [person.name, attending === "yes" ? diet[person.index] ?? "" : ""])),
        events: Object.fromEntries(
          EVENTS.map((item, eventIndex) => [
            item.slug,
            people.filter((person) => (attending === "yes" ? on(eventIndex, person.index) : false)).map((person) => person.name),
          ]),
        ),
        hp: company,
      }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setMessage(data.error ?? "Please try again.");
      return;
    }
    const names = attending === "yes" ? people.map((person) => firstName(person.name, person.index)) : [firstName(dname, 0)];
    const sentCounts = attending === "yes"
      ? people.map((person) => {
          const count = EVENTS.filter((_, eventIndex) => on(eventIndex, person.index)).length;
          return count === 0 ? "Not attending" : `${count} of ${EVENTS.length} events`;
        })
      : [];
    setDone({ declined: attending === "no", names, counts: sentCounts, token: data.token ?? "" });
    go(attending === "no" ? "declined" : "done");
  };

  if (locked && seed) {
    return (
      <RsvpShell>
        <div className="flex flex-col items-center gap-4 pt-8 text-center">
          <h1 className="m-0 font-script text-[44px] leading-[1.1] font-normal text-terracotta">Replies are closed. Email Silvana.</h1>
          <a href={`mailto:${CONTACT.email}`} className="text-lg">{CONTACT.person}</a>
          <div className="w-full border-t border-burgundy text-left">
            {seed.guests.map((name) => (
              <div key={name} className="flex justify-between gap-3 border-b border-[var(--hairline)] py-3">
                <span className="text-[19px]">{firstName(name, 0)}</span>
                <span className="text-[17px]">{[seed.meal[name], seed.dietary[name]].filter(Boolean).join(", ") || "None"}</span>
              </div>
            ))}
          </div>
        </div>
      </RsvpShell>
    );
  }

  if (step === "choose") {
    return (
      <RsvpShell tone="olive">
        <Choose replyByScript={replyByScript} onAccept={() => go("who")} onDecline={() => go("decline")} />
      </RsvpShell>
    );
  }

  if (step === "done" || step === "declined") {
    if (!ready) return <RsvpShell>{null}</RsvpShell>;
    const declined = step === "declined" || Boolean(done?.declined);
    return (
      <RsvpShell>
        <Done
          titleRef={titleRef}
          declined={declined}
          title={step === "declined" ? `Thank you, ${firstName(done?.names[0] || dname, 0)}.` : `Thank you, ${joinNames(done?.names?.length ? done.names : summary.map((item) => firstName(item.name, 0)))}.`}
          summary={done?.counts.length ? done.names.map((name, index) => ({ name, count: done.counts[index] ?? "" })) : summary}
          token={done?.token ?? ""}
        />
      </RsvpShell>
    );
  }

  const title = step === "who" ? "Who's coming?" : step === "events" ? "Which events?" : step === "meal" ? "At the table" : step === "contact" ? "Where can we reach you?" : "We'll miss you";

  let bar: React.ReactNode = null;
  if (step === "who") bar = <StepButton label="Continue" onClick={() => (whoOk ? (setTried(false), go("events")) : setTried(true))} />;
  if (step === "events") bar = <StepButton label="Continue" onClick={() => go(afterEvents)} />;
  if (step === "meal") bar = <StepButton label="Continue" onClick={() => (mealOk ? (setTried(false), go("contact")) : setTried(true))} />;
  if (step === "contact") bar = <StepButton label="Send reply" type="submit" form="rsvp-contact" disabled={!emailOk(email) || busy} />;
  if (step === "decline") bar = <StepButton label="Send reply" type="submit" form="rsvp-decline" disabled={!declineOk || busy} />;

  return (
    <RsvpShell
      back={{ onClick: () => go(backTo[step]) }}
      step={stepNum > 0 ? [stepNum, stepTotal] : undefined}
      bar={<div className="flex flex-col gap-2">{message ? <p role="alert" className="m-0 text-center text-base">{message}</p> : null}{bar}</div>}
    >
      <h1 ref={titleRef} tabIndex={-1} className="mt-[26px] mb-[22px] text-center font-script text-[52px] leading-none font-normal text-terracotta outline-none">
        {title}
      </h1>

      {step === "who" ? (
        <div className="flex flex-col gap-6">
          {guests.map((guest, index) => (
            <div key={index} className="orn-frame flex flex-col gap-4 border border-[color-mix(in_srgb,var(--burgundy)_12%,transparent)] bg-paper px-5 pt-5 pb-6 shadow-card">
              <p className="m-0 font-script text-[30px] leading-none text-terracotta">{guest.trim() ? firstName(guest, index) : index === 0 ? "You" : `Guest ${index + 1}`}</p>
              <div className="flex items-end gap-3">
                <label className="flex flex-1 flex-col gap-1">
                  <span className="field-label">{index === 0 ? "Your name" : `Guest ${index + 1}`}</span>
                  <input
                    className="field-line"
                    type="text"
                    autoComplete={index === 0 ? "name" : "off"}
                    required
                    aria-invalid={tried && !nameOk(index)}
                    value={guest}
                    onChange={(event) => setGuests((current) => current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
                  />
                  {tried && !nameOk(index) ? (
                    <span role="alert" className="text-[15px] text-terracotta italic">
                      {index === 0 ? "Please add your name" : "Please add a name, or remove this guest"}
                    </span>
                  ) : null}
                </label>
                {index > 0 ? (
                  <button type="button" aria-label={`Remove guest ${index + 1}`} onClick={() => removeGuest(index)} className="btn size-11 shrink-0 border-0 bg-transparent text-burgundy">
                    <Cross />
                  </button>
                ) : null}
              </div>
            </div>
          ))}
          {guests.length < 6 ? (
            <button
              type="button"
              onClick={() => {
                setGuests((current) => [...current, ""]);
                setMeal((current) => [...current, ""]);
                setDiet((current) => [...current, ""]);
              }}
              className="btn h-[52px] gap-2 border border-dashed border-[color-mix(in_srgb,var(--burgundy)_45%,transparent)] bg-transparent text-sm tracking-[0.2em] text-burgundy uppercase"
            >
              <Plus />
              Add a guest
            </button>
          ) : null}
        </div>
      ) : null}

      {step === "events" ? (
        <div className="flex flex-col">
          {EVENTS.map((item, eventIndex) => (
            <div
              key={item.slug}
              className={`grid grid-cols-[84px_minmax(0,1fr)] items-start gap-4 py-[18px] ${eventIndex === 0 ? "border-t border-burgundy" : "border-t border-[color-mix(in_srgb,var(--burgundy)_22%,transparent)]"}`}
            >
              <span className="relative h-[108px] w-[84px] overflow-hidden rounded-[50%] border border-gold bg-paper p-[3px] shadow-[0_6px_16px_rgba(70,40,30,0.16)]">
                <span className="relative block h-full w-full overflow-hidden rounded-[50%]">
                  <Image src={item.painting} alt="" fill sizes="96px" className="on-paper object-cover" />
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-base font-medium tracking-[0.18em] text-olive uppercase">{item.title}</span>
                <span className="text-[17px]">{item.whenLong}</span>
                <div role="group" aria-label={`Who's going to ${item.title.toLowerCase()}`} className="mt-2 flex flex-wrap gap-2">
                  {guests.map((guest, guestIndex) => {
                    const pressed = on(eventIndex, guestIndex);
                    return (
                      <button
                        key={guestIndex}
                        type="button"
                        aria-pressed={pressed}
                        onClick={() => toggle(eventIndex, guestIndex)}
                        className={[
                          "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border text-lg",
                          pressed
                            ? "border-burgundy bg-burgundy pr-[18px] pl-3.5 text-cream"
                            : "border-[color-mix(in_srgb,var(--burgundy)_45%,transparent)] bg-transparent px-[18px] text-[var(--burgundy-soft)]",
                        ].join(" ")}
                      >
                        {pressed ? <Check /> : null}
                        {firstName(guest, guestIndex)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {step === "meal" ? (
        <div className="flex flex-col gap-6">
          <p className="m-0 -mt-2 text-center text-lg leading-snug italic">
            Please choose a meal for the wedding dinner on Saturday. The rehearsal dinner is served family style.
          </p>
          {diners.map((index) => (
            <div key={index} className="orn-frame flex flex-col gap-4 border border-[color-mix(in_srgb,var(--burgundy)_12%,transparent)] bg-paper px-5 pt-5 pb-6 shadow-card">
              <p className="m-0 font-script text-[30px] leading-none text-terracotta">{firstName(guests[index], index)}</p>
              {atWedding(index) ? (
              <fieldset className="m-0 border-0 p-0">
                <legend className="field-label mb-2 p-0">Wedding dinner</legend>
                <div className="flex flex-wrap gap-2">
                  {MEALS.map((option) => (
                    <label
                      key={option}
                      className="inline-flex h-11 cursor-pointer items-center rounded-full border border-[color-mix(in_srgb,var(--burgundy)_45%,transparent)] px-4 text-[17px] text-[var(--burgundy-soft)] has-checked:border-burgundy has-checked:bg-burgundy has-checked:text-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-burgundy"
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        name={`meal-${index}`}
                        value={option}
                        checked={meal[index] === option}
                        onChange={() => setMeal((current) => guests.map((_, itemIndex) => (itemIndex === index ? option : current[itemIndex] ?? "")))}
                      />
                      {option}
                    </label>
                  ))}
                </div>
                {tried && !meal[index] ? (
                  <p role="alert" className="m-0 mt-2 text-[15px] text-terracotta italic">
                    Please choose a meal
                  </p>
                ) : null}
              </fieldset>
              ) : null}
              <label className="flex flex-col gap-1">
                <span className="field-label">
                  Dietary needs <span className="tracking-normal normal-case italic">(optional)</span>
                </span>
                <input className="field-line" type="text" value={diet[index] ?? ""} onChange={(event) => setDiet((current) => current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))} />
              </label>
            </div>
          ))}
        </div>
      ) : null}

      {step === "contact" ? (
        <form id="rsvp-contact" onSubmit={(event) => send(event, "yes")} className="flex flex-col gap-6">
          <Honeypot />
          <label className="flex flex-col gap-1">
            <span className="field-label">Email</span>
            <input className="field-line" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            <span className="text-[15px] italic opacity-80">Your confirmation and travel link will be sent here.</span>
          </label>
          <label className="flex flex-col gap-1">
            <span className="field-label">
              WhatsApp <span className="tracking-normal normal-case italic">(optional)</span>
            </span>
            <input className="field-line" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <div className="orn-frame mt-2 flex flex-col gap-5 border border-[color-mix(in_srgb,var(--burgundy)_12%,transparent)] bg-paper p-6 shadow-card">
            {summary.map((item, index) => (
              <div key={index} className={`flex flex-col ${index > 0 ? "border-t border-[var(--hairline)] pt-4" : ""}`}>
                <p className="m-0 font-script text-[30px] leading-none text-terracotta">{item.name}</p>
                <SummaryLine label="Events" value={eventsFor(index)} onEdit={() => go("events")} />
                {atAny(index) ? <SummaryLine label={atWedding(index) ? "Wedding dinner" : "Dietary needs"} value={food(index)} onEdit={() => go("meal")} /> : null}
              </div>
            ))}
          </div>
        </form>
      ) : null}

      {step === "decline" ? (
        <form id="rsvp-decline" onSubmit={(event) => send(event, "no")} className="flex flex-col gap-6">
          <Honeypot />
          <label className="flex flex-col gap-1">
            <span className="field-label">Your name</span>
            <input className="field-line" type="text" autoComplete="name" required value={dname} onChange={(event) => setDname(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="field-label">
              A note to Nicole and Scott <span className="tracking-normal normal-case italic">(optional)</span>
            </span>
            <textarea className="field-line" rows={4} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="field-label">Email</span>
            <input className="field-line" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
        </form>
      ) : null}
    </RsvpShell>
  );
}

function SummaryLine({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[var(--hairline)] py-2 last:border-b-0">
      <span className="field-label shrink-0">{label}</span>
      <span className="flex-1 text-right text-[17px]">{value}</span>
      <button type="button" onClick={onEdit} aria-label={`Edit ${label.toLowerCase()}`} className="h-9 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-base text-burgundy underline underline-offset-4">
        Edit
      </button>
    </div>
  );
}

function SummaryBlock({ label, onEdit, children }: { label: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between">
        <span className="field-label">{label}</span>
        <button type="button" onClick={onEdit} aria-label={`Edit ${label.toLowerCase()}`} className="h-9 cursor-pointer border-0 bg-transparent p-0 text-base text-burgundy underline underline-offset-4">
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}

function SummaryRow({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-1">
      <span className="text-[19px]">{name}</span>
      {value ? <span className="text-[17px]">{value}</span> : null}
    </div>
  );
}

function Choose({ replyByScript, onAccept, onDecline }: { replyByScript: string; onAccept: () => void; onDecline: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center pt-2 pb-10 text-center">
      <h1 className="m-0 text-[32px] font-medium tracking-[0.2em] uppercase">Kindly RSVP</h1>
      <p className="m-0 font-script text-[38px] text-sand">{replyByScript}</p>
      <p className="mt-3.5 mb-0 text-[13px] tracking-[0.24em] uppercase">
        {COUPLE.dates} · {COUPLE.place}
      </p>
      <div className="mt-10 flex w-full flex-col gap-3">
        <button type="button" onClick={onAccept} className="btn h-[58px] w-full border-0 bg-cream text-[15px] tracking-[0.22em] text-olive-dark uppercase hover:bg-sand">
          Joyfully accepts
        </button>
        <button type="button" onClick={onDecline} className="btn btn-outline h-[58px] w-full text-[15px] tracking-[0.22em] text-cream uppercase">
          Regretfully declines
        </button>
        <p className="mt-2.5 mb-0 text-base text-cream/85 italic">Already replied? Your link is in your email.</p>
      </div>
    </div>
  );
}

function Done({ titleRef, declined, title, summary, token }: { titleRef: React.RefObject<HTMLHeadingElement | null>; declined: boolean; title: string; summary: { name: string; count: string }[]; token: string }) {
  return (
    <div className="flex flex-col items-center gap-3 pt-6 pb-4 text-center">
      <h1 ref={titleRef} tabIndex={-1} aria-label={title} className="mt-2 mb-0 font-script text-[46px] leading-[1.15] font-normal text-balance outline-none">
        <span className="write-in" style={{ animationDelay: "0.6s" }} aria-hidden="true">
          {title}
        </span>
      </h1>
      {declined ? (
        <p className="m-0 text-xl">We&apos;ll miss you.</p>
      ) : (
        <div className="mt-2 flex w-full flex-col gap-[18px]">
          <div className="w-full border-t border-burgundy text-left">
            {summary.map((item) => (
              <div key={item.name} className="flex justify-between gap-3 border-b border-[var(--hairline)] py-3">
                <span className="text-[19px]">{item.name}</span>
                <span className="text-[17px]">{item.count}</span>
              </div>
            ))}
          </div>
          <p className="m-0 text-lg leading-normal text-balance">
            We&apos;ll email you a link to add your flights and hotel, so we can arrange your transfers.{token ? " You can also add them now." : ""}
          </p>
          {token ? (
            <>
              <Link href={`/flights/${token}`} className="btn btn-solid bg-burgundy px-5 py-4 text-cream hover:text-cream">
                <span className="text-[15px] tracking-[0.22em] uppercase">Add flights and hotel</span>
              </Link>
              <Link href={`/rsvp/edit/${token}`} className={`${capsLink} justify-center`}>
                Change your reply
              </Link>
            </>
          ) : null}
        </div>
      )}
      <Link href="/weekend" className={capsLink}>
        Back to the weekend
      </Link>
    </div>
  );
}

function StepButton({ label, disabled, onClick, type = "button", form }: { label: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit"; form?: string }) {
  return (
    <button type={type} form={form} onClick={onClick} disabled={disabled} className={stepButton}>
      {label}
    </button>
  );
}

function Honeypot() {
  return <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" />;
}

function Cross() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  );
}

function Plus() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 4.5" />
    </svg>
  );
}
