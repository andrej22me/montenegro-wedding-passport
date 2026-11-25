import { LOGO_VIEWBOX, OVAL_CENTER, OVAL_RINGS, WEDDING_PATHS } from "./paths";
import { MonogramPaths } from "./NsLogo";

const COVER_RINGS_PX = [1.2, 0.5, 0.5] as const;

type Props = {
  /** Rendered width in px. Height follows (ratio 500:852). 176 on the mobile intro. */
  width: number;
  /** Foil colour on the burgundy cover. */
  color?: string;
  names?: string; // "NICOLE & SCOTT"
  date?: string; // "AUGUST 2027"
};

/**
 * Passport cover artwork, laid out on the coordinates of the couple's Passport.pdf.
 * "Wedding" and the oval logo are Symphony Pro outlines. PASSPORT, the names and the
 * date are live text in Cormorant Garamond (needs the --font-cormorant variable).
 * Keep Cormorant's default old-style figures: "2027" sits low, as in the PDF.
 */
export function PassportCover({ width, color = "#D9BC7E", names = "NICOLE & SCOTT", date = "AUGUST 2027" }: Props) {
  const VB = { x: 150, y: 70, w: 500, h: 852 };
  const height = Math.round(((width * VB.h) / VB.w) * 10) / 10;
  const [lx, ly, lw, lh] = LOGO_VIEWBOX;
  const ovalPx = (243 * width) / VB.w; // the oval is 243 units wide on the cover
  const text = {
    fill: color,
    textAnchor: "middle" as const,
    fontFamily: "var(--font-cormorant), 'Cormorant Garamond', Garamond, serif",
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      role="img"
      aria-label={`Wedding passport. ${names}, ${date}`}
      style={{ display: "block", overflow: "visible" }}
    >
      <text x={402} y={215.9} fontSize={53.2} {...text}>PASSPORT</text>
      <g fill={color}>
        {WEDDING_PATHS.map((p, i) => (
          <path key={i} transform={`translate(${p.x} ${p.y})`} d={p.d} />
        ))}
      </g>
      {/* Oval logo nested in its own viewBox; ring widths are converted so they stay in screen px. */}
      <svg x={278} y={328} width={243} height={(243 * lh) / lw} viewBox={`${lx} ${ly} ${lw} ${lh}`} overflow="visible">
        {OVAL_RINGS.map(([rx, ry], i) => (
          <ellipse
            key={i}
            cx={OVAL_CENTER[0]}
            cy={OVAL_CENTER[1]}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={color}
            strokeWidth={COVER_RINGS_PX[i] * (lw / ovalPx)}
          />
        ))}
        <MonogramPaths fill={color} />
      </svg>
      <text x={399.5} y={762.4} fontSize={54.5} {...text}>{names}</text>
      <text x={399.5} y={906.9} fontSize={27.5} {...text}>{date}</text>
    </svg>
  );
}
