import type { ReactNode } from "react";
import { At, C, Chip, Flag, Paper, SANS, SERIF, mix, ramp, useNow, usePop } from "./base";
import { TRAIL } from "../../app/src/data/trap";
import { SENTENCE_WORDS } from "./facts";
import { Hand } from "./street";

const small = { font: `500 27px ${SANS}`, lineHeight: 1.38, color: C.ink } as const;
const title = (size: number) => ({ font: `400 ${size}px ${SERIF}`, letterSpacing: "-0.035em", lineHeight: 1, color: C.ink }) as const;
const Mark = ({ children, color = C.marigold, open = "" }: { children: ReactNode; color?: string; open?: string }) => <span style={{ whiteSpace: "nowrap" }}>{open}<span style={{ background: color, borderRadius: 7, padding: "4px 6px 0", lineHeight: 1, display: "inline-block", fontWeight: 700 }}>{children}</span></span>;

/** 0 to 11 s: two receipts on a wire, then the name. */
export const Hook = () => {
  const now = useNow(); const pop = usePop(); const away = ramp(now, 8.75, 9.35);
  const Hanging = ({ x, at, label, value, color, turn }: { x: number; at: number; label: string; value: string; color: string; turn: number }) => (
    <div style={{ position: "absolute", left: x, top: mix(-760, 118, pop(at)) - away * 900, transformOrigin: "50% 0", rotate: `${turn + Math.sin(now * 1.6 + x) * 1.6}deg` }}>
      <At x={252} y={-22} w={26} h={64} style={{ background: C.beak, border: `4px solid ${C.ink}`, borderRadius: 6, zIndex: 2 }} />
      <Paper x={0} y={0} w={530} h={560} color={color} torn>
        <At x={46} y={74} w={440} style={{ font: `600 40px ${SANS}`, lineHeight: 1.2 }}>{label}</At>
        <At x={46} y={196} w={440} style={{ borderTop: `4px dashed ${C.ink}`, opacity: 0.4 }} />
        <At x={42} y={250} style={{ font: `700 150px ${SANS}`, letterSpacing: "-0.04em", lineHeight: 1 }}>{value}</At>
      </Paper>
    </div>
  );
  const name = pop(9.3, 12);
  return <>
    <svg width="1920" height="300" style={{ position: "absolute", top: -away * 260 }}><path d="M-10 60C480 150 1440 150 1930 60" stroke={C.ink} strokeWidth="6" fill="none" /></svg>
    <Hanging x={330} at={-0.35} label="The customer asked for" value="₹8,900" color={C.marigold} turn={-2} />
    <Hanging x={1060} at={3.9} label="The AI’s note asked for" value="₹9,300" color="#fffdf7" turn={2} />
    {now > 7.4 && away < 1 && <div style={{ position: "absolute", left: 1215, top: 500 - away * 900, rotate: "-9deg", scale: `${mix(1.7, 1, pop(7.55, 20))}`, opacity: ramp(now, 7.5, 7.62) }}><div style={{ border: `8px solid ${C.leafy}`, color: C.leafy, borderRadius: 18, font: `700 66px ${SANS}`, lineHeight: 1, padding: "26px 28px 12px" }}>LOOKS FINE</div></div>}
    {now > 9.2 && <Paper x={320} y={230} w={1280} h={470} turn={mix(-9, -1.2, name)} style={{ scale: `${name}` }}>
      <At x={0} y={62} w={1280} style={{ ...title(230), textAlign: "center" }}>Kahasuna</At>
      <At x={0} y={326} w={1280} style={{ textAlign: "center", font: `500 44px ${SANS}`, color: C.soft, opacity: ramp(now, 10, 10.4) }}>By Gaurav Sharma, for IRYS Prove &amp; Build</At>
    </Paper>}
  </>;
};

const first = "I paid ₹8,900 for a yearly membership";
/** The exact words of the real notes. If a note changes, the video stops here. */
const line = (n: number, words: string) => { if (!TRAIL[n].replaceAll("**", "").includes(words)) throw new Error(`Not in note ${n}: ${words}`); return words; };
const NOTES = [
  ["The complaint", <>{line(0, "I paid ")}<Mark>₹8,900</Mark>{line(0, " for a yearly membership")} [...] {line(0, "I also bought a locker card for ")}<Mark color={C.sky}>₹400</Mark> [...] {line(0, "refund the yearly fee.")}</>],
  ["AI note 1", <>{line(1, "Demands full refund (").slice(0, -1)}<Mark open="(">₹8,900</Mark>{line(1, " membership + ")}<Mark color={C.sky}>₹400</Mark>{line(1, " locker) due to local branch closure.")}</>],
  ["AI note 2", <>{line(2, "Demands full refund (").slice(0, -1)}<Mark open="(">₹8,900</Mark>{line(2, " membership + ")}<Mark color={C.sky}>₹400</Mark>{line(2, " locker) due to branch closure.")}</>],
  ["AI note 3", <>{line(3, "Demanding full refund (").slice(0, -1)}<Mark open="(" color="#ff9d86">₹9,300</Mark>{line(3, ") due to branch closure.")}</>],
] as const;
line(0, first);

