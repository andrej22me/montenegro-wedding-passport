import Image from "next/image";
import { COUPLE, SAVE_THE_DATE } from "@/data/weddingData";
import { Amp } from "@/components/Amp";

/**
 * The save-the-date painting with the boat and gulls. Sizes are fractions of the card width
 * (designed at 350px with text, 480px without), so it scales with its container.
 */
export default function SaveTheDateCard({
  withText = false,
  priority = false,
  sizes,
  className = "",
}: {
  withText?: boolean;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`std-card ${className}`}>
      <Image src={SAVE_THE_DATE.card} alt={SAVE_THE_DATE.alt} width={480} height={672} priority={priority} sizes={sizes} className="block h-full w-full" />
      <div className="std-gull g1" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SAVE_THE_DATE.gull} alt="" width={70} height={59} />
      </div>
      <div className="std-gull g2" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SAVE_THE_DATE.gull} alt="" width={70} height={59} />
      </div>
      <div className="std-boat" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SAVE_THE_DATE.boat} alt="" width={309} height={93} />
      </div>
      {withText ? (
        <>
          <h1 className="std-names m-0 font-script text-script-red">
            <span className="write-in" style={{ animationDelay: "0.5s" }}>
              <Amp text={COUPLE.names} />
            </span>
          </h1>
          <p className="std-date m-0 font-script text-script-red">
            <span className="write-in" style={{ animationDelay: "2.4s", animationDuration: "1.6s" }}>
              {COUPLE.dates}
            </span>
          </p>
          <p className="std-place fade-in m-0 font-script text-script-red" style={{ animationDelay: "3.8s" }}>
            {COUPLE.place}
          </p>
        </>
      ) : null}
    </div>
  );
}
