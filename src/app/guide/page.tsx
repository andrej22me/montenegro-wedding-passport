import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ATTIRE_BOARDS, LOOK_SIZE } from "@/data/attire";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { AIRPORTS, ATTIRE, GUIDE_FOOTER_LINE, STAY, STAY_NOTE, TRANSFERS } from "@/data/weddingData";
import GuideNav from "./GuideNav";
import Questions from "./Questions";

export const metadata: Metadata = { title: "Getting there" };

const sectionTitle = "orn-under orn-start m-0 text-[26px] leading-tight font-medium tracking-[0.2em] text-olive uppercase min-[900px]:text-[30px] min-[900px]:tracking-[0.22em]";
const section = "flex scroll-mt-32 flex-col gap-5 min-[1024px]:scroll-mt-40 min-[900px]:gap-6";
const label = "text-xs tracking-[0.2em] text-sea uppercase";

export default function GuidePage() {
  return (
    <div className="flex min-h-dvh flex-col text-burgundy">
      <Header />
      <main className="flex-1">
        <div className="mx-auto flex w-full max-w-[1200px] items-start px-[30px] pt-12 min-[900px]:gap-16 min-[900px]:px-12 min-[900px]:pt-24">
          <GuideNav />
          <div className="w-full min-w-0 min-[900px]:max-w-[640px] min-[900px]:flex-1">
            <section id="travel" className={section}>
              <h1 className={sectionTitle}>Getting there</h1>
              <div role="table" aria-label="Airports" className="flex flex-col">
                <div role="row" className={`grid grid-cols-[64px_minmax(0,1fr)_80px] gap-3 pb-2 ${label}`}>
                  <span role="columnheader">Airport</span>
                  <span role="columnheader" />
                  <span role="columnheader" className="text-right">
                    To Budva
                  </span>
                </div>
                {AIRPORTS.map((airport, index) => (
                  <div
                    key={airport.code}
                    role="row"
                    className={[
                      "grid grid-cols-[64px_minmax(0,1fr)_80px] items-baseline gap-3 border-t py-4",
                      index === 0 ? "border-burgundy" : "border-[var(--hairline)]",
                      index === AIRPORTS.length - 1 ? "border-b border-b-[var(--hairline)]" : "",
                    ].join(" ")}
                  >
                    <span role="cell" className="text-2xl tracking-[0.04em]">
                      {airport.code}
                    </span>
                    <span role="cell" className="flex flex-col gap-0.5">
                      <span className="flex flex-wrap items-baseline gap-x-3 text-[19px]">
                        {airport.name}
                        {"badge" in airport && airport.badge ? <span className={label}>{airport.badge}</span> : null}
                      </span>
                      {"note" in airport && airport.note ? <span className="text-base italic">{airport.note}</span> : null}
                    </span>
                    <span role="cell" className="text-right text-[19px]">
                      {airport.toBudva}
                    </span>
                  </div>
                ))}
              </div>
              <p className="paper-card orn-frame m-0 px-5 py-4 text-center text-[19px] hover:transform-none hover:shadow-card">{TRANSFERS}</p>
            </section>

            <section id="stay" className={`${section} pt-16 min-[900px]:pt-24`}>
              <h2 className={sectionTitle}>Where to stay</h2>
              <div className="grid grid-cols-2 gap-3 min-[900px]:gap-5">
                {STAY.map((place) => (
                  <div
                    key={place.town}
                    className="paper-card orn-frame flex h-[180px] flex-col items-center justify-center gap-2 px-3 text-center hover:transform-none hover:shadow-card min-[900px]:h-[240px]"
                  >
                    <span className="font-script text-[44px] leading-none text-terracotta min-[900px]:text-[56px]">{place.town}</span>
                    <span className={label}>{place.nights}</span>
                  </div>
                ))}
              </div>
              <p className="m-0 text-lg">{STAY_NOTE}</p>
            </section>

            <section id="wear" className={`${section} pt-16 min-[900px]:pt-24`}>
              <h2 className={sectionTitle}>What to wear</h2>
              <Link href="/attire" className="passport-page grid grid-cols-3 items-end gap-2 px-6 pt-8 pb-6 no-underline hover:text-burgundy min-[900px]:gap-6 min-[900px]:px-10">
                {ATTIRE_BOARDS.map((board, i) => (
                  <span key={board.slug} className="flex flex-col items-center gap-1 text-center">
                    <span className="mb-2 flex">
                      <Image src={board.her.image} alt="" width={LOOK_SIZE.w} height={LOOK_SIZE.h} sizes="100px" className="on-paper h-auto w-1/2" />
                      <Image src={board.him.image} alt="" width={LOOK_SIZE.w} height={LOOK_SIZE.h} sizes="100px" className="on-paper -ml-2 h-auto w-1/2" />
                    </span>
                    <span className="text-[11px] leading-snug font-medium tracking-[0.16em] text-olive uppercase min-[900px]:text-sm min-[900px]:tracking-[0.18em]">{ATTIRE[i].when}</span>
                    <span className="text-base leading-snug min-[900px]:text-[19px]">{ATTIRE[i].what}</span>
                  </span>
                ))}
                <span className="col-span-3 mt-4 text-center font-script text-[28px] text-terracotta">See the mood boards →</span>
              </Link>
            </section>

            <section id="questions" className={`${section} pt-16 pb-12 min-[900px]:pt-24 min-[900px]:pb-24`}>
              <h2 className={sectionTitle}>Questions</h2>
              <Questions />
            </section>
          </div>
        </div>
      </main>
      <Footer line={GUIDE_FOOTER_LINE} />
    </div>
  );
}
