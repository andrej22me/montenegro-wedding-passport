import Link from "next/link";
import RsvpShell from "@/components/RsvpShell";
import { CONTACT } from "@/data/weddingData";

export default function FlightNotFound() {
  return (
    <RsvpShell>
      <div className="flex flex-col items-center gap-3 pt-12 text-center">
        <h1 className="m-0 font-script text-[46px] leading-[1.1] font-normal text-terracotta">We couldn&apos;t find that link.</h1>
        <a href={`mailto:${CONTACT.email}`} className="text-lg">
          Email {CONTACT.person}
        </a>
        <Link href="/weekend" className="inline-flex min-h-11 items-center text-[13px] tracking-[0.2em] text-sea uppercase no-underline hover:text-olive-dark">
          Back to the weekend
        </Link>
      </div>
    </RsvpShell>
  );
}
