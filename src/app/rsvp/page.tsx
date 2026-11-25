import { Suspense } from "react";
import type { Metadata } from "next";
import RsvpScreen from "./RsvpScreen";

export const metadata: Metadata = { title: "Will you join us?" };

export default function RsvpPage() {
  return (
    <Suspense>
      <RsvpScreen />
    </Suspense>
  );
}