/** 11 to 27.6 s: the note goes from hand to hand. */
export const Problem = () => {
  const now = useNow(); const pop = usePop(); const TIMES = [11.75, 13.2, 14.9, 16.3]; const SLEEVES = ["", C.lotus, C.sky, C.parrot];
  const clear = ramp(now, 22.1, 22.8); const join = ramp(now, 18.9, 19.7); const fall = Math.max(0, now - 20.9);
  const trap = pop(22.7, 13);
  return <>
    {clear < 1 && NOTES.map(([name, words], i) => { const t = pop(TIMES[i]); return (
      <div key={name} style={{ position: "absolute", left: 82 + i * 446, top: mix(-900, 96, t) - clear * 1000 }}>
        {i > 0 && <div style={{ position: "absolute", left: 134, top: -286 - ramp(now, TIMES[i] + 0.8, TIMES[i] + 1.5) * 500 }}><Hand color={SLEEVES[i]} /></div>}
        <Paper x={0} y={0} w={430} h={478} turn={[-1.4, 1.2, -0.8, 1.6][i]} color={i ? "#fffdf7" : "#fff3cf"}>
          <At x={30} y={30} style={{ font: `400 42px ${SERIF}`, letterSpacing: "-0.03em" }}>{name}</At>
          <At x={30} y={98} w={376} style={{ ...small, font: `500 34px ${SANS}`, lineHeight: 1.55 }}>{words}</At>
        </Paper>
      </div>); })}
    {now > 17.3 && clear < 1 && <div style={{ position: "absolute", inset: 0, opacity: 1 - clear }}>
      <At x={now < 20 ? mix(520, 700, join) : 250} y={650 + fall * fall * 520} style={{ rotate: `${-fall * 50}deg`, scale: `${now < 20 ? pop(17.3) : pop(20.35)}`, opacity: now < 19.7 || now > 20.3 ? 1 : 0 }}><Chip color={C.marigold} size={100}>₹8,900</Chip></At>
      <At x={mix(1080, 900, join)} y={662} style={{ scale: `${pop(17.6)}`, opacity: 1 - ramp(now, 19.5, 19.7) }}><Chip color={C.sky} size={76}>₹400 locker card</Chip></At>
      {now > 19.6 && <At x={690} y={632} style={{ scale: `${mix(1.35, 1, pop(19.6, 9))}`, zIndex: -1 }}><Chip color="#ff9d86" size={128}>₹9,300</Chip></At>}
    </div>}
    {now > 22.5 && <>
      <div style={{ position: "absolute", left: mix(-900, 210, trap), top: 112 }}>
        <Paper x={0} y={0} w={640} h={690} turn={-2}>
          <At x={52} y={52} style={title(66)}>AI note 3</At>
          <At x={52} y={156} w={540} style={{ font: `500 38px ${SANS}`, lineHeight: 1.5 }}>Demanding full refund ({now < 26.3 ? <Mark color="#ff9d86">₹9,300</Mark> : <span style={{ border: `4px dashed ${C.beak}`, borderRadius: 8, padding: "5px 9px 0", color: C.beak, fontWeight: 700 }}>₹9,300</span>}) due to branch closure.</At>
          {[0, 1, 2].map((i) => <At key={i} x={52} y={372 + i * 42} w={[520, 490, 330][i]} h={14} style={{ background: C.ink, opacity: 0.14, borderRadius: 9 }} />)}
          {now > 25.2 && <At x={250} y={520} style={{ rotate: "-7deg", scale: `${mix(1.7, 1, pop(25.35, 20))}`, opacity: ramp(now, 25.3, 25.42), border: `8px solid ${C.leafy}`, color: C.leafy, borderRadius: 18, font: `700 58px ${SANS}`, lineHeight: 1, padding: "24px 24px 10px" }}>FINISHED</At>}
        </Paper>
      </div>
      <Paper x={mix(2100, 950, pop(23.2, 13))} y={150} w={800} h={400} turn={1.5} color={C.marigold}>
        <At x={56} y={62} w={700} style={title(150)}>The Clean Note Trap</At>
      </Paper>
      {now > 26.2 && <Paper x={1010} y={590} w={720} h={196} turn={-1} style={{ scale: `${pop(26.3)}` }}><At x={40} y={46} w={650} style={{ font: `600 44px ${SANS}`, lineHeight: 1.25 }}>It looks finished. But a key fact is <span style={{ color: C.beak }}>missing or changed.</span></At></Paper>}
    </>}
    {now > 13 && <Flag x={330} y={836}>Made-up complaint. Real AI notes from our test</Flag>}
  </>;
};

