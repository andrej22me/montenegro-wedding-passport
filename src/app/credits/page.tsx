import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { CREDITS } from "@/data/weddingData";

export const metadata: Metadata = { title: "Credits" };

export default function CreditsPage() {
  return (
    <div className="flex min-h-dvh flex-col text-burgundy">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-[30px] pt-12 pb-14 min-[900px]:px-12 min-[900px]:pt-24 min-[900px]:pb-24">
        <div className="max-w-[640px]">
          <h1 className="m-0 text-[26px] leading-tight font-medium tracking-[0.2em] text-olive uppercase min-[900px]:text-[30px] min-[900px]:tracking-[0.22em]">
            Credits
          </h1>
          <ul className="m-0 mt-8 flex list-none flex-col p-0">
            {CREDITS.map((credit, index) => (
              <li
                key={credit.what}
                className={[
                  "flex flex-col gap-1 border-t py-4",
                  index === 0 ? "border-burgundy" : "border-[var(--hairline)]",
                  index === CREDITS.length - 1 ? "border-b border-b-[var(--hairline)]" : "",
                ].join(" ")}
              >
                <span className="text-xs tracking-[0.2em] text-sea uppercase">{credit.what}</span>
                {"href" in credit && credit.href ? (
                  <a href={credit.href} className="text-[19px] leading-snug">
                    {credit.source}
                  </a>
                ) : (
                  <span className="text-[19px] leading-snug">{credit.source}</span>
                )}
                {credit.note ? <span className="text-base italic">{credit.note}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
}
