"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import Stamp from "@/components/Stamp";
import { BAY, BAY_LABELS, BAY_LEGS, BAY_PINS } from "@/data/bayRoute";
import { EVENTS as DEFAULT_EVENTS, type WeddingEvent } from "@/data/weddingData";
import "./bay.css";

/**
 * The weekend as one scroll: the painted bay, a boat sailing the route, and at each stop the
 * camera dives into the pin until the map dissolves into that venue's watercolour.
 * Everything moves from the scroll position; the tabs and pins only scroll the page for you.
 */

const TONE: Record<WeddingEvent["tone"], string> = {
  cypress: "var(--cypress)",
  burgundy: "var(--oxblood)",
  adriatic: "var(--adriatic)",
};
/** Venue scenes extended to fill the screen (scripts/extend_venues.py). */
const SCENE: Record<string, string> = { "rehearsal-dinner": "savina", wedding: "citadela", farewell: "tivat" };

type Cam = { x: number; y: number; w: number; tilt: number; ox: number; oy: number };
type Seg = { a: number; b: number; kind: "hold" | "intro" | "arrive" | "enter" | "inside" | "exit" | "leg" | "out"; i: number };

// Timeline, in scroll units (one unit is about 42% of a screen of scrolling).
const PLAN: [Seg["kind"], number, number][] = [
  ["hold", 0, 0.5], ["intro", 0, 1.1],
  ["arrive", 0, 0.35], ["enter", 0, 1.1], ["inside", 0, 1.5], ["exit", 0, 0.8],
  ["leg", 0, 1.8],
  ["arrive", 1, 0.35], ["enter", 1, 1.1], ["inside", 1, 1.5], ["exit", 1, 0.8],
  ["leg", 1, 1.8],
  ["arrive", 2, 0.35], ["enter", 2, 1.1], ["inside", 2, 1.5], ["exit", 2, 0.8],
  ["out", 0, 0.9],
];
const UNITS = PLAN.reduce((sum, s) => sum + s[2], 0);
const SEGS: Seg[] = (() => {
  let at = 0;
  return PLAN.map(([kind, i, len]) => {
    const seg = { a: at / UNITS, b: (at + len) / UNITS, kind, i };
    at += len;
    return seg;
  });
})();
const INSIDE = [0, 1, 2].map((i) => SEGS.find((s) => s.kind === "inside" && s.i === i)!);
/** Where each stop sits on the journey (0 to 1), for the rail and the next/previous buttons. */
const MIDS = INSIDE.map((s) => (s.a + s.b) / 2);

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Cam, b: Cam, t: number): Cam => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: Math.exp(lerp(Math.log(a.w), Math.log(b.w), t)),
  tilt: lerp(a.tilt, b.tilt, t),
  ox: lerp(a.ox, b.ox, t),
  oy: lerp(a.oy, b.oy, t),
});

/** Catmull-Rom through the key points, so the boat glides on a curve. */
function curve(points: [number, number][]) {
  const out: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (let k = 0; k < 10; k++) {
      const t = k / 10, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((d) =>
        0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3),
      ) as [number, number]);
    }
  }
  out.push(points[points.length - 1]);
  const s = [0];
  for (let i = 1; i < out.length; i++) s.push(s[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, s, L: s[s.length - 1], d: "M" + out.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") };
}
const LEGS = BAY_LEGS.map(curve);

function along(leg: (typeof LEGS)[number], u: number) {
  const d = u * leg.L;
  let i = 1;
  while (i < leg.s.length - 1 && leg.s[i] < d) i++;
  const t = (d - leg.s[i - 1]) / Math.max(1e-6, leg.s[i] - leg.s[i - 1]);
  const a = leg.pts[i - 1], b = leg.pts[i];
  return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), dx: b[0] - a[0] };
}

