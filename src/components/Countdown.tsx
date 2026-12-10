"use client";

import { useEffect, useState } from "react";

type Left = { days: number; hours: number; minutes: number };

function left(target: number): Left {
  const ms = Math.max(0, target - Date.now());
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
  };
}

/** Days, hours and minutes to the wedding. Rendered after mount, so the server and the guest's clock never disagree. */
export default function Countdown({ to, className = "" }: { to: string; className?: string }) {
  const [now, setNow] = useState<Left | null>(null);

  useEffect(() => {
    const target = Date.parse(to);
    const tick = () => setNow(left(target));
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, [to]);

  const units: Array<[keyof Left, string]> = [
    ["days", "Days"],
    ["hours", "Hours"],
    ["minutes", "Minutes"],
  ];

  return (
    <div className={`flex items-stretch justify-center ${className}`} role="timer" aria-live="off">
      {units.map(([key, label], index) => (
        <div
          key={key}
          className={`flex min-w-[88px] flex-col items-center px-4 min-[900px]:min-w-[112px] min-[900px]:px-6 ${index > 0 ? "border-l border-gold/60" : ""}`}
        >
          <span className="text-[44px] leading-none font-medium tabular-nums min-[900px]:text-[56px]">
            {now ? String(now[key]).padStart(key === "days" ? 1 : 2, "0") : " "}
          </span>
          <span className="mt-2 text-[11px] tracking-[0.28em] text-olive uppercase">{label}</span>
        </div>
      ))}
    </div>
  );
}
