/** The couple's oval NS logo, drawn in currentColor through an alpha mask (public/images/elegant/logo/ns-logo-mask.png, 520×700). */
export default function Logo({ width, className = "" }: { width: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`logo-mask block ${className}`}
      style={{ width, height: Math.round((width * 700) / 520) }}
    />
  );
}
