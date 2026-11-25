"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import s from "./PassportEntry.module.css";

/**
 * Passport entry (Ivana's version, "Entry, passport" board on the Elegant B page).
 * Full-screen overlay on "/", once per session. Markup, copy and motion follow
 * reference/EnterB.prototype.html. Fonts come from --font-cottage and --font-cottage-script.
 */

const SESSION_KEY = "ns-intro";

type Props = {
  hosts?: string; // "Nicole & Scott"
  destination?: string; // "Bay of Kotor, Montenegro"
  arrival?: string; // "5 Aug 2027"
  departure?: string; // "8 Aug 2027"
};

export function PassportEntry({
  hosts = "Nicole & Scott",
  destination = "Bay of Kotor, Montenegro",
  arrival = "5 Aug 2027",
  departure = "8 Aug 2027",
}: Props) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const finish = (instant: boolean) => {
    try {
      sessionStorage.setItem(SESSION_KEY, "seen");
    } catch {}
    const done = () => {
      setGone(true);
      document.documentElement.dataset.intro = "seen";
      document.body.style.overflow = "";
      document.getElementById("site")?.removeAttribute("inert");
      document.querySelector<HTMLElement>("[data-home-link]")?.focus();
    };
    if (instant) done();
    else {
      setLeaving(true);
      window.setTimeout(done, 500);
    }
  };

  useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") {
      setGone(true);
      return;
    }
    document.body.style.overflow = "hidden";
    document.getElementById("site")?.setAttribute("inert", "");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  const o = open ? s.isOpen : "";

  return (
    <div
      ref={rootRef}
      className={`passport-intro ${s.root} ${leaving ? s.leaving : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome"
    >
      <p className={s.kicker}>YOU ARE INVITED TO</p>
      <p className={s.place}>Montenegro</p>

      <div className={s.stage}>
        <div className={`${s.book} ${o}`}>
          {/* right page: entry visa */}
          <div className={s.page}>
            <div className={s.hatch} aria-hidden="true" />
            <div className={s.visa}>
              <div className={s.visaHead}>
                <span className={s.visaTitle}>ENTRY VISA</span>
                <span className={s.visaNo}>Nº 050827</span>
              </div>
              <div className={s.fields}>
                <div className={s.field}>
                  <span className={s.label}>HOSTS</span>
                  <span className={s.hosts}>{hosts}</span>
                </div>
                <div className={s.field}>
                  <span className={s.label}>DESTINATION</span>
                  <span className={s.value}>{destination}</span>
                </div>
              </div>
              <div className={s.dates}>
                <div className={s.field}>
                  <span className={s.label}>ARRIVAL</span>
                  <span className={s.value}>{arrival}</span>
                </div>
                <div className={s.field}>
                  <span className={s.label}>DEPARTURE</span>
                  <span className={s.value}>{departure}</span>
                </div>
              </div>
              <div className={s.mrz} aria-hidden="true">
                P&lt;MNE&lt;NICOLE&lt;&lt;SCOTT&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
                <br />
                050827&lt;BAY&lt;OF&lt;MONTENEGRO&lt;&lt;&lt;&lt;&lt;&lt;
              </div>
            </div>
          </div>

          {/* cover: front artwork, back is the invitation */}
          <div className={s.cover}>
            <div className={`${s.face} ${s.front}`}>
              <Image src="/images/elegant/entry/passport-cover.png" alt="" fill sizes="(min-width: 1024px) 440px, 300px" priority className={s.coverImg} />
              <div className={s.spine} aria-hidden="true" />
            </div>
            <div className={`${s.face} ${s.back}`}>
              <div className={s.backInner}>
                <Image src="/images/elegant/entry/ns-logo.png" alt="Nicole and Scott" width={52} height={70} className={s.logo} />
                <p className={s.invite}>
                  Together with their families, <br />
                  Nicole and Scott request the pleasure of your company on the Adriatic coast.
                </p>
              </div>
            </div>
            {!open && (
              <button type="button" className={s.coverBtn} aria-label="Open the passport" onClick={() => setOpen(true)} />
            )}
          </div>
        </div>
      </div>

      <div className={s.below}>
        <p className={`${s.hint} ${o}`} aria-hidden={open}>
          Tap to open
        </p>
        <div className={`${s.after} ${o}`} aria-hidden={!open}>
          <p className={s.welcome}>Welcome aboard</p>
          <button type="button" className={s.enter} onClick={() => finish(false)} tabIndex={open ? 0 : -1}>
            ENTER
          </button>
        </div>
      </div>

      <a
        href="/?skip"
        className={s.skip}
        onClick={(e) => {
          e.preventDefault();
          finish(true);
        }}
      >
        SKIP TO THE SITE
      </a>
    </div>
  );
}
