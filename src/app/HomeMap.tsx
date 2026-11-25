"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const WeekendMap = dynamic(() => import("./weekend/WeekendMap"), { ssr: false, loading: () => null });

/** Loads the map (and its large coastline data) only once it scrolls into view, so the intro flight is seen. */
export default function HomeMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShow(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="h-[660px] min-[900px]:h-[720px]">
      {show ? <WeekendMap initialStop={null} embedded /> : null}
    </div>
  );
}
