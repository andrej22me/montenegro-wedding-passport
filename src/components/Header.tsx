"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import Logo from "@/components/Logo";
import { EVENTS } from "@/data/weddingData";

/** The three days under "The weekend", each with its own page. */
export const DAYS_NAV = EVENTS.map((event) => ({
  label: event.slug === "wedding" ? "The wedding day" : event.title,
  day: event.day,
  href: `/weekend/${event.slug}`,
}));

export const NAV = [
  { label: "The weekend", href: "/weekend" },
  { label: "Travel & stay", href: "/guide#travel" },
  { label: "Attire", href: "/attire" },
  { label: "Questions", href: "/guide#questions" },
] as const;

export type MapView = "map" | "list";

const caps = "text-[13px] tracking-[0.2em] uppercase no-underline";

export default function Header({
  tone = "solid",
}: {
  /** weekend: laid over the map, with BACK in place of MENU on mobile. */
  tone?: "solid" | "weekend";
}) {
  const overMap = tone === "weekend";
  const pathname = usePathname();
  const menuId = useId();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={[
        "linen gilt-under top-0 z-30 h-[104px] text-burgundy transition-[box-shadow] duration-300 min-[1024px]:h-32",
        overMap ? "absolute inset-x-0" : "sticky",
        overMap || scrolled || open ? "shadow-[0_8px_18px_-12px_rgba(49,24,28,0.35)]" : "",
      ].join(" ")}
    >
      <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center px-3 min-[1024px]:px-12">
        {overMap ? (
          <Link href="/" className={`${caps} flex h-11 items-center justify-self-start px-2 min-[1024px]:hidden`}>
            Back
          </Link>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className={`${caps} h-11 cursor-pointer justify-self-start border-0 bg-transparent px-2 text-burgundy min-[1024px]:hidden`}
          >
            Menu
          </button>
        )}
        <Link
          href="/"
          aria-label="Nicole and Scott, home"
          data-home-link=""
          className="text-burgundy no-underline min-[1024px]:col-start-1 min-[1024px]:justify-self-start"
        >
          <Logo width={68} className="min-[1024px]:hidden" />
          <Logo width={84} className="max-[1023px]:hidden" />
        </Link>
        <nav aria-label="Pages" className="hidden gap-11 min-[1024px]:flex">
          {NAV.map((item) =>
            item.href === "/weekend" ? (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  aria-current={pathname.startsWith("/weekend") ? "page" : undefined}
                  className="text-[13px] tracking-[0.22em] text-sea uppercase no-underline hover:text-olive-dark aria-[current=page]:underline"
                >
                  {item.label}
                </Link>
                {/* Opens on hover and on keyboard focus; the link itself still goes to the map. */}
                <div className="invisible absolute top-full left-1/2 z-40 -translate-x-1/2 pt-5 opacity-0 transition-opacity duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="passport-page m-0 flex w-[340px] list-none flex-col p-4 shadow-card">
                    {DAYS_NAV.map((day) => (
                      <li key={day.href}>
                        <Link
                          href={day.href}
                          aria-current={day.href === pathname ? "page" : undefined}
                          className="flex items-baseline justify-between gap-3 px-4 py-3 no-underline hover:bg-ivory aria-[current=page]:bg-ivory"
                        >
                          <span className="text-[13px] tracking-[0.2em] whitespace-nowrap text-olive uppercase">{day.label}</span>
                          <span className="font-script text-[22px] leading-none text-terracotta">{day.day}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === pathname ? "page" : undefined}
                className="text-[13px] tracking-[0.22em] text-sea uppercase no-underline hover:text-olive-dark aria-[current=page]:underline"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <Link
          href="/rsvp"
          className={`${caps} flex h-11 items-center justify-self-end px-2 min-[1024px]:hidden`}
        >
          RSVP
        </Link>
        <Link
          href="/rsvp"
          className="btn btn-outline hidden h-[46px] justify-self-end px-[26px] text-[13px] tracking-[0.22em] text-burgundy min-[1024px]:inline-flex"
        >
          RSVP
        </Link>
      </div>

      <nav
        id={menuId}
        aria-label="Menu"
        hidden={overMap || !open}
        className="linen gilt-under absolute inset-x-0 top-[calc(100%+4px)] px-[30px] pt-2 pb-6 min-[1024px]:hidden"
      >
        {NAV.map((item, index) => (
          <div key={item.href} className={index > 0 ? "border-t border-[var(--hairline)]" : ""}>
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex min-h-14 items-center justify-center text-[15px] tracking-[0.22em] text-olive uppercase no-underline"
            >
              {item.label}
            </Link>
            {item.href === "/weekend" ? (
              <ul className="m-0 mb-3 flex list-none flex-col items-center p-0">
                {DAYS_NAV.map((day) => (
                  <li key={day.href}>
                    <Link
                      href={day.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-11 items-baseline gap-3 no-underline"
                    >
                      <span className="font-script text-[22px] leading-none text-terracotta">{day.day}</span>
                      <span className="text-[13px] tracking-[0.2em] text-burgundy uppercase">{day.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </nav>
    </header>
  );
}
