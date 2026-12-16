import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Stamp from "@/components/Stamp";
import { ATTIRE_BOARDS, ATTIRE_INTRO, LOOK_SIZE, PALETTE_NOTE, type AttireBoard, type Look, type Swatch } from "@/data/attire";
import { EVENTS, PALETTE, type WeddingEvent } from "@/data/weddingData";

export const metadata: Metadata = { title: "What to wear" };

const TONE = { cypress: "var(--cypress)", burgundy: "var(--burgundy-rich)", adriatic: "var(--adriatic)" } as const;
const label = "text-[11px] tracking-[0.24em] text-[#8a6a34] uppercase";

export default function AttirePage() {
  const boards = ATTIRE_BOARDS.map((board) => ({ board, event: EVENTS.find((e) => e.slug === board.slug)! }));
  return (
    <div className="flex min-h-dvh flex-col text-burgundy">
      <Header />
      <main className="flex-1">
        <section className="mx-auto flex max-w-[720px] flex-col items-center px-[30px] pt-12 text-center min-[900px]:pt-20">
          <p className="m-0 text-[13px] tracking-[0.32em] text-olive uppercase">The wedding passport</p>
          <h1 className="orn-under m-0 mt-2 font-script text-[60px] leading-[1.05] font-normal text-oxblood min-[900px]:text-[84px]">What to wear</h1>
          <p className="m-0 mt-6 max-w-[540px] text-[20px] leading-[1.5] italic min-[900px]:text-[22px]">{ATTIRE_INTRO}</p>
          <nav aria-label="Events" className="mt-10 grid w-full grid-cols-3 border-y border-[var(--gilt)]">
            {boards.map(({ board, event }, i) => (
              <a
                key={board.slug}
                href={`#${board.slug}`}
                className={`flex flex-col items-center gap-1 px-1 py-4 no-underline hover:bg-ivory/60 ${i ? "border-l border-[var(--gilt-soft)]" : ""}`}
              >
                <span className="font-script text-[28px] leading-none text-terracotta min-[900px]:text-[34px]">{event.day}</span>
                <span className="text-[10px] tracking-[0.16em] uppercase min-[900px]:text-xs min-[900px]:tracking-[0.2em]">{event.dress}</span>
              </a>
            ))}
          </nav>
        </section>

        <div className="mx-auto flex max-w-[1120px] flex-col gap-16 px-4 pt-14 min-[900px]:gap-24 min-[900px]:px-10 min-[900px]:pt-20">
          {boards.map(({ board, event }) => (
            <Board key={board.slug} board={board} event={event} />
          ))}
        </div>

        <section aria-labelledby="palette-title" className="mx-auto mt-20 flex max-w-[720px] flex-col items-center px-[30px] text-center min-[900px]:mt-28">
          <h2 id="palette-title" className="orn-under m-0 text-[24px] font-medium tracking-[0.22em] text-olive uppercase min-[900px]:text-[28px]">
            The weekend palette
          </h2>
          <p className="m-0 mt-5 max-w-[500px] text-lg italic">{PALETTE_NOTE}</p>
          <Chips swatches={PALETTE} className="mt-8" />
          <p className="m-0 mt-10 text-lg">
            <span className="font-script text-[28px] text-terracotta">A note on shoes</span>
            <br />
            The old towns are cobbled stone. Block heels, wedges and flats are your friends.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Board({ board, event }: { board: AttireBoard; event: WeddingEvent }) {
  const tone = TONE[event.tone];
  return (
    <section id={board.slug} aria-labelledby={`${board.slug}-title`} className="scroll-mt-36 min-[1024px]:scroll-mt-44">
      {/* An open passport: the illustration on the left page, the notes on the right. */}
      <div className="grid gap-3 min-[900px]:grid-cols-2 min-[900px]:gap-0">
        <div className="passport-page gilt-edge edge-left relative flex flex-col items-center px-8 pt-10 pb-24 text-center min-[900px]:pb-28 min-[900px]:rounded-l-[10px] min-[900px]:px-12 min-[900px]:pt-14">
          {/* the spine shadow */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-8 bg-[linear-gradient(270deg,rgba(49,24,28,0.14),transparent)] min-[900px]:block" />
          <p className="m-0 text-[12px] tracking-[0.32em] uppercase" style={{ color: tone }}>
            {`Chapter ${event.numeral} · ${event.title}`}
          </p>
          <p className="m-0 mt-1 font-script text-[44px] leading-tight text-terracotta min-[900px]:text-[52px]">{event.day}</p>
          <Stamp
            event={event}
            className={`absolute right-8 bottom-7 h-auto rotate-[8deg] opacity-80 min-[900px]:right-10 min-[900px]:bottom-9 ${event.stamp === "round" ? "w-[64px] min-[900px]:w-[84px]" : "w-[84px] min-[900px]:w-[108px]"}`}
          />
          {/* The two hangers side by side, as on a sketchbook page */}
          <div className="mt-6 grid w-full grid-cols-2 items-start gap-2 min-[900px]:my-auto min-[900px]:pt-6">
            <Painted look={board.her} caption="For her" />
            <Painted look={board.him} caption="For him" />
          </div>
        </div>

        <div className="passport-page gilt-edge relative flex flex-col px-8 pt-10 pb-9 min-[900px]:rounded-r-[10px] min-[900px]:px-12 min-[900px]:pt-14">
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-8 bg-[linear-gradient(90deg,rgba(49,24,28,0.16),transparent)] min-[900px]:block" />
          <div className="flex items-baseline justify-between border-b border-[var(--gilt)] pb-1.5">
            <span className="text-[11px] font-semibold tracking-[0.24em] uppercase">Dress code</span>
            <span className="text-[11px] tracking-[0.16em] text-[#8a6a34]">{`Nº ${event.numeral}`}</span>
          </div>
          <h2 id={`${board.slug}-title`} className="m-0 mt-5 font-script text-[46px] leading-[1.05] font-normal text-oxblood min-[900px]:text-[56px]">
            {event.dress}
          </h2>
          <p className="m-0 mt-2 text-lg italic">{board.description}</p>
          <p className={`m-0 mt-1 ${label}`}>{`${event.when} · ${event.venue}, ${event.place}`}</p>

          <div className="mt-7 grid gap-6 min-[520px]:grid-cols-2">
            <Looks title="For her" look={board.her} />
            <Looks title="For him" look={board.him} />
          </div>

          <div className="mt-8 border-t border-[var(--gilt-soft)] pt-5">
            <p className={`m-0 ${label}`}>Colour inspiration</p>
            <Chips swatches={board.palette} className="mt-3" small />
          </div>

          <div className="mt-auto pt-8">
            <div className="guilloche" aria-hidden="true" />
            <Link
              href={`/weekend/${event.slug}`}
              className="mt-3 flex min-h-11 items-center gap-2 font-script text-[26px] text-terracotta no-underline hover:text-terracotta"
            >
              {`The ${event.slug === "wedding" ? "wedding" : event.title.toLowerCase()}`}
              <span aria-hidden="true" className="font-serif text-lg">
                →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Painted({ look, caption }: { look: Look; caption: string }) {
  return (
    <figure className="m-0 flex flex-col items-center">
      <Image
        src={look.image}
        alt={look.alt}
        width={LOOK_SIZE.w}
        height={LOOK_SIZE.h}
        sizes="(min-width: 1120px) 260px, (min-width: 900px) 22vw, 45vw"
        className="on-paper h-auto w-full max-w-[300px]"
      />
      <figcaption className="-mt-1 font-script text-[26px] leading-none text-terracotta min-[900px]:text-[30px]">{caption}</figcaption>
    </figure>
  );
}

function Looks({ title, look }: { title: string; look: Look }) {
  return (
    <div>
      <p className={`m-0 ${label}`}>{title}</p>
      <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
        {look.items.map((item) => (
          <li key={item} className="flex gap-2.5 text-[17px] leading-snug">
            <span aria-hidden="true" className="mt-[0.55em] size-[5px] shrink-0 rotate-45 bg-gold" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chips({ swatches, className = "", small = false }: { swatches: Swatch[]; className?: string; small?: boolean }) {
  return (
    <ul aria-label="Palette" className={`m-0 grid w-full list-none grid-cols-5 gap-2 p-0 min-[900px]:gap-3 ${className}`}>
      {swatches.map((swatch) => (
        <li key={swatch.name} className="flex flex-col items-center gap-1.5 text-center">
          <span className={`fabric-chip block w-full ${small ? "h-10" : "h-16"}`} style={{ "--c": swatch.hex } as React.CSSProperties} />
          <span className="text-[13px] leading-tight min-[900px]:text-sm">{swatch.name}</span>
        </li>
      ))}
    </ul>
  );
}