export default function BayJourney({ initialStop = null, events = DEFAULT_EVENTS }: { initialStop?: number | null; events?: WeddingEvent[] }) {
  const EVENTS = events;
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element>(s: string) => root.querySelector(s) as T;
    const qa = <T extends Element>(s: string) => Array.from(root.querySelectorAll(s)) as T[];
    const E = {
      stick: q<HTMLElement>(".bay-stick"),
      vp: q<HTMLElement>(".bay-vp"),
      tilt: q<HTMLElement>(".bay-tilt"),
      plane: q<HTMLElement>(".bay-plane"),
      reveal: qa<SVGPathElement>(".bay-reveal"),
      dotsOn: qa<SVGPathElement>(".bay-dots-on"),
      dots: qa<SVGPathElement>(".bay-dots"),
      pins: qa<HTMLElement>(".bay-pin"),
      labels: qa<HTMLElement>(".bay-label"),
      boat: q<HTMLElement>(".bay-boat"),
      scenes: qa<HTMLElement>(".bay-scene"),
      cards: qa<HTMLElement>(".bay-card"),
      tabs: q<HTMLElement>(".bay-tabs"),
      tab: qa<HTMLButtonElement>(".bay-tab"),
      hint: q<HTMLElement>(".bay-hint"),
      fill: q<HTMLElement>(".bay-rail-fill"),
      stops: qa<HTMLButtonElement>(".bay-rail-stop"),
      prev: q<HTMLButtonElement>(".bay-rail-prev"),
      next: q<HTMLButtonElement>(".bay-rail-next"),
    };
    const revealLen = E.reveal.map((p) => p.getTotalLength());
    E.reveal.forEach((p, i) => (p.style.strokeDasharray = `${revealLen[i]} ${revealLen[i]}`));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0, v = 0, target = 0, raf = 0, last = 0;
    let tween: { from: number; to: number; t0: number; dur: number } | null = null;
    let VW = 1, VH = 1, mobile = false;
    /** Phones lay the painting out at half size (see .is-mobile .bay-plane), so the plane scales twice as far. */
    const PK = () => (mobile ? 0.5 : 1);
    let dotScale = 0; // zoom the dots were last styled for
    const revealOff = E.reveal.map(() => -1);

    const span = () => Math.max(1, root.offsetHeight - E.stick.offsetHeight);
    // The sticky frame sits under the site header; its offset is the header height.
    const stickTop = () => parseFloat(getComputedStyle(E.stick).top) || 0;
    const top = () => root.getBoundingClientRect().top + window.scrollY - stickTop();
    const read = () => {
      const t = clamp((stickTop() - root.getBoundingClientRect().top) / span());
      if (tween && Math.abs(t - tween.to) > 0.004) tween = null;
      target = t;
    };

    // Camera framings. Map units are the painting's pixels.
    const overview = (): Cam => (mobile ? { x: 1420, y: 1500, w: 2300, tilt: 0, ox: 0, oy: 0.02 } : { x: 1560, y: 1540, w: 3300, tilt: 16, ox: 0, oy: 0 });
    const journey = (fx: number, fy: number): Cam => {
      const M = mobile ? { x: 1500, y: 1500, w: 1250, tilt: 0, ox: 0, oy: 0.02 } : { x: 1560, y: 1520, w: 2350, tilt: 22, ox: 0.1, oy: 0 };
      const k = mobile ? [0.9, 0.85] : [0.55, 0.5];
      return { ...M, x: M.x + k[0] * (fx - M.x), y: M.y + k[1] * (fy - M.y) };
    };
    // Where a venue's painting settles: right of the details on desktop, above them on mobile.
    const sceneAt = () => (mobile ? { x: 0.5, y: 0.33 } : { x: 0.64, y: 0.5 });
    const inside = (i: number): Cam => {
      const s = sceneAt();
      return { x: BAY_PINS[i][0], y: BAY_PINS[i][1], w: mobile ? 260 : 760, tilt: 0, ox: s.x - 0.5, oy: s.y - 0.5 };
    };

    const camAt = (t: number) => {
      const seg = SEGS.find((s) => t <= s.b) ?? SEGS[SEGS.length - 1];
      const e = ease(clamp((t - seg.a) / (seg.b - seg.a)));
      const out = { cam: overview(), dive: 0, stop: -1, boat: null as null | { x: number; y: number; dx: number }, legU: [0, 0] };
      const done = SEGS.indexOf(seg);
      out.legU = [0, 1].map((li) => {
        const legSeg = SEGS.find((s) => s.kind === "leg" && s.i === li)!;
        return SEGS.indexOf(legSeg) < done ? 1 : 0;
      });
      const pin = (i: number) => journey(BAY_PINS[i][0], BAY_PINS[i][1]);
      switch (seg.kind) {
        case "hold":
          break;
        case "intro":
          out.cam = mix(overview(), pin(0), e);
          break;
        case "arrive":
          out.cam = pin(seg.i);
          out.stop = seg.i;
          break;
        case "enter":
          out.cam = mix(pin(seg.i), inside(seg.i), e);
          out.dive = smooth(0.3, 1, e);
          out.stop = seg.i;
          break;
        case "inside":
          out.cam = inside(seg.i);
          out.dive = 1;
          out.stop = seg.i;
          break;
        case "exit":
          out.cam = mix(inside(seg.i), pin(seg.i), e);
          out.dive = 1 - smooth(0, 0.65, e);
          out.stop = seg.i;
          break;
        case "leg": {
          const b = along(LEGS[seg.i], e);
          out.legU[seg.i] = e;
          out.boat = b;
          out.cam = journey(b.x, b.y);
          break;
        }
        case "out":
          out.cam = mix(pin(2), overview(), e);
          out.legU = [1, 1];
          break;
      }
      return out;
    };

    const update = () => {
      const c = camAt(p);
      const cam = c.cam;
      const s = VW / cam.w;
      const cx = VW / 2 + cam.ox * VW, cy = VH / 2 + cam.oy * VH;
      E.vp.style.perspectiveOrigin = `${cx}px ${cy}px`;
      E.tilt.style.transformOrigin = `${cx}px ${cy}px`;
      E.tilt.style.transform = cam.tilt ? `rotateX(${cam.tilt.toFixed(2)}deg)` : "none";
      E.plane.style.transform = `translate3d(${(cx - cam.x * s).toFixed(2)}px,${(cy - cam.y * s).toFixed(2)}px,0) scale(${(s / PK()).toFixed(5)})`;
      // The map gives way to the venue as the camera dives in.
      E.vp.style.opacity = (1 - 0.96 * smooth(0.15, 0.9, c.dive)).toFixed(3);

      const P = 1150, th = (cam.tilt * Math.PI) / 180, cos = Math.cos(th), sin = Math.sin(th);
      const proj = (x: number, y: number) => {
        const X = cx + (x - cam.x) * s, Y = (y - cam.y) * s;
        const k = P / (P - Y * sin);
        return { x: cx + (X - cx) * k, y: cy + Y * cos * k };
      };

      E.reveal.forEach((path, i) => {
        if (mobile) {
          // phones: no SVG mask (Safari redraws the whole route for it); each leg appears once it is sailed
          const shown = c.legU[i] > 0.98 ? "1" : "0";
          if (E.dotsOn[i].style.opacity !== shown) E.dotsOn[i].style.opacity = shown;
          return;
        }
        // the route reveal only needs to move a few map pixels at a time
        const off = Math.round(revealLen[i] * (1 - c.legU[i]) / 4) * 4;
        if (off !== revealOff[i]) {
          revealOff[i] = off;
          path.style.strokeDashoffset = String(off);
        }
      });
      if (Math.abs(Math.log(s / dotScale)) > 0.12) {
        dotScale = s;
        E.dots.forEach((path) => {
          path.setAttribute("stroke-width", (3.4 / s).toFixed(2));
          path.setAttribute("stroke-dasharray", `0 ${(10 / s).toFixed(2)}`);
        });
      }

      const mapOn = p > 0.004 ? 1 - c.dive : 1;
      E.pins.forEach((el, i) => {
        const at = proj(BAY_PINS[i][0], BAY_PINS[i][1]);
        const on = i === c.stop;
        el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) scale(${on ? 1.12 : 0.94})`;
        el.style.opacity = (mapOn * (c.stop < 0 || on ? 1 : 0.6)).toFixed(3);
        el.style.visibility = mapOn < 0.05 ? "hidden" : "visible";
      });
      E.labels.forEach((el) => {
        const at = proj(+el.dataset.x!, +el.dataset.y!);
        const a = clamp((3400 - cam.w) / 600) * clamp((cam.w - 600) / 300);
        el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`;
        el.style.opacity = (a * mapOn).toFixed(3);
      });
      if (c.boat) {
        const at = proj(c.boat.x, c.boat.y);
        E.boat.style.opacity = "1";
        E.boat.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) scale(${c.boat.dx < 0 ? -1 : 1},1)`;
      } else E.boat.style.opacity = "0";

      // Each venue's painting blooms out of its pin and settles where the camera is heading.
      // Each venue spreads out of its pin like a wash of paint, while the camera keeps diving in.
      E.scenes.forEach((el, i) => {
        const d = i === c.stop ? c.dive : 0;
        el.style.visibility = d < 0.005 ? "hidden" : "visible";
        if (d < 0.005) return;
        const at = proj(BAY_PINS[i][0], BAY_PINS[i][1]);
        const far = Math.max(Math.hypot(at.x, at.y), Math.hypot(VW - at.x, at.y), Math.hypot(at.x, VH - at.y), Math.hypot(VW - at.x, VH - at.y));
        // the bloom mask is solid out to about 58% of its half-size, so this radius just covers the frame
        const R = Math.max(1, lerp(0, (far / 0.56) * 1.05, ease(d)));
        if (mobile) {
          // phones: a plain fade and settle; an animated mask is redrawn on every frame in Safari
          el.style.transformOrigin = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`;
          el.style.transform = `scale(${lerp(1.12, 1, ease(d)).toFixed(4)})`;
          el.style.opacity = smooth(0, 0.7, d).toFixed(3);
          return;
        }
        el.style.maskSize = el.style.webkitMaskSize = `${(2 * R).toFixed(0)}px ${(2 * R).toFixed(0)}px`;
        el.style.maskPosition = el.style.webkitMaskPosition = `${(at.x - R).toFixed(1)}px ${(at.y - R).toFixed(1)}px`;
        el.style.transformOrigin = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`;
        el.style.transform = `scale(${lerp(1.22, 1, ease(d)).toFixed(4)})`;
        el.style.opacity = smooth(0, 0.35, d).toFixed(3);
      });
      E.cards.forEach((el, i) => {
        const a = i === c.stop ? smooth(0.55, 1, c.dive) : 0;
        el.style.opacity = a.toFixed(3);
        el.style.transform = `translateY(${((1 - a) * 22).toFixed(1)}px)`;
        el.style.visibility = a < 0.02 ? "hidden" : "visible";
      });

      const tabsOn = p > 0.06 && p < 0.97;
      E.tabs.style.opacity = tabsOn ? "1" : "0";
      E.tabs.style.visibility = tabsOn ? "visible" : "hidden";
      let cur = 0;
      INSIDE.forEach((seg, i) => {
        if (p >= SEGS[SEGS.indexOf(seg) - 2].a - 0.02) cur = i;
      });
      E.tab.forEach((b, i) => b.setAttribute("aria-current", i === cur ? "step" : "false"));
      E.hint.style.opacity = (1 - clamp(p / 0.025)).toFixed(3);

      // The rail: always there, so it is clear the journey goes on.
      E.fill.style.transform = `scaleY(${p.toFixed(4)})`;
      E.stops.forEach((b, i) => {
        b.classList.toggle("is-passed", p >= MIDS[i] - 0.01);
        b.setAttribute("aria-current", i === c.stop ? "step" : "false");
      });
      E.prev.disabled = p < 0.01;
      E.next.classList.toggle("is-idle", p < 0.03);
    };

    const tick = (ts: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (ts - last) / 1000));
      last = ts;
      if (still) {
        p = target;
        v = 0;
      } else if (tween) {
        const k = tween.dur ? Math.min(1, (ts - tween.t0) / tween.dur) : 1;
        p = tween.from + (tween.to - tween.from) * (0.5 - 0.5 * Math.cos(Math.PI * k));
        v = 0;
        if (k >= 1) tween = null;
      } else {
        // a damped spring toward the scroll position; the speed limit keeps a nudge calm but lets a long scroll catch up
        const K = 16, C = 2 * Math.sqrt(K), VMAX = Math.max(0.1, Math.abs(target - p) * 2.2);
        v += (K * (target - p) - C * v) * dt;
        v = clamp(v, -VMAX, VMAX);
        p += v * dt;
        if (Math.abs(target - p) < 0.0001 && Math.abs(v) < 0.002) {
          p = target;
          v = 0;
        }
      }
      update();
      if (tween || p !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const measure = () => {
      VW = E.stick.clientWidth;
      VH = E.stick.clientHeight;
      mobile = VW < 900;
      root.classList.toggle("is-mobile", mobile);
    };

    const goTo = (i: number, instant = false) => {
      const to = (INSIDE[i].a + INSIDE[i].b) / 2;
      const d = Math.abs(to - p);
      tween = still || instant ? null : { from: p, to, t0: performance.now(), dur: Math.min(5200, Math.max(1600, 1000 + d * 9000)) };
      target = to;
      if (instant) p = to;
      window.scrollTo({ top: top() + to * span(), behavior: "instant" as ScrollBehavior });
      if (instant) update();
      else kick();
    };

    const onScroll = () => {
      read();
      kick();
    };
    const onResize = () => {
      measure();
      read();
      update();
    };
    /** Next or previous stop; past the last one, sail on out of the map. */
    const step = (dir: 1 | -1) => {
      const at = target;
      if (dir > 0) {
        const i = MIDS.findIndex((m) => m > at + 0.01);
        if (i >= 0) goTo(i);
        else window.scrollTo({ top: top() + span() + E.stick.offsetHeight * 0.6, behavior: "smooth" });
      } else {
        const i = MIDS.map((m, k) => (m < at - 0.01 ? k : -1)).filter((k) => k >= 0).pop();
        if (i != null) goTo(i);
        else window.scrollTo({ top: top(), behavior: "smooth" });
      }
    };

    const onClick = (ev: MouseEvent) => {
      const stepper = (ev.target as Element).closest<HTMLElement>("[data-step]");
      if (stepper) {
        ev.preventDefault();
        step(+stepper.dataset.step! as 1 | -1);
        return;
      }
      const el = (ev.target as Element).closest<HTMLElement>("[data-go]");
      if (!el) return;
      ev.preventDefault();
      goTo(+el.dataset.go!);
    };

    measure();
    if (initialStop != null) goTo(initialStop, true);
    read();
    p = target;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    root.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      root.removeEventListener("click", onClick);
    };
  }, [initialStop]);

  return (
    <section ref={rootRef} className="bay" style={{ "--units": UNITS } as React.CSSProperties} aria-label="The weekend, scroll to sail the bay">
      <div className="bay-stick">
        <div className="bay-vp" aria-hidden="true">
          <div className="bay-tilt">
            <div className="bay-plane" style={{ width: BAY.w, height: BAY.h }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- one large painted plane moved by a transform */}
              <picture>
                <source media="(max-width: 899px)" srcSet="/images/elegant/map/bay-1536a.webp" />
                <img className="bay-img" src={BAY.src} alt="" width={BAY.w} height={BAY.h} decoding="async" fetchPriority="high" />
              </picture>
              <svg width="100%" height="100%" viewBox={`0 0 ${BAY.w} ${BAY.h}`} className="bay-route">
                <defs>
                  {LEGS.map((leg, i) => (
                    <mask key={i} id={`bay-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={BAY.w} height={BAY.h}>
                      <path className="bay-reveal" d={leg.d} fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="round" />
                    </mask>
                  ))}
                </defs>
                {LEGS.map((leg, i) => (
                  <path key={`f${i}`} className="bay-dots" d={leg.d} fill="none" stroke="var(--terracotta)" strokeLinecap="round" opacity="0.28" />
                ))}
                {LEGS.map((leg, i) => (
                  <path key={`r${i}`} className="bay-dots bay-dots-on" d={leg.d} mask={`url(#bay-m${i})`} fill="none" stroke="var(--terracotta)" strokeLinecap="round" opacity="0.95" />
                ))}
              </svg>
            </div>
          </div>
          <div className="bay-fade is-top" />
          <div className="bay-fade is-bottom" />
        </div>

        <div className="bay-over">
          {BAY_LABELS.map((label) => (
            <div key={label.text} className={`bay-label ${label.kind ? `is-${label.kind}` : ""}`} data-x={label.x} data-y={label.y} aria-hidden="true">
              <span>{label.text}</span>
            </div>
          ))}
          {EVENTS.map((event, i) => (
            <button key={event.slug} type="button" className="bay-pin" data-go={i} style={{ "--tone": TONE[event.tone] } as React.CSSProperties} aria-label={`${event.day}, ${event.title}`}>
              <span className="bay-pin-in">
                <span className="bay-pin-l">{`${event.numeral} · ${event.venue}`}</span>
                <svg width="24" height="32" viewBox="0 0 22 30" aria-hidden="true">
                  <path d="M11 29C11 29 2 17.5 2 11a9 9 0 0 1 18 0c0 6.5-9 18-9 18Z" fill="var(--tone)" />
                  <circle cx="11" cy="11" r="3.6" fill="var(--ivory)" />
                </svg>
              </span>
            </button>
          ))}
          <div className="bay-boat" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny sprite */}
            <img src="/images/elegant/map/boat.webp" alt="" width={309} height={93} />
          </div>
        </div>

        {EVENTS.map((event) => (
          <div key={event.slug} className="bay-scene" aria-hidden="true">
            <picture>
              <source media="(max-width: 899px)" srcSet={`/images/elegant/venues/${SCENE[event.slug]}-tall-a.webp`} />
              {/* eslint-disable-next-line @next/next/no-img-element -- placed and scaled by the scroll */}
              <img src={`/images/elegant/venues/${SCENE[event.slug]}-wide.webp`} alt="" decoding="async" fetchPriority="low" />
            </picture>
          </div>
        ))}

        {EVENTS.map((event) => (
          <article key={event.slug} className={`bay-card ${event.slug === "wedding" ? "is-grand" : ""}`} style={{ "--tone": TONE[event.tone] } as React.CSSProperties}>
            <p className="bay-kicker">{`Chapter ${event.numeral} · ${event.day}`}</p>
            <h3 className="bay-venue">{event.venue}</h3>
            <p className="bay-title">{event.title}</p>
            <p className="bay-when">{`${event.whenShort} · ${event.place}`}</p>
            <p className="bay-desc">{event.description}</p>
            <p className="bay-dress">
              <span>Dress code</span> {event.dress}
            </p>
            <Link href={`/weekend/${event.slug}`} className="bay-go">
              View the venue
            </Link>
            <Stamp event={event} className={`bay-stamp is-${event.stamp}`} />
          </article>
        ))}

        <nav className="bay-tabs" aria-label="Days">
          {EVENTS.map((event, i) => (
            <button key={event.slug} type="button" className="bay-tab" data-go={i} style={{ "--tone": TONE[event.tone] } as React.CSSProperties}>
              <span className="bay-tab-day">{event.day}</span>
              <span className="bay-tab-place">{event.placeCaps}</span>
            </button>
          ))}
        </nav>

        <nav className="bay-rail" aria-label="Sail the bay">
          <button type="button" className="bay-rail-btn bay-rail-prev" data-step="-1" aria-label="Previous stop">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 9l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </button>
          <div className="bay-rail-track">
            <span className="bay-rail-fill" aria-hidden="true" />
            {EVENTS.map((event, i) => (
              <button
                key={event.slug}
                type="button"
                className="bay-rail-stop"
                data-go={i}
                style={{ top: `${(MIDS[i] * 100).toFixed(2)}%`, "--tone": TONE[event.tone] } as React.CSSProperties}
                aria-label={`${event.day}, ${event.title}`}
              />
            ))}
          </div>
          <button type="button" className="bay-rail-btn bay-rail-next" data-step="1" aria-label="Next stop">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </button>
          <span className="bay-rail-cap" aria-hidden="true">Scroll</span>
        </nav>

        <div className="bay-hint" aria-hidden="true">
          <span>Scroll to set sail</span>
          <svg width="20" height="32" viewBox="0 0 22 34">
            <rect x="1" y="1" width="20" height="32" rx="10" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="11" cy="10" r="2.2" fill="var(--terracotta)" />
          </svg>
        </div>
      </div>
    </section>
  );
}
