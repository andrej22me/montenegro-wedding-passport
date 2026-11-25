import { useId } from "react";
import { MonogramIn } from "@/components/brand/NsLogo";

/** public/images/elegant/wax-seal.svg, inlined so it can be sized and animated. */
export default function WaxSeal({ size, className = "block", style }: { size: number; className?: string; style?: React.CSSProperties }) {
  const id = useId();
  const body = `${id}-g`;
  const rim = `${id}-in`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={style}>
      <defs>
        <radialGradient id={body} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#9A3640" />
          <stop offset="0.55" stopColor="#6B1D24" />
          <stop offset="1" stopColor="#4A1117" />
        </radialGradient>
        <radialGradient id={rim} cx="50%" cy="50%" r="50%">
          <stop offset="0.7" stopColor="#5A161C" stopOpacity="0" />
          <stop offset="1" stopColor="#3A0C10" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <path
        d="M50 3C58 3 63 8 70 9C78 10 84 13 88 20C92 27 90 34 94 41C98 48 97 55 94 62C91 69 93 76 87 82C81 88 74 87 67 92C60 97 54 97 47 96C40 95 33 96 26 91C19 86 16 80 11 74C6 68 5 61 5 54C5 47 2 40 6 33C10 26 15 21 21 16C27 11 34 10 41 6C44 4 47 3 50 3Z"
        fill={`url(#${body})`}
      />
      <circle cx="50" cy="50" r="33" fill={`url(#${rim})`} />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#4A1117" strokeWidth="1.6" opacity="0.8" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#B5525C" strokeWidth="0.8" opacity="0.6" transform="translate(-0.6 -0.6)" />
      <MonogramIn cx={50} cy={50} size={42} fill="#4A1117" opacity={0.9} />
      <MonogramIn cx={49.4} cy={49.4} size={42} fill="#B5525C" opacity={0.55} />
    </svg>
  );
}
