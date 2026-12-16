import Link from "next/link";
import Logo from "@/components/Logo";
import { CONTACT, FOOTER_LINE } from "@/data/weddingData";

export default function Footer({ line = FOOTER_LINE }: { line?: string }) {
  return (
    <footer className="mt-auto flex flex-col items-center gap-1.5 px-[30px] pt-12 pb-10 text-center text-burgundy min-[1024px]:gap-2 min-[1024px]:py-14">
      {/* the foot of the visa page: guilloche and a machine-readable line */}
      <div className="guilloche mb-8 w-full max-w-[560px]" aria-hidden="true" />
      <Logo width={72} className="mb-0.5 min-[1024px]:hidden" />
      <Logo width={80} className="max-[1023px]:hidden" />
      <p className="m-0 text-xs tracking-[0.22em] text-sea uppercase min-[1024px]:tracking-[0.24em]">{line}</p>
      <a href={`mailto:${CONTACT.email}`} className="text-[17px] min-[1024px]:text-lg">
        {CONTACT.email}
      </a>
      <p aria-hidden="true" className="m-0 mt-6 font-mono text-[10px] tracking-[0.14em] break-all text-burgundy/45 min-[1024px]:text-[11px]">
        P&lt;MNE&lt;NICOLE&lt;&lt;SCOTT&lt;&lt;&lt;&lt;050827&lt;BAY&lt;OF&lt;KOTOR&lt;&lt;&lt;
      </p>
      <p className="m-0 mt-4 flex gap-4 text-[10px] tracking-[0.16em] text-sea/60 uppercase">
        <a href="/?passport" className="no-underline hover:text-olive-dark">
          Open the passport again
        </a>
        <Link href="/credits" className="no-underline hover:text-olive-dark">
          Credits
        </Link>
        <a href="https://www.openstreetmap.org/copyright" className="no-underline hover:text-olive-dark">
          © OpenStreetMap
        </a>
      </p>
    </footer>
  );
}
