import Image from "next/image";
import Link from "next/link";
import Countdown from "@/components/Countdown";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SaveTheDateCard from "@/components/SaveTheDateCard";
import BayJourney from "@/components/bay/BayJourney";
import WaxSeal from "@/components/WaxSeal";
import { PassportEntry } from "@/components/entry/PassportEntry";
import { COUPLE, ENTRY_VISA } from "@/data/weddingData";

const GUIDE_LINKS = [
  { label: "Travel & stay", href: "/guide#travel" },
  { label: "Attire", href: "/attire" },
  { label: "Questions", href: "/guide#questions" },
];

const shell = "mx-auto w-full max-w-[1200px] min-[1024px]:px-12 min-[1296px]:px-0";

export default function HomePage() {
  const [first, second = ""] = COUPLE.names.split(" & ");

  return (
    <>
    <PassportEntry hosts={COUPLE.names} {...ENTRY_VISA} />
    <div id="site" className="flex min-h-dvh flex-col overflow-x-clip text-burgundy">
      <Header />
      <main className="flex-1">
        {/* Hero, mobile and tablet: the save-the-date with the script written on it */}
        <section className="flex flex-col items-center pt-[18px] text-center min-[1024px]:hidden">
          <SaveTheDateCard withText priority sizes="(min-width: 480px) 440px, calc(100vw - 40px)" className="w-[min(calc(100vw-40px),440px)]" />
        </section>
        <section className="flex flex-col items-center gap-[22px] px-10 pt-2 text-center min-[1024px]:hidden">
          <p className="m-0 max-w-[440px] text-[22px] leading-[1.45] text-balance">{COUPLE.invite}</p>
        </section>

        {/* Hero, desktop: text on the left, the card on the right */}
        <section className={`${shell} hidden grid-cols-[minmax(0,1fr)_min(480px,40vw)] items-center gap-[clamp(40px,5vw,72px)] pt-10 min-[1024px]:grid`}>
          <div className="flex flex-col items-start gap-1.5">
            <p className="m-0 mb-1.5 text-sm tracking-[0.32em] text-olive uppercase">The wedding of</p>
            <h1 aria-label={COUPLE.names} className="m-0 font-script text-[clamp(72px,7.2vw,104px)] leading-[1.05] font-normal">
              <span className="write-in" style={{ animationDelay: "0.4s" }} aria-hidden="true">
                {first} <span className="amp text-terracotta">&amp;</span> {second}
              </span>
            </h1>
            <p className="m-0 mt-2 text-[30px]">
              <span className="write-in" style={{ animationDelay: "2.2s", animationDuration: "1.4s" }}>
                {COUPLE.dates}
              </span>
            </p>
            <p className="fade-in m-0 text-sm tracking-[0.32em] text-sea uppercase" style={{ animationDelay: "3.2s" }}>
              {COUPLE.region}
            </p>
            <p className="fade-in m-0 mt-7 max-w-[470px] text-[25px] leading-[1.45]" style={{ animationDelay: "3.6s" }}>
              {COUPLE.invite}
            </p>
            <Link
              href="/rsvp"
              className="fade-in btn btn-outline mt-[30px] h-14 px-10 text-sm tracking-[0.24em] text-burgundy uppercase"
              style={{ animationDelay: "4s" }}
            >
              Kindly RSVP
            </Link>
          </div>
          <SaveTheDateCard priority sizes="480px" className="w-full" />
        </section>

        <section aria-labelledby="weekend-title" className="mt-12 min-[1024px]:mt-16">
          <h2 id="weekend-title" className="orn-under m-0 text-center text-[26px] font-medium tracking-[0.22em] text-olive uppercase min-[900px]:text-[32px]">
            The weekend
          </h2>
          <BayJourney />
        </section>

        {/* The couple: their photo in an arch, a few lines from them and the countdown to the wedding. */}
        <section aria-labelledby="couple-title" className={`${shell} mt-14 grid items-center gap-10 px-6 min-[900px]:mt-20 min-[900px]:grid-cols-[minmax(0,440px)_minmax(0,1fr)] min-[900px]:gap-[clamp(48px,6vw,96px)] min-[900px]:px-12`}>
          <div className="relative mx-auto w-full max-w-[360px] min-[900px]:max-w-none">
            <div className="rounded-t-full border border-gold bg-ivory p-2 shadow-card">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full">
                <Image src={COUPLE.photo} alt={COUPLE.photoAlt} fill sizes="(min-width: 900px) 440px, 360px" className="object-cover object-[50%_70%]" />
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center text-center min-[900px]:items-start min-[900px]:text-left">
            <p className="m-0 text-[13px] tracking-[0.32em] text-olive uppercase">From the journal</p>
            <h2 id="couple-title" className="m-0 mt-2 font-script text-[64px] leading-[1.05] font-normal text-oxblood min-[900px]:text-[84px]">
              {first} <span className="amp text-terracotta">&amp;</span> {second}
            </h2>
            <p className="m-0 mt-4 max-w-[480px] text-[22px] leading-[1.5] italic">{COUPLE.story}</p>
            <div className="orn-over orn-start mt-10 flex w-full flex-col items-center min-[900px]:items-start">
              <p className="m-0 mb-5 font-script text-[30px] text-terracotta">Until we say yes</p>
              <Countdown to={COUPLE.weddingISO} className="min-[900px]:-ml-6" />
            </div>
          </div>
        </section>

        {/* RSVP band in the passport's tooled leather */}
        <section className="leather tooled mt-24 text-cream min-[900px]:mt-28">
          <div
            className="absolute top-[-42px] left-1/2 min-[900px]:top-[-48px]"
            style={{ transform: "translateX(-50%) rotate(-8deg)", filter: "drop-shadow(0 6px 8px rgba(30,20,10,.35))" }}
          >
            <WaxSeal size={84} className="block min-[900px]:hidden" />
            <WaxSeal size={96} className="hidden min-[900px]:block" />
          </div>
          <div className={`${shell} relative flex flex-col items-center gap-1 px-8 pt-16 pb-[60px] text-center min-[900px]:flex-row min-[900px]:justify-between min-[900px]:pt-[72px] min-[900px]:pb-16 min-[900px]:text-left`}>
            <div className="flex flex-col gap-1 min-[900px]:gap-0.5">
              <h2 className="foil-text m-0 text-[30px] font-medium tracking-[0.2em] uppercase min-[900px]:text-4xl min-[900px]:tracking-[0.22em]">Kindly RSVP</h2>
              <p className="m-0 mb-6 font-script text-4xl text-sand min-[900px]:mb-0 min-[900px]:text-[42px]">{COUPLE.replyByScript}</p>
            </div>
            <Link
              href="/rsvp"
              className="btn btn-outline h-14 w-full text-[15px] tracking-[0.22em] text-cream uppercase hover:text-cream min-[900px]:h-[60px] min-[900px]:w-[300px] min-[900px]:tracking-[0.24em]"
            >
              Reply
            </Link>
          </div>
        </section>

        <nav aria-label="Guide" className={`${shell} flex flex-col items-center px-[30px] pt-12 min-[900px]:grid min-[900px]:grid-cols-3 min-[900px]:gap-8 min-[900px]:pt-20`}>
          {GUIDE_LINKS.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={[
                "flex min-h-14 w-full items-center justify-center border-t border-[var(--hairline)] text-[15px] tracking-[0.22em] text-olive uppercase no-underline hover:text-olive-dark",
                index === GUIDE_LINKS.length - 1 ? "border-b min-[900px]:border-b-0" : "",
                "min-[900px]:min-h-[72px] min-[900px]:border-[color-mix(in_srgb,var(--burgundy)_30%,transparent)] min-[900px]:text-base",
              ].join(" ")}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </main>
      <Footer />
    </div>
    </>
  );
}