/**
 * Couple names in the script face with a proper ampersand: Pinyon Script's own
 * "&" is a narrow glyph that reads as clipped, so it is set in Cormorant italic.
 */
export function Amp({ text }: { text: string }) {
  const parts = text.split("&");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="amp">&amp;</span>}
          {p}
        </span>
      ))}
    </>
  );
}
