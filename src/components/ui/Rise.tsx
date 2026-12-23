import type { CSSProperties } from "react";

/** The section headings' colour, at a point from 0 to 1 along the line. */
const hue = (t: number) =>
  t < 0.5
    ? `color-mix(in srgb, var(--hue-2) ${Math.round(t * 200)}%, var(--hue-1))`
    : `color-mix(in srgb, var(--hue-3) ${Math.round((t - 0.5) * 200)}%, var(--hue-2))`;

/**
 * Heading text whose letters come up one after another as the page scrolls.
 * With `tint`, each letter then fills with its share of the section colours.
 */
export default function Rise({ children, tint }: { children: string; tint?: boolean }) {
  const words = children.split(" ");
  const starts = words.map((_, w) => words.slice(0, w).join(" ").length + (w ? 1 : 0));
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="letters" data-tint={tint || undefined} aria-hidden>
        {words.map((word, w) => (
          <span className="word" key={w}>
            {[...word].map((c, i) => {
              const at = (starts[w]! + i) / children.length;
              return <span className="letter" key={i} style={{ "--p": at.toFixed(3), ...(tint && { "--from": hue(at), "--to": hue(at + 1 / children.length) }) } as CSSProperties}>{c}</span>;
            })}
          </span>
        )).flatMap((el, w) => (w ? [" ", el] : [el]))}
      </span>
    </>
  );
}
