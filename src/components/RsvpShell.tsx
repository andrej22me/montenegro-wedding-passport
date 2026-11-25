"use client";

import Link from "next/link";
import SaveTheDateCard from "@/components/SaveTheDateCard";
import Logo from "@/components/Logo";
type Back = { href: string } | { onClick: () => void };

const caps = "flex h-11 items-center justify-self-start px-2 text-[13px] tracking-[0.2em] uppercase no-underline";

/**
 * RSVP and flights frame. Mobile: one column. Desktop (1024+): the save-the-date card on linen
 * on the left, the reply on the right.
 */
export default function RsvpShell({
  children,
  bar,
  tone = "linen",
  back = { href: "/" },
  step,
}: {
  children: React.ReactNode;
  bar?: React.ReactNode;
  /** olive: the reply card. */
  tone?: "linen" | "olive";
  back?: Back;
  /** [current, total] */
  step?: [number, number];
}) {
  const olive = tone === "olive";
  const link = olive ? "text-cream hover:text-cream" : "text-burgundy";
  return (
    <div className="flex h-dvh text-burgundy">
      <aside className="hidden w-1/2 items-center justify-center border-r border-[var(--rule)] p-12 min-[1024px]:flex">
        <SaveTheDateCard sizes="440px" className="w-[min(440px,calc((100dvh-120px)/1.4))]" />
      </aside>
      <div className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${olive ? "bg-olive-dark text-cream" : ""}`}>
        {olive ? <div className="linen grain" aria-hidden="true" /> : null}
        <header className="relative grid h-[104px] shrink-0 min-[1024px]:h-32 grid-cols-[1fr_auto_1fr] items-center px-3">
          {"href" in back ? (
            <Link href={back.href} className={`${caps} ${link}`}>
              Back
            </Link>
          ) : (
            <button type="button" onClick={back.onClick} className={`${caps} cursor-pointer border-0 bg-transparent ${link}`}>
              Back
            </button>
          )}
          <Link href="/" aria-label="Nicole and Scott, home" className={`no-underline ${link}`}>
            <Logo width={62} className="min-[1024px]:hidden" />
            <Logo width={78} className="max-[1023px]:hidden" />
          </Link>
          {step ? (
            <span className="justify-self-end px-2 text-[13px] tracking-[0.2em] text-sea tabular-nums">
              <span className="sr-only">Step </span>
              {step[0]} / {step[1]}
            </span>
          ) : (
            <span />
          )}
        </header>
        {step ? (
          <div aria-hidden="true" className="mx-[30px] h-px shrink-0 bg-[color-mix(in_srgb,var(--burgundy)_18%,transparent)]">
            <div className="h-px bg-burgundy transition-[width] duration-300" style={{ width: `${(step[0] / step[1]) * 100}%` }} />
          </div>
        ) : null}
        <div className="relative min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-[500px] flex-col px-[30px] pb-8">{children}</div>
        </div>
        {bar ? (
          <div className="linen relative shrink-0 border-t border-[color-mix(in_srgb,var(--burgundy)_18%,transparent)] px-[30px] pt-4 pb-6">
            <div className="mx-auto w-full max-w-[440px]">{bar}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
