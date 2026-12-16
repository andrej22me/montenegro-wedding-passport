import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ATTIRE_BOARDS, LOOK_SIZE } from "@/data/attire";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { GUIDE_FOOTER_LINE } from "@/data/weddingData";
import { getContent } from "@/lib/content";
import GuideNav from "./GuideNav";
import Questions from "./Questions";

export const metadata: Metadata = { title: "Getting there" };

export const revalidate = 300;

const sectionTitle = "orn-under orn-start m-0 text-[26px] leading-tight font-medium tracking-[0.2em] text-olive uppercase min-[900px]:text-[30px] min-[900px]:tracking-[0.22em]";
const section = "flex scroll-mt-32 flex-col gap-5 min-[1024px]:scroll-mt-40 min-[900px]:gap-6";
const label = "text-xs tracking-[0.2em] text-sea uppercase";

export default async function GuidePage() {
  const { airports: AIRPORTS, hotel: HOTEL, transfers: TRANSFERS, faqs, events } = await getContent();
  const ATTIRE = events.map((event) => ({ when: event.title.replace(/^The w/, "W"), what: event.dress }));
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
              <article className="passport-page gilt-edge grid overflow-hidden p-3 min-[900px]:grid-cols-[1fr_1fr] min-[900px]:items-center min-[900px]:p-4">
                <div className="relative aspect-square w-full overflow-hidden">
                  <Image src={HOTEL.image} alt={HOTEL.alt} fill sizes="(min-width: 900px) 400px, 100vw" className="on-paper object-cover" />
                </div>
                <div className="flex flex-col items-center gap-1 px-4 pt-6 pb-5 text-center min-[900px]:px-6 min-[900px]:py-6">
                  <p className={`m-0 ${label}`}>{HOTEL.kicker}</p>
                  <h3 className="m-0 font-script text-[44px] leading-tight font-normal text-oxblood min-[900px]:text-[48px]">{HOTEL.name}</h3>
                  <p className="m-0 text-[13px] tracking-[0.28em] text-olive uppercase">{HOTEL.town}</p>
                  <p className="m-0 mt-5 max-w-[440px] text-lg leading-normal text-balance">{HOTEL.block}, under the code</p>
                  <p className="m-0 mt-1 border-y border-[var(--gilt)] px-4 py-1.5 text-[19px] tracking-[0.04em] italic">&ldquo;{HOTEL.code}&rdquo;</p>
                  <p className={`m-0 mt-6 ${label}`}>Email the reception</p>
                  <a href={`mailto:${HOTEL.email}`} className="text-[19px] break-all min-[900px]:text-[17px]">
                    {HOTEL.email}
                  </a>
                </div>
              </article>
            </section>

            <section id="wear" className={`${section} pt-16 min-[900px]:pt-24`}>
              <h2 className={sectionTitle}>What to wear</h2>
              <Link href="/attire" className="passport-page grid grid-cols-3 gap-x-3 px-4 pt-8 pb-6 no-underline hover:text-burgundy min-[900px]:gap-x-6 min-[900px]:px-10">
                {ATTIRE_BOARDS.map((board, i) => (
                  // subgrid rows: the paintings, labels and dress codes line up across all three columns
                  <span key={board.slug} className="row-span-3 grid grid-rows-subgrid justify-items-center gap-y-1 text-center">
                    <span className="mb-3 flex h-[84px] items-end justify-center min-[480px]:h-[110px] min-[900px]:h-[150px]">
                      <Image src={board.her.image} alt="" width={LOOK_SIZE.w} height={LOOK_SIZE.h} sizes="110px" className="on-paper h-full w-auto" />
                      <Image src={board.him.image} alt="" width={LOOK_SIZE.w} height={LOOK_SIZE.h} sizes="110px" className="on-paper -ml-2.5 h-full w-auto min-[900px]:-ml-4" />
                    </span>
                    <span className="self-start text-[10px] leading-snug font-medium tracking-[0.14em] text-balance text-olive uppercase min-[900px]:text-sm min-[900px]:tracking-[0.18em]">{ATTIRE[i].when}</span>
                    <span className="self-start text-[15px] leading-snug text-balance min-[900px]:text-[19px]">{ATTIRE[i].what}</span>
                  </span>
                ))}
                <span className="col-span-3 mt-4 text-center font-script text-[28px] text-terracotta">See the mood boards →</span>
              </Link>
            </section>

            <section id="questions" className={`${section} pt-16 pb-12 min-[900px]:pt-24 min-[900px]:pb-24`}>
              <h2 className={sectionTitle}>Questions</h2>
              <Questions faqs={faqs} />
            </section>
          </div>
        </div>
      </main>
      <Footer line={GUIDE_FOOTER_LINE} />
    </div>
  );
}
