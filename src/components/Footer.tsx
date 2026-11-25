import Link from "next/link";
import Logo from "@/components/Logo";
import { CONTACT, FOOTER_LINE } from "@/data/weddingData";

export default function Footer({ line = FOOTER_LINE }: { line?: string }) {
  return (
    <footer className="mt-auto flex flex-col items-center gap-1.5 px-[30px] pt-12 pb-10 text-center text-burgundy min-[1024px]:gap-2 min-[1024px]:py-14">
      <Logo width={58} className="mb-0.5 min-[1024px]:hidden" />
      <Logo width={64} className="max-[1023px]:hidden" />
      <p className="m-0 text-xs tracking-[0.22em] text-sea uppercase min-[1024px]:tracking-[0.24em]">{line}</p>
      <a href={`mailto:${CONTACT.email}`} className="text-[17px] min-[1024px]:text-lg">
        {CONTACT.email}
      </a>
      <p className="m-0 mt-5 flex gap-4 text-[10px] tracking-[0.16em] text-sea/60 uppercase">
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
