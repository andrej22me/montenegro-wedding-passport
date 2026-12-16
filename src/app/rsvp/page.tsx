import { Suspense } from "react";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import RsvpScreen from "./RsvpScreen";

/** Site text comes from the Google Sheet; refresh it every five minutes. */
export const revalidate = 300;

export const metadata: Metadata = { title: "Will you join us?" };

export default async function RsvpPage() {
  const content = await getContent();
  return (
    <Suspense>
      <RsvpScreen events={content.events} replyByScript={content.replyByScript} />
    </Suspense>
  );
}
