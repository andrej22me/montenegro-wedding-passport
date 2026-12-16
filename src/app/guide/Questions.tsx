"use client";

import { useState } from "react";
import { FAQS as DEFAULT_FAQS } from "@/data/weddingData";
import type { Faq } from "@/lib/content";

export default function Questions({ faqs = DEFAULT_FAQS }: { faqs?: Faq[] }) {
  const FAQS = faqs;
  const [open, setOpen] = useState(() => FAQS.map((_, index) => index === 0));

  return (
    <div className="flex flex-col border-b border-[var(--hairline)]">
      {FAQS.map((item, index) => {
        const expanded = open[index];
        return (
          <div key={item.q} className={index === 0 ? "border-t border-burgundy" : "border-t border-[var(--hairline)]"}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen((current) => current.map((value, i) => (i === index ? !value : value)))}
              className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent p-0 text-left text-xl text-burgundy"
            >
              {item.q}
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                className={`mr-1.5 shrink-0 text-terracotta transition-transform duration-500 ease-[cubic-bezier(0.22,0.7,0.2,1)] motion-reduce:transition-none ${expanded ? "rotate-45" : ""}`}
              >
                <path d="M9 1v16M1 9h16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" />
              </svg>
            </button>
            <div
              inert={!expanded}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,0.7,0.2,1)] motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="m-0 pb-5 text-lg leading-normal">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
