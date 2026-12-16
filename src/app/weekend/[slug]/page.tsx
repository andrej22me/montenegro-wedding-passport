import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Stamp from "@/components/Stamp";
import { ATTIRE_BOARDS, LOOK_SIZE } from "@/data/attire";
import { EVENTS, type WeddingEvent } from "@/data/weddingData";
import { getContent } from "@/lib/content";

/** Site text comes from the Google Sheet; refresh it every five minutes. */
export const revalidate = 300;

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENTS.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = (await getContent()).events.find((item) => item.slug === slug);
  return { title: event?.title ?? "The weekend" };
}

const TONE = { cypress: "var(--cypress)", burgundy: "var(--burgundy-rich)", adriatic: "var(--adriatic)" } as const;

const capsLink = "flex min-h-11 items-center text-[13px] tracking-[0.22em] text-sea uppercase no-underline hover:text-olive-dark";

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { events } = await getContent();
  const index = events.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const event = events[index];
  const prev = events[index - 1];
  const next = events[index + 1];
  const attire = ATTIRE_BOARDS.find((board) => board.slug === event.slug);
  return (
    <div className="flex min-h-dvh flex-col text-burgundy">
      <Header />
      <main className="flex-1">
        {/* Hero in the chapter colour, framed in gold. The wedding gets a second rule. */}
        <section className="relative overflow-hidden px-[22px] pt-10 pb-14 text-ivory min-[900px]:pt-16 min-[900px]:pb-20" style={{ background: TONE[event.tone] }}>
          <div className="linen grain" aria-hidden="true" />
          <div className="orn-corners pointer-events-none absolute inset-3 border border-gold/70 [--orn:18px] min-[900px]:inset-6 min-[900px]:[--orn:26px]" aria-hidden="true" />
          {event.slug === "wedding" ? (
            <div className="pointer-events-none absolute inset-[18px] border border-gold/40 min-[900px]:inset-[34px]" aria-hidden="true" />
          ) : null}
          <div className="relative mx-auto flex max-w-[640px] flex-col items-center text-center">
            <p className="m-0 text-[12px] tracking-[0.32em] text-gold-light uppercase">{`Chapter ${event.numeral} · ${event.day}`}</p>
            <h1 className="m-0 mt-2 text-[46px] leading-[1.05] font-medium italic min-[900px]:text-[68px]">{event.venue}</h1>
            <p className="m-0 mt-2 text-[15px] tracking-[0.26em] uppercase">{event.title}</p>
            <div className="relative mt-8 w-full max-w-[300px] min-[900px]:mt-10 min-[900px]:max-w-[400px]">
              <div
                className="rounded-t-full border border-gold bg-ivory p-2 shadow-[0_24px_50px_rgba(20,10,8,0.35)]"
                style={{ outline: event.slug === "wedding" ? "1px solid var(--gold)" : undefined, outlineOffset: 6 }}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full">
                  <Image src={event.painting} alt={event.paintingAlt} fill priority sizes="(min-width: 900px) 400px, 300px" className="on-paper object-cover" />
                </div>
              </div>
              <Stamp
                event={event}
                className={`absolute -right-6 -bottom-6 h-auto -rotate-[10deg] drop-shadow-md min-[900px]:-right-12 ${event.stamp === "round" ? "w-[104px] min-[900px]:w-[128px]" : "w-[132px] min-[900px]:w-[164px]"}`}
              />
            </div>
            <p className="m-0 mt-9 text-xl italic min-[900px]:text-[24px]">{event.whenLong}</p>
            <p className="m-0 text-[19px] min-[900px]:text-xl">{`${event.venue}, ${event.place}`}</p>
          </div>
        </section>

        <article className="mx-auto flex max-w-[640px] flex-col items-center px-[30px] pt-6 text-center">
          <p className="m-0 mt-6 max-w-[520px] text-[19px] leading-relaxed min-[900px]:text-xl">{event.description}</p>
          {attire ? (
            <Link href={`/attire#${event.slug}`} className="passport-page mt-10 flex w-full max-w-[420px] flex-col items-center gap-4 px-8 py-7 text-center no-underline hover:text-burgundy min-[480px]:flex-row min-[480px]:gap-5 min-[480px]:py-6 min-[480px]:text-left">
              <span className="flex shrink-0">
                <Image src={attire.her.image} alt="" width={LOOK_SIZE.w} height={LOOK_SIZE.h} sizes="80px" className="on-paper h-auto w-[72px]" />
                <Image src={attire.him.image} alt="" width={LOOK_SIZE.w} height={LOOK_SIZE.h} sizes="80px" className="on-paper -ml-3 h-auto w-[72px]" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-[11px] tracking-[0.24em] text-[#8a6a34] uppercase">Dress code</span>
                <span className="font-script text-[34px] leading-tight text-oxblood">{event.dress}</span>
                <span className="text-base italic">{attire.description}</span>
                <span className="mt-1 text-[12px] tracking-[0.2em] text-sea uppercase">See the mood board →</span>
              </span>
            </Link>
          ) : (
            <p className="m-0 mt-8 flex items-baseline gap-2.5">
              <span className="font-script text-[28px] text-terracotta">Dress code</span>
              <span className="text-lg">{event.dress}</span>
            </p>
          )}
          <div className="mt-3 flex gap-6">
            {event.mapsUrl ? (
              <a href={event.mapsUrl} target="_blank" rel="noreferrer" className={capsLink}>
                Directions
              </a>
            ) : null}
            <a href={`/api/ics/${event.slug}`} className={capsLink}>
              Add to calendar
            </a>
          </div>
          <Link
            href={`/weekend?stop=${event.n}`}
            className="mt-4 flex min-h-11 items-center gap-2 font-script text-[28px] text-terracotta no-underline hover:text-terracotta"
          >
            See it on the map
            <span aria-hidden="true" className="font-serif text-lg">
              →
            </span>
          </Link>
        </article>

        <nav aria-label="Other days" className="mx-[30px] mt-12 mb-16 grid grid-cols-2 border-t border-[var(--hairline)] min-[700px]:mx-auto min-[700px]:max-w-[640px] min-[900px]:mt-16 min-[900px]:mb-24">
          {prev ? <DayLink event={prev} direction={-1} /> : <span />}
          {next ? <DayLink event={next} direction={1} /> : <span />}
        </nav>
      </main>
      <Footer />
    </div>
  );
}

function DayLink({ event, direction }: { event: WeddingEvent; direction: 1 | -1 }) {
  const forward = direction > 0;
  return (
    <Link
      href={`/weekend/${event.slug}`}
      className={`flex items-center gap-3 py-5 no-underline ${forward ? "flex-row-reverse justify-self-end text-right" : "justify-self-start text-left"}`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)]">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" style={forward ? undefined : { transform: "scaleX(-1)" }}>
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="font-script text-[30px] leading-none text-terracotta">{event.day}</span>
        <span className="text-[11px] tracking-[0.14em] whitespace-nowrap text-olive uppercase min-[900px]:text-xs min-[900px]:tracking-[0.2em]">{event.title}</span>
      </span>
    </Link>
  );
}
