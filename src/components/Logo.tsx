/**
 * The couple's NS monogram inside the passport cover's scroll cartouche, in antique gold foil.
 * Two alpha masks on one element (see .logo-foil in elegant.css): the cartouche
 * (public/images/elegant/logo/crest-cartouche.svg, 184×250, made by scripts/logo_crest.py)
 * and the oval monogram (ns-logo-mask.png) at 76% of it, the proportions of the cover.
 * `width` is the width of the whole crest.
 */
export default function Logo({ width, className = "" }: { width: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`logo-foil block ${className}`}
      style={{ width, height: Math.round((width * 250) / 184) }}
    />
  );
}
