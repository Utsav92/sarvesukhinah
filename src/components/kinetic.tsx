import { Fragment } from "react";

/**
 * Kinetic typography: the words of a heading rise into place one after another (CSS only, see "Kinetic type"
 * in globals.css). With `onScroll` they follow the scroll position instead of playing on load. The text stays
 * ordinary text for screen readers, and fully visible where animation is unsupported or switched off.
 */
export function Kinetic({ text, from = 0, onScroll = false, wordClass = "" }: { text: string; from?: number; onScroll?: boolean; wordClass?: string }) {
  const words = text.split(" ").filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className={onScroll ? "kw kw-scroll" : "kw"} style={{ "--i": from + i } as React.CSSProperties}>
            {wordClass ? <span className={wordClass}>{w}</span> : w}
          </span>
        </Fragment>
      ))}
    </>
  );
}