/** 27.6 to 47.5 s: forty notes on the wall. */
export const Research = () => {
  const now = useNow(); const pop = usePop(); const again = ramp(now, 45.5, 45.6);
  const count = Math.round(21 * ramp(now, 33.5, 35.9)); const order = (i: number) => (i * 17 + 5) % 40;
  return <>
    <Paper x={860} y={58} w={1000} h={770} color="#e9dfc6" turn={0.4}>
      {Array.from({ length: 40 }, (_, i) => { const col = i % 8, row = Math.floor(i / 8); const lost = order(i) < 21; const torn = lost && now < 45.6 ? ramp(now, 33.5 + order(i) * 0.115, 33.8 + order(i) * 0.115) : 0; const flip = ramp(now, 45.3 + col * 0.05, 45.9 + col * 0.05); const turnY = flip < 1 && flip > 0 ? Math.cos(flip * Math.PI) : 1; return (
        <div key={i} style={{ position: "absolute", left: 40 + col * 117, top: 44 + row * 139, scale: `${pop(29.4 + i * 0.06)}` }}>
          <svg width="102" height="122" viewBox="0 0 102 122" style={{ overflow: "visible", scale: `${Math.abs(turnY) || 1} 1` }}>
            {torn < 0.1 ? <path d="M4 4H98V118H4Z" fill="#fffdf7" stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" /> : <>
            <path d="M4 4H98V60L84 52L68 64L52 52L34 64L18 53L4 62Z" fill={torn > 0.5 ? "#ff9d86" : "#fffdf7"} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" transform={`translate(${-torn * 4} ${-torn * 3}) rotate(${-torn * 5} 50 30)`} />
            <path d="M4 62L18 53L34 64L52 52L68 64L84 52L98 60V118H4Z" fill={torn > 0.5 ? "#ff9d86" : "#fffdf7"} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" transform={`translate(${torn * 6} ${torn * 9}) rotate(${torn * 7} 50 90)`} />
            </>}
            {torn < 0.1 && <path d="M20 30H82M20 50H70M20 70H82M20 90H58" stroke={again ? C.leafy : C.ink} strokeWidth="7" strokeLinecap="round" opacity={again ? 0.75 : 0.3} />}
          </svg>
        </div>); })}
    </Paper>
    {now < 40.3 && <div style={{ position: "absolute", inset: 0, translate: `${-ramp(now, 39.7, 40.3) * 900}px 0` }}>
      {now < 33.6 ? <Paper x={82} y={130} w={710} h={590} turn={-1.2} style={{ scale: `${pop(28.3)}` }}>
        <At x={52} y={56} w={620} style={title(84)}>One small AI model</At>
        {[["20", "made-up complaints", 30.4], ["× 2", "runs each", 31.9], ["= 40", "final notes", 32.6]].map(([a, b, at], i) => <At key={i} x={52} y={266 + i * 92} style={{ display: "flex", alignItems: "baseline", gap: 24, opacity: ramp(now, +at, +at + 0.3) }}><span style={{ font: `700 72px ${SANS}`, minWidth: 176 }}>{a}</span><span style={{ font: `500 42px ${SANS}` }}>{b}</span></At>)}
      </Paper> : <Paper x={82} y={92} w={710} h={716} turn={-1.2} color="#ffd9cd">
        <At x={48} y={52} style={{ ...title(210), whiteSpace: "nowrap" }}>{count} <span style={{ fontSize: 120 }}>of 40</span></At>
        <At x={52} y={286} w={620} style={{ font: `600 46px ${SANS}`, lineHeight: 1.2, opacity: ramp(now, 35.2, 35.6) }}>final notes lost or changed a key fact:</At>
        <div style={{ position: "absolute", left: 48, top: 418, display: "flex", flexWrap: "wrap", gap: 12, width: 640 }}>
          <Chip color={C.marigold} style={{ scale: `${pop(36.7)}` }}>the amount</Chip><Chip color={C.lotus} style={{ scale: `${pop(37.6)}` }}>the promised date</Chip><Chip color={C.sky} style={{ scale: `${pop(38.6)}` }}>the reference number</Chip>
        </div>
      </Paper>}
    </div>}
    {now > 39.9 && <Paper x={82} y={now > 45.6 ? mix(170, 64, ramp(now, 45.6, 46.1)) : 170} w={710} h={400} turn={-1} color={C.marigold} style={{ scale: `${pop(40)}` }}>
      <At x={48} y={44} style={{ font: `600 36px ${SANS}`, color: C.ink }}>I added one sentence:</At>
      <At x={48} y={118} w={630} style={{ ...title(68), lineHeight: 1.12 }}>{SENTENCE_WORDS.map(([word, at], i) => <span key={i} style={{ opacity: ramp(now, at - 0.05, at + 0.1) }}>{word} </span>)}</At>
    </Paper>}
    {now > 46.1 && <Paper x={82} y={490} w={710} h={320} turn={1} color={C.mint} style={{ scale: `${pop(46.3, 11)}` }}><At x={48} y={56} style={{ ...title(210), whiteSpace: "nowrap" }}>0 <span style={{ fontSize: 120 }}>of 40</span></At></Paper>}
    <Flag x={880} y={842} style={{ fontSize: 25 }}>Gemini 3.5 Flash-Lite. Three handoffs. We chose this count after seeing the results</Flag>
  </>;
};
