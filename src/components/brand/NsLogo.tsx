import {
  LOGO_VIEWBOX,
  MONOGRAM_PATHS,
  MONOGRAM_VIEWBOX,
  OVAL_CENTER,
  OVAL_RINGS,
} from "./paths";

type RingWidths = readonly [outer: number, middle: number, inner: number];

/** Ring stroke widths in screen pixels. A 0 drops that ring. */
const RINGS_SMALL: RingWidths = [1.1, 0, 0.55]; // under 56px wide (headers)
const RINGS_LARGE: RingWidths = [1.2, 0.5, 0.5]; // footer, cover, print

type Props = {
  /** Rendered width in px. Height follows (ratio 415:559). */
  width: number;
  /** Defaults to currentColor, so set `color` on the parent. */
  color?: string;
  /** Override the ring widths in px. */
  rings?: RingWidths;
  /** Accessible name. Pass null when a parent link already has a label. */
  title?: string | null;
  className?: string;
};

/**
 * The couple's oval NS logo (Symphony Pro monogram in a double oval).
 * Rings are drawn as strokes so they stay crisp at any size: the PDF's
 * hairlines disappear below ~80px, so stroke widths are fixed in screen px.
 */
export function NsLogo({ width, color = "currentColor", rings, title = "Nicole and Scott", className }: Props) {
  const [vx, vy, vw, vh] = LOGO_VIEWBOX;
  const unitsPerPx = vw / width;
  const px = rings ?? (width < 56 ? RINGS_SMALL : RINGS_LARGE);
  const height = Math.round(((width * vh) / vw) * 10) / 10;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      className={className}
      style={{ display: "block", overflow: "visible" }}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      {OVAL_RINGS.map(([rx, ry], i) =>
        px[i] ? (
          <ellipse
            key={i}
            cx={OVAL_CENTER[0]}
            cy={OVAL_CENTER[1]}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={color}
            strokeWidth={px[i] * unitsPerPx}
          />
        ) : null,
      )}
      <MonogramPaths fill={color} />
    </svg>
  );
}

/** The two glyphs alone, in logo coordinates. */
export function MonogramPaths({ fill = "currentColor", opacity }: { fill?: string; opacity?: number }) {
  return (
    <g fill={fill} opacity={opacity}>
      {MONOGRAM_PATHS.map((p, i) => (
        <path key={i} transform={`translate(${p.x} ${p.y})`} d={p.d} />
      ))}
    </g>
  );
}

/**
 * Monogram placed inside another SVG (wax seal, visa stamp), centred on
 * (cx, cy) and `size` units tall in that SVG's coordinates.
 */
export function MonogramIn({ cx, cy, size, fill, opacity }: { cx: number; cy: number; size: number; fill: string; opacity?: number }) {
  const [mx, my, mw, mh] = MONOGRAM_VIEWBOX;
  const s = size / mh;
  const tx = cx - (mx + mw / 2) * s;
  const ty = cy - (my + mh / 2) * s;
  return (
    <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`}>
      <MonogramPaths fill={fill} opacity={opacity} />
    </g>
  );
}
