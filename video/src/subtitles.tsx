import captions from "./captions.json";
import { At, C, SANS, useNow } from "./base";

/** One line at a time. The word that is being said lights up. */
export const Subtitles = () => {
  const now = useNow();
  const i = captions.findIndex((line, n) => now >= line[0].s - 0.12 && now < Math.min((captions[n + 1]?.[0].s ?? 1e9) - 0.12, line.at(-1)!.e + 0.7));
  if (i < 0) return null;
  const line = captions[i]; const said = line.filter((w) => now >= w.s - 0.04).length - 1;
  return (
    <At x={0} y={962} w={1920} style={{ display: "flex", justifyContent: "center" }}>
      <div style={{ background: C.plum, borderRadius: 20, padding: "19px 32px 9px", font: `600 46px ${SANS}`, lineHeight: 1.2, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(23,35,28,.25)" }}>
        {line.map((w, n) => <span key={n} style={{ color: n === said ? C.marigold : "#fff", marginRight: n < line.length - 1 ? "0.26em" : 0 }}>{w.w}</span>)}
      </div>
    </At>
  );
};
