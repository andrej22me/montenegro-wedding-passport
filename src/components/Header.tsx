"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import Logo from "@/components/Logo";

export const NAV = [
  { label: "The weekend", href: "/weekend" },
  { label: "Travel & stay", href: "/guide#travel" },
  { label: "Attire", href: "/guide#wear" },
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
        "linen top-0 z-30 h-[104px] border-b text-burgundy min-[1024px]:h-32",
        overMap ? "absolute inset-x-0" : "sticky",
        overMap || scrolled || open ? "border-[var(--rule)]" : "border-transparent",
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
          <Logo width={62} className="min-[1024px]:hidden" />
          <Logo width={78} className="max-[1023px]:hidden" />
        </Link>
        <nav aria-label="Pages" className="hidden gap-11 min-[1024px]:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === pathname ? "page" : undefined}
              className="text-[13px] tracking-[0.22em] text-sea uppercase no-underline hover:text-olive-dark aria-[current=page]:underline"
            >
              {item.label}
            </Link>
          ))}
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
        className="linen absolute inset-x-0 top-full border-b border-[var(--rule)] px-[30px] pt-2 pb-6 min-[1024px]:hidden"
      >
        {NAV.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={[
              "flex min-h-14 items-center justify-center text-[15px] tracking-[0.22em] text-olive uppercase no-underline",
              index > 0 ? "border-t border-[var(--hairline)]" : "",
            ].join(" ")}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
