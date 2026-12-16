"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import s from "./PassportEntry.module.css";
import { Amp } from "@/components/Amp";
import { BOX, CARTOUCHE, Cartouche, Divider, Frame, GoldDefs, Guilloche, Rule } from "./Heirloom";

/**
 * Passport entry (Ivana's version, "Entry, passport" board on the Elegant B page).
 * Full-screen overlay on "/", shown once per browser (/?passport shows it again). Markup, copy and motion follow
 * reference/EnterB.prototype.html. Fonts come from --font-serif and --font-script.
 */

const SESSION_KEY = "ns-intro";

/** The couple's illustrated portrait for the data page (4:5, figures centred). Null shows an engraved cameo. */
const PORTRAIT: string | null = "/images/elegant/entry/portrait.webp";

const VIEW = `0 0 ${BOX.W} ${BOX.H}`;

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
      localStorage.setItem(SESSION_KEY, "seen");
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
          {/* right page: the data page, guilloche ground and a gold frame */}
          <div className={s.page}>
            <svg className={s.art} viewBox={VIEW} aria-hidden="true">
              <GoldDefs id="pg" />
              <g opacity="0.3">
                <Guilloche paint="url(#pg-ink)" />
              </g>
              <Frame inset={8} paint="url(#pg-ink)" sw={0.8} />
            </svg>
            <div className={s.visa}>
              <div className={s.visaHead}>
                <span className={s.visaTitle}>ENTRY VISA</span>
                <span className={s.visaNo}>Nº 050827</span>
              </div>
              <div className={s.idRow}>
                <div className={s.portraitWrap}>
                  <svg className={s.portraitFrame} viewBox={`${-CARTOUCHE.w / 2} ${-CARTOUCHE.h / 2} ${CARTOUCHE.w} ${CARTOUCHE.h}`} aria-hidden="true">
                    <GoldDefs id="pf" />
                    <Cartouche cx={0} cy={0} k={1} paint="url(#pf-ink)" />
                  </svg>
                <div className={s.portrait}>
                  {PORTRAIT ? (
                    <Image src={PORTRAIT} alt={`Illustrated portrait of ${hosts}`} fill sizes="(min-width: 1024px) 280px, 200px" className={s.portraitImg} />
                  ) : (
                    <span className={s.cameo} aria-hidden="true" />
                  )}
                </div>
                </div>
                <div className={s.fields}>
                  <div className={s.field}>
                    <span className={s.label}>HOSTS</span>
                    <span className={s.hosts}><Amp text={hosts} /></span>
                  </div>
                  <div className={s.field}>
                    <span className={s.label}>DESTINATION</span>
                    <span className={s.value}>{destination}</span>
                  </div>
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

          {/* cover: tooled leather front, the invitation on its inside */}
          <div className={s.cover}>
            <div className={`${s.face} ${s.front}`}>
              <svg className={s.art} viewBox={VIEW} role="img" aria-label={`Wedding passport, ${hosts}, Montenegro, August 2027`}>
                <GoldDefs id="cv" />
                <g filter="url(#cv-tool)" fill="url(#cv-foil)">
                  <Frame inset={11} paint="url(#cv-foil)" />
                  <text x="124" y="48" textAnchor="middle" className={s.svgScript} fontSize="17">The Wedding</text>
                  <text x="124" y="72" textAnchor="middle" className={s.svgCaps} fontSize="19" letterSpacing="4">PASSPORT</text>
                  <Rule cx={124} y={84} w={56} paint="url(#cv-foil)" />
                  <Cartouche cx={124} cy={153} k={0.47} paint="url(#cv-foil)" rings={false} />
                  <text x="124" y="234" textAnchor="middle" className={s.svgScript} fontSize="23">
                    {hosts.split("&").map((p, i) => (
                      <tspan key={i}>
                        {i > 0 && <tspan className="amp">&amp;</tspan>}
                        {p}
                      </tspan>
                    ))}
                  </text>
                  <Rule cx={124} y={248} w={44} paint="url(#cv-foil)" />
                  <text x="124" y="266" textAnchor="middle" className={s.svgCaps} fontSize="8" letterSpacing="2.6">MONTENEGRO · MMXXVII</text>
                </g>
              </svg>
              <span className={`${s.mono} ${s.monoCover}`} aria-hidden="true" />
              <div className={s.spine} aria-hidden="true" />
            </div>
            <div className={`${s.face} ${s.back}`}>
              <svg className={s.art} viewBox={VIEW} aria-hidden="true">
                <GoldDefs id="bk" />
                <Frame inset={10} paint="url(#bk-ink)" sw={0.8} />
              </svg>
              <div className={s.backInner}>
                <Divider className={s.divider} />
                <p className={s.invite}>
                  Together with their families, <br />
                  Nicole and Scott request the pleasure of your company on the Adriatic coast.
                </p>
                <Divider className={s.divider} />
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
