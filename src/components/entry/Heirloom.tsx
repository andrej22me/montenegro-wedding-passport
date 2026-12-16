/**
 * Heirloom passport artwork, drawn in SVG so it stays sharp at any size:
 * gold-foil tooling on the leather cover, guilloche security engraving and
 * ornamental frames on the pages. Every piece uses a 248 x 310 box, the
 * size of the passport in its own units.
 */

import { ORN } from "./ornaments";

const W = 248;
const H = 310;

/** Antique gold foil: warm, uneven, with two bright bands like light across the metal. */
export function GoldDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-foil`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8C6A33" />
        <stop offset="0.22" stopColor="#E6D29C" />
        <stop offset="0.4" stopColor="#B08A4A" />
        <stop offset="0.58" stopColor="#F2E3B3" />
        <stop offset="0.78" stopColor="#A47E40" />
        <stop offset="1" stopColor="#D7BE80" />
      </linearGradient>
      <linearGradient id={`${id}-ink`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9C7B43" />
        <stop offset="0.5" stopColor="#C4A66A" />
        <stop offset="1" stopColor="#957338" />
      </linearGradient>
      {/* pressed into the leather: dark lip below, faint highlight above */}
      <filter id={`${id}-tool`} x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="0.7" stdDeviation="0.25" floodColor="#1a0508" floodOpacity="0.85" />
        <feDropShadow dx="0" dy="-0.4" stdDeviation="0.2" floodColor="#ffe9b8" floodOpacity="0.25" />
      </filter>
    </defs>
  );
}

/** Quadrant artwork from ornaments.ts: tapered strokes as fills, hairlines as strokes. */
function Art({ part }: { part: { shapes: readonly string[]; hair: readonly string[]; dots: readonly (readonly number[])[] } }) {
  return (
    <>
      {part.shapes.map((d, i) => (
        <path key={`s${i}`} d={d} stroke="none" />
      ))}
      {part.hair.map((d, i) => (
        <path key={`h${i}`} d={d} fill="none" strokeWidth="0.45" />
      ))}
      {part.dots.map(([x, y, r], i) => (
        <circle key={`d${i}`} cx={x} cy={y} r={r} stroke="none" />
      ))}
    </>
  );
}

/** One corner ornament (top-left): a scroll rolling off each edge, mirrored for the other corners. */
function Corner() {
  return <Art part={ORN.corner} />;
}

/** Double ruled frame with corner flourishes and small diamonds at the mid points. */
export function Frame({ inset, paint, sw = 1 }: { inset: number; paint: string; sw?: number }) {
  const a = inset, b = inset + 4.5;
  const corners = [
    `translate(${b + 3} ${b + 3})`,
    `translate(${W - b - 3} ${b + 3}) scale(-1 1)`,
    `translate(${b + 3} ${H - b - 3}) scale(1 -1)`,
    `translate(${W - b - 3} ${H - b - 3}) scale(-1 -1)`,
  ];
  const diamond = (x: number, y: number) => `M${x} ${y - 3}L${x + 3} ${y}L${x} ${y + 3}L${x - 3} ${y}Z`;
  return (
    <g stroke={paint} fill={paint}>
      <rect x={a} y={a} width={W - 2 * a} height={H - 2 * a} rx="2" fill="none" strokeWidth={1.1 * sw} />
      <rect x={b} y={b} width={W - 2 * b} height={H - 2 * b} rx="1" fill="none" strokeWidth={0.45 * sw} />
      {corners.map((t) => (
        <g key={t} transform={t} strokeWidth={sw}>
          <Corner />
        </g>
      ))}
      <path d={[diamond(W / 2, a + 2.25), diamond(W / 2, H - a - 2.25), diamond(a + 2.25, H / 2), diamond(W - a - 2.25, H / 2)].join("")} stroke="none" />
    </g>
  );
}

/**
 * Oval scroll cartouche centred on (cx, cy), scaled by k. One engraved quadrant mirrored
 * four ways, so every scroll has its partner. The inner hairlines are optional, for when
 * whatever sits inside brings its own oval edge.
 */
export function Cartouche({ cx, cy, k, paint, rings = true }: { cx: number; cy: number; k: number; paint: string; rings?: boolean }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`} fill={paint} stroke={paint}>
      {rings && (
        <>
          <ellipse rx={ORN.rx} ry={ORN.ry} fill="none" strokeWidth="0.55" />
          <ellipse rx={ORN.rx - 2.2} ry={ORN.ry - 2.2} fill="none" strokeWidth="0.3" />
        </>
      )}
      {["", "scale(-1 1)", "scale(1 -1)", "scale(-1 -1)"].map((t) => (
        <g key={t || "q"} transform={t || undefined}>
          <Art part={ORN.cartouche} />
        </g>
      ))}
    </g>
  );
}

/** Size of the cartouche artwork around its centre, in its own units. */
export const CARTOUCHE = { w: 184, h: 250, rx: ORN.rx, ry: ORN.ry };

/** Wavy bands across the page. */
function waves(rows: number, y0: number, gap: number) {
  let d = "";
  for (let j = 0; j < rows; j++) {
    for (let k = 0; k < 2; k++) {
      const y = y0 + j * gap;
      let p = "";
      for (let x = 0; x <= W; x += 3) {
        const yy = y + 3.2 * Math.sin(x / 9 + j * 0.7 + k * Math.PI) + 1.4 * Math.sin(x / 23 + k);
        p += `${x ? "L" : "M"}${x} ${yy.toFixed(1)}`;
      }
      d += p;
    }
  }
  return d;
}

const WAVES = waves(6, 276, 5);

/** Guilloche waves along the foot of the data page, behind the machine-readable lines. */
export function Guilloche({ paint }: { paint: string }) {
  return (
    <g fill="none" stroke={paint}>
      <path d={WAVES} strokeWidth="0.25" />
    </g>
  );
}

/** Ornamental divider as its own small graphic, for use between lines of text. */
export function Divider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 76 8" className={className} aria-hidden="true">
      <Rule cx={38} y={4} w={64} paint="#A88748" />
    </svg>
  );
}

/** Small ornamental rule with a diamond, centred on cx. */
export function Rule({ cx, y, w, paint }: { cx: number; y: number; w: number; paint: string }) {
  return (
    <g stroke={paint} fill={paint}>
      <path d={`M${cx - w / 2} ${y}H${cx - 5} M${cx + 5} ${y}H${cx + w / 2}`} strokeWidth="0.6" />
      <path d={`M${cx} ${y - 2.6}L${cx + 2.6} ${y}L${cx} ${y + 2.6}L${cx - 2.6} ${y}Z`} stroke="none" />
      <circle cx={cx - w / 2 - 2.5} cy={y} r="0.9" stroke="none" />
      <circle cx={cx + w / 2 + 2.5} cy={y} r="0.9" stroke="none" />
    </g>
  );
}

export const BOX = { W, H };
