"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import Header, { type MapView } from "@/components/Header";
import { LAND_PATH, WATER_LINES } from "@/data/mapGeo";
import { JOURNEY_PATHS, journeyPoint } from "@/data/mapGeoElegant";
import { CAM_INTRO, CAM_OVERVIEW, COUPLE, DEPARTURE, EVENTS, MAP_LABELS, SAVE_THE_DATE, type WeddingEvent } from "@/data/weddingData";
import { type Cam, DESKTOP_PANEL, anchor, desktopOverviewWidth, ease, flyFrame, frame, headerHeight } from "./camera";
import "./map.css";

const WATER_OPACITY = [0.2, 0.12, 0.07];
const DAYS = ["Friday", "Saturday", "Sunday"] as const;
/** Label `max` values are visible widths on a 390px screen; compare per screen pixel so desktop keeps them. */
const LABEL_BASE_W = 390;
const LEG_MS = 2600;
const JUMP_MS = 1900;
const INTRO_MS = 2400;
const DWELL_MS = 3600;

type Boat = { x: number; y: number; dir: 1 | -1; op: number } | null;
type Leg = { seg: number; fwd: boolean } | null;

const MapArt = memo(function MapArt() {
  return (
    <>
      <rect x={-3000} y={-3000} width={7000} height={7000} fill="var(--map-sea)" />
      <rect x={-300} y={-3000} width={4000} height={2520} fill="var(--linen)" />
      <rect x={1400} y={-3000} width={2600} height={7000} fill="var(--linen)" />
      {[2, 1, 0].map((index) => (
        <path
          key={index}
          d={WATER_LINES[index]}
          fill="none"
          stroke="var(--burgundy)"
          strokeOpacity={WATER_OPACITY[index]}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path d={LAND_PATH} fill="var(--linen)" stroke="var(--burgundy)" strokeWidth={1.3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {JOURNEY_PATHS.map((d) => (
        <path key={`seg${d}`} className="seg" data-seg="" d={d} />
      ))}
      {JOURNEY_PATHS.map((d) => (
        <path key={`draw${d}`} className="draw" data-draw="" d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1} />
      ))}
    </>
  );
});

/** `embedded`: the home page version, with no page header, list view or URL updates. */
export default function WeekendMap({ initialStop, embedded = false }: { initialStop: number | null; embedded?: boolean }) {
  const top = (W: number) => (embedded ? 0 : headerHeight(W));
  /** Right edge of the desktop panel; on the home page it is a floating card aligned to the 1200px column. */
  const panel = (W: number) => (embedded ? Math.max(24, (W - 1200) / 2) + DESKTOP_PANEL + 24 : DESKTOP_PANEL);
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const boatRef = useRef<HTMLDivElement>(null);
  const medRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ W: 390, H: 844 });
  const camRef = useRef<Cam>(introCamera(390, 844, headerHeight(390)));
  const selRef = useRef<number | null>(null);
  const legRef = useRef<Leg>(null);
  const boatStateRef = useRef<Boat>(null);
  const progRef = useRef([0, 0]);
  const playingRef = useRef(false);
  const flyingRef = useRef(false);
  const flownRef = useRef(false);
  const rafRef = useRef(0);
  const autoRef = useRef(0);
  const bootRef = useRef(0);
  const pointerRef = useRef<number | null>(null);
  const goToRef = useRef<(index: number | null, dur?: number) => void>(() => {});

  const [sel, setSel] = useState<number | null>(null);
  const [mode, setMode] = useState<MapView>("map");

  const apply = () => {
    const { W, H } = sizeRef.current;
    const cam = camRef.current;
    if (!W || !H || !svgRef.current) return;
    const view = frame(cam, W, H);
    const sx = (x: number) => (x - view.x0) / view.k;
    const sy = (y: number) => (y - view.y0) / view.k;
    const header = top(W);
    svgRef.current.setAttribute("viewBox", `${view.x0} ${view.y0} ${view.w} ${view.h}`);
    svgRef.current.querySelectorAll<SVGPathElement>("[data-seg]").forEach((path) => {
      path.setAttribute("stroke-width", (1.6 * view.k).toFixed(3));
      path.setAttribute("stroke-dasharray", `${(0.1 * view.k).toFixed(2)} ${(7 * view.k).toFixed(2)}`);
    });
    svgRef.current.querySelectorAll<SVGPathElement>("[data-draw]").forEach((path, index) => {
      path.setAttribute("stroke-width", (2.4 * view.k).toFixed(3));
      path.setAttribute("stroke-dashoffset", (1 - progRef.current[index]).toFixed(4));
    });
    EVENTS.forEach((event, index) => {
      const el = pinRefs.current[index];
      if (el) el.style.transform = `translate3d(${sx(event.x)}px, ${sy(event.y)}px, 0) translate(-50%, -50%)`;
    });
    MAP_LABELS.forEach((label, index) => {
      const el = labelRefs.current[index];
      if (!el) return;
      const x = sx(label.x);
      const y = sy(label.y);
      const visible = view.k <= label.max / LABEL_BASE_W && x > -60 && x < W + 60 && y > header && y < H;
      el.style.visibility = visible ? "visible" : "hidden";
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    });
    const boat = boatStateRef.current;
    if (boatRef.current) {
      boatRef.current.style.opacity = boat ? String(boat.op) : "0";
      if (boat) boatRef.current.style.transform = `translate3d(${sx(boat.x)}px, ${sy(boat.y)}px, 0) translate(-50%, -78%) scaleX(${boat.dir})`;
    }
    const current = selRef.current;
    if (medRef.current && current != null) {
      const left = W >= 900 ? panel(W) : 0;
      const x = Math.max(left + 80, Math.min(W - 80, sx(EVENTS[current].x)));
      medRef.current.style.transform = `translate3d(${x}px, ${sy(EVENTS[current].y) - 18}px, 0)`;
    }
  };

  /** Boat and route for the current flight at time t (0..1) with eased progress e. */
  const moveBoat = (t: number, e: number) => {
    const current = selRef.current;
    const leg = legRef.current;
    if (leg) {
      const u = leg.fwd ? e : 1 - e;
      const p = journeyPoint(leg.seg, u);
      progRef.current[leg.seg] = u;
      boatStateRef.current = { x: p.x, y: p.y, dir: p.dx >= 0 === leg.fwd ? 1 : -1, op: 1 };
    } else if (current != null) {
      const event = EVENTS[current];
      boatStateRef.current = { x: event.x + 10, y: event.y + 14, dir: boatStateRef.current?.dir ?? 1, op: t > 0.6 ? 1 : 0 };
      progRef.current = [current >= 1 ? 1 : 0, current >= 2 ? 1 : 0];
    } else {
      boatStateRef.current = null;
      progRef.current = [0, 0];
    }
  };

  const stopAuto = () => {
    window.clearTimeout(autoRef.current);
    playingRef.current = false;
  };

  const queueNext = () => {
    window.clearTimeout(autoRef.current);
    autoRef.current = window.setTimeout(() => {
      const next = (selRef.current ?? -1) + 1;
      if (next >= EVENTS.length) {
        playingRef.current = false;
        return;
      }
      goToRef.current(next);
    }, DWELL_MS);
  };

  const fly = (to: Cam, dur: number) => {
    window.cancelAnimationFrame(rafRef.current);
    const from = { ...camRef.current };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || dur <= 0) {
      const stage = rootRef.current?.querySelector(".stage");
      stage?.classList.add("is-fading");
      legRef.current = null;
      camRef.current = to;
      moveBoat(1, 1);
      flyingRef.current = false;
      apply();
      window.setTimeout(() => stage?.classList.remove("is-fading"), 220);
      if (playingRef.current) queueNext();
      return;
    }
    flyingRef.current = true;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      camRef.current = flyFrame(from, to, t);
      moveBoat(t, ease(t));
      apply();
      if (t < 1) rafRef.current = requestAnimationFrame(step);
      else {
        flyingRef.current = false;
        if (playingRef.current) queueNext();
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const goTo = (index: number | null, dur?: number) => {
    const from = selRef.current;
    legRef.current = from != null && index != null && Math.abs(from - index) === 1 ? { seg: Math.min(from, index), fwd: index > from } : null;
    flownRef.current = true;
    selRef.current = index;
    setSel(index);
    setMode("map");
    if (!embedded) {
      const url = new URL(window.location.href);
      if (index == null) url.searchParams.delete("stop");
      else url.searchParams.set("stop", String(index + 1));
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
    const { W, H } = sizeRef.current;
    fly(cameraFor(index, W, H, top(W), panel(W)), dur ?? (legRef.current ? LEG_MS : JUMP_MS));
  };
  goToRef.current = goTo;

  const manual = (index: number | null) => {
    stopAuto();
    goTo(index);
  };

  const step = (direction: 1 | -1) => {
    const current = selRef.current;
    if (direction > 0) manual(current == null ? 0 : Math.min(EVENTS.length - 1, current + 1));
    else manual(current == null || current <= 0 ? null : current - 1);
  };

  useLayoutEffect(() => {
    apply();
  });

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const read = () => {
      sizeRef.current = { W: el.clientWidth, H: el.clientHeight };
    };
    read();
    camRef.current = introCamera(sizeRef.current.W, sizeRef.current.H, top(sizeRef.current.W), panel(sizeRef.current.W));
    apply();
    bootRef.current = window.setTimeout(() => goToRef.current(initialStop, INTRO_MS), 300);
    const ro = new ResizeObserver(() => {
      read();
      if (flyingRef.current) return;
      const { W, H } = sizeRef.current;
      camRef.current = flownRef.current ? cameraFor(selRef.current, W, H, top(W), panel(W)) : introCamera(W, H, top(W), panel(W));
      apply();
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(bootRef.current);
      window.clearTimeout(autoRef.current);
      window.cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
    // The intro runs once for this deep link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStop]);

  const onKey = (event: React.KeyboardEvent) => {
    const tag = (event.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.key === "Escape") {
      event.preventDefault();
      manual(null);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  };

  const event = sel == null ? null : EVENTS[sel];

  return (
    <div className={`weekend ${embedded ? "is-embedded" : ""}`} ref={rootRef} tabIndex={0} onKeyDown={onKey}>
      {embedded ? null : <h1 className="sr-only">The weekend</h1>}
      <div className="stage">
        <svg ref={svgRef} className="map-svg" role="img" aria-label="Illustrated map of the coast from Herceg Novi to Budva">
          <MapArt />
        </svg>
        <div className="linen map-grain" aria-hidden="true" />
        {MAP_LABELS.map((label, index) => (
          <span key={label.t} ref={(node) => { labelRefs.current[index] = node; }} className={`lbl ${label.kind}`} aria-hidden="true">
            {label.t}
          </span>
        ))}
        {event ? (
          <div ref={medRef} className="med-pos" aria-hidden="true">
            <div key={sel} className="med">
              <div className="med-oval">
                <div className="med-inner">
                  <Image src={event.image} alt="" fill sizes="122px" className="object-cover" />
                </div>
              </div>
              <span className="med-line" />
            </div>
          </div>
        ) : null}
        <div ref={boatRef} className="boatm" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SAVE_THE_DATE.boat} alt="" width={309} height={93} />
        </div>
        {EVENTS.map((item, index) => (
          <button
            key={item.slug}
            ref={(node) => { pinRefs.current[index] = node; }}
            type="button"
            className={["pin", index === sel ? "on" : sel != null ? "dim" : ""].join(" ")}
            aria-label={`${item.day}, ${item.title}`}
            aria-pressed={index === sel}
            onClick={() => manual(index)}
          >
            <span className="dot">{item.numeral}</span>
          </button>
        ))}
        <a className={`osm ${event ? "is-stop" : ""}`} href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
      </div>

      {embedded ? null : (
        <>
          <Header tone="weekend" />
          <div role="group" aria-label="View" className="viewswitch">
            {(["map", "list"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={mode === item}
                onClick={() => {
                  if (item === "list") stopAuto();
                  setMode(item);
                }}
              >
                {item === "map" ? "Map" : "List"}
              </button>
            ))}
          </div>
        </>
      )}

      {mode === "list" && !embedded ? (
        <List onOpen={(index) => manual(index)} />
      ) : (
        <section
          className={`sheet ${event ? "is-stop" : ""}`}
          aria-label={embedded ? "Map stops" : "The weekend"}
          onPointerDown={(pointer) => {
            pointerRef.current = pointer.clientX;
          }}
          onPointerUp={(pointer) => {
            if (pointerRef.current == null) return;
            const dx = pointer.clientX - pointerRef.current;
            pointerRef.current = null;
            if (Math.abs(dx) >= 50) step(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            pointerRef.current = null;
          }}
        >
          <span className="grabber" aria-hidden="true" />
          <div role="tablist" aria-label="Days" className="tabs">
            {EVENTS.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={index === sel}
                className={`tab ${index === sel ? "on" : ""}`}
                onClick={() => manual(index === sel ? null : index)}
              >
                <span className="font-script text-[26px] leading-[1.1]">{item.day}</span>
                <span className="text-[10.5px] tracking-[0.2em] text-sea">{item.placeCaps}</span>
              </button>
            ))}
          </div>
          {event ? (
            <StopBody event={event} index={sel ?? 0} onStep={step} />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-0.5 pt-2.5 text-center @min-[900px]:flex-none @min-[900px]:pt-[18px]">
              {embedded ? null : <p className="m-0 text-xl font-medium tracking-[0.22em] text-olive uppercase">The weekend</p>}
              <p className="m-0 mb-3.5 text-lg text-sea">{COUPLE.dates}</p>
              <button
                type="button"
                className="btn btn-solid h-[54px] w-full border-0 bg-burgundy text-sm tracking-[0.24em] text-paper uppercase"
                onClick={() => {
                  stopAuto();
                  playingRef.current = true;
                  goTo(0, 2200);
                }}
              >
                Begin the journey
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function StopBody({ event, index, onStep }: { event: WeddingEvent; index: number; onStep: (direction: 1 | -1) => void }) {
  const time = event.whenShort.split(" · ")[1] ?? event.whenShort;
  const last = index === EVENTS.length - 1;
  return (
    <div className="grid flex-1 grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-1 pt-3.5 @min-[900px]:flex-none @min-[900px]:pt-6">
      <ArrowButton direction={-1} label={index === 0 ? "Back to the overview" : `Previous: ${EVENTS[index - 1].day}`} onClick={() => onStep(-1)} />
      <div className="flex min-w-0 flex-col items-center gap-[3px] text-center">
        <h2 className="m-0 text-[21px] font-medium tracking-[0.2em] text-olive uppercase">{event.title}</h2>
        <p className="m-0 text-lg">{`${time} · ${event.venue}`}</p>
        <p className="m-0 mt-1.5 line-clamp-2 text-[17px] leading-snug">{event.description}</p>
        <Link
          href={`/weekend/${event.slug}`}
          aria-label={`Read more about the ${event.title.toLowerCase().replace(/^the /, "")}`}
          className="mt-0.5 flex min-h-11 items-center gap-2 font-script text-[26px] text-terracotta no-underline hover:text-terracotta"
        >
          Read more
          <span aria-hidden="true" className="font-serif text-base">
            →
          </span>
        </Link>
      </div>
      <ArrowButton direction={1} label={last ? "Last day" : `Next: ${EVENTS[index + 1].day}`} disabled={last} onClick={() => onStep(1)} />
    </div>
  );
}

function ArrowButton({ direction, label, disabled, onClick }: { direction: 1 | -1; label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline)] bg-transparent text-burgundy transition-colors hover:border-burgundy disabled:cursor-default disabled:opacity-30 disabled:hover:border-[var(--hairline)] motion-reduce:transition-none"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" style={direction < 0 ? { transform: "scaleX(-1)" } : undefined}>
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </button>
  );
}

function List({ onOpen }: { onOpen: (index: number) => void }) {
  const groups = DAYS.map((day) => {
    const items = EVENTS.map((event, index) => ({ event, index })).filter(({ event }) => event.day === day);
    return { day, date: items[0]?.event.date ?? "", items };
  }).filter((group) => group.items.length > 0);

  return (
    <section className="list linen" aria-label="All events">
      {groups.map((group) => (
        <div key={group.day}>
          <h2 className="m-0 flex items-baseline justify-between pt-[22px] pb-1 font-normal">
            <span className="font-script text-[32px] leading-[1.1] text-terracotta">{group.day}</span>
            <span className="text-xs tracking-[0.22em] text-sea uppercase">{group.date}</span>
          </h2>
          {group.items.map(({ event, index }) => (
            <button key={event.slug} type="button" className="list-row" onClick={() => onOpen(index)}>
              <span className="list-oval">
                <Image src={event.image} alt="" fill sizes="60px" className="object-cover" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-script text-[22px] leading-[1.1] text-terracotta">{event.whenLong.split(" · ")[1]}</span>
                <span className="text-[21px] leading-[1.2]">{event.title}</span>
                <span className="text-base">{`${event.venue}, ${event.place} · ${event.dress}`}</span>
              </span>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M7 3l6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>
      ))}
      <p className="m-0 mt-[22px] border-t border-[var(--rule)] pt-4 text-base">{DEPARTURE}</p>
    </section>
  );
}

function cameraFor(index: number | null, W: number, H: number, header: number, panel = DESKTOP_PANEL): Cam {
  const place = anchor(W, H, index, header, panel);
  if (index == null) {
    const w = place.desktop ? desktopOverviewWidth(W, H, header, panel) : CAM_OVERVIEW.w;
    return { cx: CAM_OVERVIEW.cx, cy: CAM_OVERVIEW.cy, w, ys: place.ys, xs: place.xs };
  }
  const cam = EVENTS[index].cam;
  return { cx: cam.cx, cy: cam.cy, w: place.desktop ? cam.w * 1.6 : cam.w, ys: place.ys, xs: place.xs };
}

function introCamera(W: number, H: number, header: number, panel = DESKTOP_PANEL): Cam {
  const place = anchor(W, H, null, header, panel);
  const w = place.desktop ? desktopOverviewWidth(W, H, header, panel) * (CAM_INTRO.w / CAM_OVERVIEW.w) : CAM_INTRO.w;
  return { cx: CAM_INTRO.cx, cy: CAM_INTRO.cy, w, ys: place.ys, xs: place.xs };
}
