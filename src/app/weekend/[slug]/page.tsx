import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { EVENTS, type WeddingEvent } from "@/data/weddingData";

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENTS.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = EVENTS.find((item) => item.slug === slug);
  return { title: event?.title ?? "The weekend" };
}

const capsLink = "flex min-h-11 items-center text-[13px] tracking-[0.22em] text-sea uppercase no-underline hover:text-olive-dark";

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = EVENTS.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const event = EVENTS[index];
  const prev = EVENTS[index - 1];
  const next = EVENTS[index + 1];
  return (
    <div className="flex min-h-dvh flex-col text-burgundy">
      <Header />
      <main className="flex-1 px-[30px] pt-10 pb-16 min-[900px]:pt-20 min-[900px]:pb-24">
        <article className="mx-auto flex max-w-[640px] flex-col items-center text-center">
          <p className="m-0 font-script text-[52px] leading-none text-terracotta min-[900px]:text-[64px]">{event.day}</p>
          <h1 className="m-0 mt-1 text-[26px] font-medium tracking-[0.2em] text-olive uppercase min-[900px]:text-[32px] min-[900px]:tracking-[0.22em]">
            {event.title}
          </h1>
          <div className="mt-7 flex w-full justify-center min-[900px]:mt-9">
            <Image
              src={event.image}
              alt={event.alt}
              width={1100}
              height={event.slug === "farewell" ? 572 : 733}
              priority
              sizes="(min-width: 900px) 420px, 320px"
              className="h-auto w-full max-w-[320px] min-[900px]:max-w-[420px]"
            />
          </div>
          <p className="m-0 mt-7 text-xl min-[900px]:text-[22px]">{event.whenLong}</p>
          <p className="m-0 text-[19px] min-[900px]:text-xl">{`${event.venue}, ${event.place}`}</p>
          <p className="m-0 mt-6 max-w-[520px] text-[19px] leading-relaxed min-[900px]:text-xl">{event.description}</p>
          <span className="mt-8 text-[56px] leading-none font-medium tracking-[0.14em] text-terracotta min-[900px]:text-[72px]">TBD</span>
          <p className="m-0 mt-3 flex items-baseline gap-2.5">
            <span className="font-script text-[28px] text-terracotta">Dress code</span>
            <span className="text-lg">{event.dress}</span>
          </p>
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

        <nav aria-label="Other days" className="mx-auto mt-12 grid max-w-[640px] grid-cols-2 border-t border-[var(--hairline)] min-[900px]:mt-16">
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
