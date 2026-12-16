"use client";

import Link from "next/link";
import { useState } from "react";
import RsvpShell from "@/components/RsvpShell";
import { AIRPORTS, CONTACT, FLIGHT_DATES, STAY_DATES } from "@/data/weddingData";

type Group = {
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
};

const capsLink = "inline-flex min-h-11 items-center text-[13px] tracking-[0.2em] text-sea uppercase no-underline hover:text-olive-dark";

function blank(names: string[], includeAll: boolean): Group {
  return {
    guests: includeAll ? names : [],
    arrival_airport: "",
    arrival_date: "",
    arrival_time: "",
    arrival_flight: "",
    departure_airport: "",
    departure_date: "",
    departure_time: "",
    departure_flight: "",
    hotel: "",
    check_in: "",
    check_out: "",
  };
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

function joinNames(names: string[]) {
  const firsts = names.map(firstName);
  if (firsts.length <= 1) return firsts[0] ?? "";
  if (firsts.length === 2) return `${firsts[0]} and ${firsts[1]}`;
  return `${firsts.slice(0, -1).join(", ")} and ${firsts.at(-1)}`;
}

export default function FlightsForm({
  token, names, closed, pickup: initialPickup, groups: initialGroups,
}: {
  token: string;
  names: string[];
  closed: boolean;
  pickup: "yes" | "no";
  groups: Group[];
}) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // a first visit starts with no answer, so the pickup question is a real choice
  const [pickup, setPickup] = useState<"yes" | "no" | "">(initialGroups.length ? initialPickup : "");
  const [groups, setGroups] = useState<Group[]>(initialGroups.length ? initialGroups : [blank(names, true)]);

  const assign = (groupIndex: number, name: string) => {
    if (closed) return;
    setGroups((current) => current.map((group, index) => ({
      ...group,
      guests: index === groupIndex ? [...new Set([...group.guests, name])] : group.guests.filter((guest) => guest !== name),
    })));
  };

  const removeGroup = (groupIndex: number) => {
    if (closed || groupIndex === 0) return;
    setGroups((current) => {
      const freed = current[groupIndex].guests;
      return current
        .filter((_, index) => index !== groupIndex)
        .map((group, index) => (index === 0 ? { ...group, guests: [...new Set([...group.guests, ...freed])] } : group));
    });
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (closed) return;
    if (!pickup) {
      setMessage("Please choose whether you'd like an airport pickup.");
      document.getElementById("pickup")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true);
    setMessage("");
    const company = String(new FormData(event.currentTarget).get("hp") ?? "");
    const response = await fetch(`/api/flights/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pickup, groups, hp: company }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setMessage(data.error ?? "Please try again.");
      return;
    }
    setSaved(true);
  };

  if (saved) {
    return (
      <RsvpShell>
        <div className="flex flex-col items-center gap-3 pt-10 text-center">
          <h1 className="m-0 font-script text-[52px] leading-none font-normal">
            <span className="write-in" style={{ animationDelay: "0.6s" }}>
              Saved
            </span>
          </h1>
          <Link href="/weekend" className={capsLink}>
            Back to the weekend
          </Link>
        </div>
      </RsvpShell>
    );
  }

  return (
    <RsvpShell
      bar={closed ? undefined : (
        <div className="flex flex-col gap-2">
          {message ? <p role="alert" className="m-0 text-center text-base">{message}</p> : null}
          <button type="submit" form="flights-form" disabled={busy} className="btn btn-solid h-[58px] w-full border-0 bg-burgundy text-[15px] tracking-[0.22em] text-cream uppercase">
            Save travel
          </button>
        </div>
      )}
    >
      <form id="flights-form" onSubmit={save} className="flex flex-col gap-8">
        <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" />
        <div className="mt-[26px] text-center">
          <h1 className="m-0 font-script text-[52px] leading-none font-normal text-terracotta">Your travel</h1>
          <p className="mt-2 mb-0 text-lg">{joinNames(names)}</p>
          {closed ? null : (
            <p className="mx-auto mt-3 mb-0 max-w-[340px] text-base leading-snug italic">
              Add what you know now and leave the rest blank. This link stays open, so you can come back to finish.
            </p>
          )}
        </div>
        <fieldset id="pickup" className="orn-frame m-0 flex flex-col items-center gap-3 border border-[color-mix(in_srgb,var(--burgundy)_12%,transparent)] bg-paper px-5 pt-6 pb-6 text-center shadow-card">
          <legend className="sr-only">Airport pickup</legend>
          <p className="m-0 font-script text-[34px] leading-none text-terracotta" aria-hidden="true">Airport pickup</p>
          <p className="m-0 text-lg leading-snug">Would you like {CONTACT.planner} to arrange your pickup from the airport?</p>
          <div className="mt-1 flex w-full flex-col gap-2 min-[420px]:flex-row">
            <Toggle pressed={pickup === "yes"} onClick={() => { if (!closed) setPickup("yes"); }}>Yes, please arrange it</Toggle>
            <Toggle pressed={pickup === "no"} onClick={() => { if (!closed) setPickup("no"); }}>No, we&apos;ll make our own way</Toggle>
          </div>
          <p className="m-0 text-base leading-snug italic opacity-80">Please choose now. The planners will email you the pickup details separately, closer to the date.</p>
        </fieldset>
        {groups.map((group, index) => (
          <fieldset key={index} className="flex flex-col gap-6 border-0 border-t border-burgundy p-0 pt-5">
            {groups.length > 1 ? (
              <legend className="float-left mb-1 flex w-full items-baseline justify-between gap-3">
                <span className="font-script text-[34px] leading-none text-terracotta">Group {index + 1}</span>
                {index > 0 && !closed ? (
                  <button type="button" onClick={() => removeGroup(index)} className="cursor-pointer border-0 bg-transparent p-0 text-[13px] tracking-[0.18em] text-burgundy uppercase underline underline-offset-4">
                    Remove group
                  </button>
                ) : null}
              </legend>
            ) : null}
            {groups.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {names.map((name) => {
                  const on = group.guests.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={on}
                      onClick={() => assign(index, name)}
                      className={[
                        "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border text-lg",
                        on ? "border-burgundy bg-burgundy pr-[18px] pl-3.5 text-cream" : "border-[color-mix(in_srgb,var(--burgundy)_45%,transparent)] bg-transparent px-[18px] text-[var(--burgundy-soft)]",
                      ].join(" ")}
                    >
                      {on ? <Check /> : null}
                      {firstName(name)}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <Leg title="Arrival" airport={group.arrival_airport} date={group.arrival_date} time={group.arrival_time} flight={group.arrival_flight} locked={closed} onChange={(patch) => setGroups((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item))} prefix={`a${index}`} />
            <Leg title="Departure" airport={group.departure_airport} date={group.departure_date} time={group.departure_time} flight={group.departure_flight} locked={closed} onChange={(patch) => setGroups((current) => current.map((item, itemIndex) => itemIndex === index ? {
              ...item,
              departure_airport: patch.arrival_airport ?? item.departure_airport,
              departure_date: patch.arrival_date ?? item.departure_date,
              departure_time: patch.arrival_time ?? item.departure_time,
              departure_flight: patch.arrival_flight ?? item.departure_flight,
            } : item))} prefix={`d${index}`} />
            <Stay
              hotel={group.hotel}
              checkIn={group.check_in}
              checkOut={group.check_out}
              locked={closed}
              prefix={`s${index}`}
              onChange={(patch) => setGroups((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item))}
            />
          </fieldset>
        ))}
        {!closed && groups.length < 3 ? (
          <button type="button" onClick={() => setGroups((current) => [...current, blank(names, false)])} className="cursor-pointer self-start border-0 bg-transparent p-0 text-lg text-burgundy underline underline-offset-4">
            Travelling separately?
          </button>
        ) : null}
      </form>
    </RsvpShell>
  );
}

function Stay({
  hotel, checkIn, checkOut, locked, prefix, onChange,
}: {
  hotel: string;
  checkIn: string;
  checkOut: string;
  locked: boolean;
  prefix: string;
  onChange: (patch: Partial<Pick<Group, "hotel" | "check_in" | "check_out">>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="m-0 text-base font-medium tracking-[0.18em] text-olive uppercase">Where you&apos;re staying</h2>
      <label htmlFor={`${prefix}-hotel`} className="flex flex-col gap-1">
        <span className="field-label">Hotel or address</span>
        <input id={`${prefix}-hotel`} readOnly={locked} value={hotel} maxLength={120} autoComplete="off" onChange={(event) => onChange({ hotel: event.target.value })} className="field-line" />
      </label>
      <div className="grid grid-cols-2 gap-5">
        <label htmlFor={`${prefix}-in`} className="flex flex-col gap-1">
          <span className="field-label">Check-in</span>
          <select id={`${prefix}-in`} disabled={locked} value={checkIn} onChange={(event) => onChange({ check_in: event.target.value })} className="field-line">
            <option value="">Not sure yet</option>
            {STAY_DATES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label htmlFor={`${prefix}-out`} className="flex flex-col gap-1">
          <span className="field-label">Check-out</span>
          <select id={`${prefix}-out`} disabled={locked} value={checkOut} onChange={(event) => onChange({ check_out: event.target.value })} className="field-line">
            <option value="">Not sure yet</option>
            {STAY_DATES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
    </div>
  );
}

function Leg({
  title, airport, date, time, flight, locked, onChange, prefix,
}: {
  title: string;
  airport: string;
  date: string;
  time: string;
  flight: string;
  locked: boolean;
  prefix: string;
  onChange: (patch: Partial<Pick<Group, "arrival_airport" | "arrival_date" | "arrival_time" | "arrival_flight">>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="m-0 text-base font-medium tracking-[0.18em] text-olive uppercase">{title}</h2>
      <label htmlFor={`${prefix}-airport`} className="flex flex-col gap-1">
        <span className="field-label">Airport</span>
        <select id={`${prefix}-airport`} disabled={locked} value={airport} onChange={(event) => onChange({ arrival_airport: event.target.value })} className="field-line">
          <option value="">Not booked yet</option>
          {AIRPORTS.map((item) => <option key={item.code} value={item.code}>{item.name} ({item.code})</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-5">
        <label htmlFor={`${prefix}-date`} className="flex flex-col gap-1">
          <span className="field-label">Date</span>
          <select id={`${prefix}-date`} disabled={locked} value={date} onChange={(event) => onChange({ arrival_date: event.target.value })} className="field-line">
            <option value="">Not sure yet</option>
            {FLIGHT_DATES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label htmlFor={`${prefix}-time`} className="flex flex-col gap-1">
          <span className="field-label">Time</span>
          <input id={`${prefix}-time`} type="time" step={300} readOnly={locked} value={/^\d{2}:\d{2}$/.test(time) ? time : ""} onChange={(event) => onChange({ arrival_time: event.target.value })} className="field-line" />
        </label>
      </div>
      <label htmlFor={`${prefix}-flight`} className="flex flex-col gap-1">
        <span className="field-label">Flight</span>
        <input id={`${prefix}-flight`} readOnly={locked} value={flight} placeholder="e.g. JU 170" onChange={(event) => onChange({ arrival_flight: event.target.value })} className="field-line" />
      </label>
    </div>
  );
}

function Toggle({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={["btn min-h-11 min-w-[88px] flex-1 border px-4 py-2 text-[17px] leading-tight", pressed ? "border-burgundy bg-burgundy text-cream" : "border-[color-mix(in_srgb,var(--burgundy)_45%,transparent)] bg-transparent text-[var(--burgundy-soft)]"].join(" ")}
    >
      {children}
    </button>
  );
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 4.5" />
    </svg>
  );
}
