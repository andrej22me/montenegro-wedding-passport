import { useId } from "react";
import type { WeddingEvent } from "@/data/weddingData";

const INK: Record<WeddingEvent["tone"], string> = {
  cypress: "var(--cypress)",
  burgundy: "var(--burgundy-rich)",
  adriatic: "var(--adriatic)",
};

const ROMAN_DAY: Record<string, string> = { "August 6": "VI · VIII", "August 7": "VII · VIII", "August 8": "VIII · VIII" };

/** Passport stamp for a venue: round (Herceg Novi), rectangle (Citadela) or oval (Tivat), inked in the chapter colour. */
export default function Stamp({ event, className, style }: { event: WeddingEvent; className?: string; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const ink = INK[event.tone];
  const top = `${event.venue.replace(/^The /, "").toUpperCase()} · ${event.placeCaps}`;
  const bottom = `${event.title.toUpperCase()} · ${ROMAN_DAY[event.date] ?? event.date}`;
  const text = { fill: ink, fontFamily: "var(--font-serif)", fontWeight: 600, letterSpacing: "0.14em" } as const;

  return (
    <svg
      viewBox={event.stamp === "round" ? "0 0 120 120" : "0 0 160 110"}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        {/* Uneven ink: a little noise eats into the strokes, like a rubber stamp. */}
        <filter id={`ink-${id}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.55" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" />
        </filter>
        {event.stamp === "round" ? (
          <>
            <path id={`top-${id}`} d="M 18 60 A 42 42 0 0 1 102 60" />
            <path id={`bot-${id}`} d="M 14 60 A 46 46 0 0 0 106 60" />
          </>
        ) : event.stamp === "oval" ? (
          <>
            <path id={`top-${id}`} d="M 22 55 A 58 36 0 0 1 138 55" />
            <path id={`bot-${id}`} d="M 17 55 A 63 41 0 0 0 143 55" />
          </>
        ) : null}
      </defs>
      {/* Paper under the ink, so the stamp reads over the painting and the map. */}
      {event.stamp === "round" ? (
        <circle cx="60" cy="60" r="58" fill="var(--ivory)" fillOpacity={0.88} />
      ) : event.stamp === "oval" ? (
        <ellipse cx="80" cy="55" rx="78" ry="52" fill="var(--ivory)" fillOpacity={0.88} />
      ) : (
        <rect x="2" y="2" width="156" height="106" rx="4" fill="var(--ivory)" fillOpacity={0.88} />
      )}
      <g filter={`url(#ink-${id})`} opacity={0.94}>
        {event.stamp === "round" ? (
          <>
            <circle cx="60" cy="60" r="56" fill="none" stroke={ink} strokeWidth="2.4" />
            <circle cx="60" cy="60" r="33" fill="none" stroke={ink} strokeWidth="1.2" />
            <text {...text} fontSize="9.5">
              <textPath href={`#top-${id}`} startOffset="50%" textAnchor="middle">{event.placeCaps}</textPath>
            </text>
            <text {...text} fontSize="8">
              <textPath href={`#bot-${id}`} startOffset="50%" textAnchor="middle" dominantBaseline="hanging">{bottom}</textPath>
            </text>
            {/* Cypress */}
            <path d="M60 36 C66 46 67 60 64 74 L56 74 C53 60 54 46 60 36 Z" fill={ink} />
            <path d="M60 74 L60 82" stroke={ink} strokeWidth="1.6" />
          </>
        ) : event.stamp === "oval" ? (
          <>
            <ellipse cx="80" cy="55" rx="76" ry="50" fill="none" stroke={ink} strokeWidth="2.4" />
            <ellipse cx="80" cy="55" rx="46" ry="26" fill="none" stroke={ink} strokeWidth="1.2" />
            <text {...text} fontSize="10">
              <textPath href={`#top-${id}`} startOffset="50%" textAnchor="middle">{top}</textPath>
            </text>
            <text {...text} fontSize="8.5">
              <textPath href={`#bot-${id}`} startOffset="50%" textAnchor="middle" dominantBaseline="hanging">{bottom}</textPath>
            </text>
            {/* Waves */}
            {[48, 56, 64].map((y) => (
              <path key={y} d={`M52 ${y} q7 -6 14 0 t14 0 t14 0 t14 0`} fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
            ))}
          </>
        ) : (
          <>
            <rect x="4" y="4" width="152" height="102" rx="3" fill="none" stroke={ink} strokeWidth="2.4" />
            <rect x="11" y="11" width="138" height="88" fill="none" stroke={ink} strokeWidth="1" strokeDasharray="3 2.5" />
            <text {...text} x="80" y="27" fontSize="10.5" textAnchor="middle">{top}</text>
            {/* Citadel walls and bell tower */}
            <path
              d="M38 76 L38 52 L44 52 L44 47 L50 47 L50 52 L58 52 L58 47 L64 47 L64 52 L72 52 L72 38 L76 32 L80 38 L80 52 L92 52 L92 47 L98 47 L98 52 L106 52 L106 47 L112 47 L112 52 L122 52 L122 76 Z"
              fill={ink}
            />
            <path d="M74 76 L74 66 Q76.5 62 79 66 L79 76 Z" fill="var(--ivory)" />
            <line x1="28" y1="80" x2="132" y2="80" stroke={ink} strokeWidth="1.2" />
            <text {...text} x="80" y="93" fontSize="8.5" textAnchor="middle">{bottom}</text>
          </>
        )}
      </g>
    </svg>
  );
}
