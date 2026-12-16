import type { Metadata } from "next";
import BayJourney from "@/components/bay/BayJourney";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getContent } from "@/lib/content";

/** Site text comes from the Google Sheet; refresh it every five minutes. */
export const revalidate = 300;

export const metadata: Metadata = { title: "The weekend" };

export default async function WeekendPage({ searchParams }: { searchParams: Promise<{ stop?: string }> }) {
  const { stop } = await searchParams;
  const n = Number(stop);
  const { events } = await getContent();
  const initialStop = Number.isInteger(n) && n >= 1 && n <= events.length ? n - 1 : null;
  return (
    <div className="flex min-h-dvh flex-col text-burgundy">
      <Header />
      <main className="flex-1">
        <h1 className="sr-only">The weekend</h1>
        <BayJourney initialStop={initialStop} events={events} />
      </main>
      <Footer />
    </div>
  );
}
