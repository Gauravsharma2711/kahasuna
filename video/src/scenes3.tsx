import { Img, staticFile } from "remotion";
import { At, C, Chip, Flag, Paper, SANS, SERIF, mix, ramp, useNow, usePop } from "./base";
import { Parrot } from "./parrot";

const title = (size: number) => ({ font: `400 ${size}px ${SERIF}`, letterSpacing: "-0.035em", lineHeight: 1, color: C.ink }) as const;
const text = (size: number, weight = 500) => ({ font: `${weight} ${size}px ${SANS}`, lineHeight: 1.25, color: C.ink }) as const;

/** 109.3 to 119.7 s: what our own test found. The numbers are in app/proof/results.json. */
export const Proof = () => {
  const now = useNow(); const pop = usePop(); const found = Math.round(17 * ramp(now, 112.1, 113.4));
  return <>
    <Paper x={62} y={60} w={1010} h={740} turn={-0.7}>
      <At x={52} y={46} style={title(84)}>Does it work?</At>
      <At x={48} y={168} style={{ ...title(250), opacity: ramp(now, 111.9, 112.1), whiteSpace: "nowrap" }}>{found} <span style={{ fontSize: 130 }}>of 22</span></At>
      <At x={52} y={418} w={900} style={{ ...text(46, 600), opacity: ramp(now, 113.6, 113.9) }}>lost or changed facts found, in 40 notes</At>
      <div style={{ position: "absolute", left: 52, top: 520, width: 920, display: "flex", flexWrap: "wrap", gap: 16 }}>{Array.from({ length: 22 }, (_, i) => <svg key={i} width="66" height="76" viewBox="0 0 66 76" style={{ scale: `${pop(110 + i * 0.06)}` }}><path d="M3 3H63V73L48 65L33 73L18 65L3 73Z" fill={i < found ? C.parrot : "#efe7d3"} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />{i < found && <path d="M18 36l11 12l20-24" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg>)}</div>
    </Paper>
    <Paper x={1120} y={60} w={736} h={336} turn={1} color={C.mint} style={{ scale: `${pop(114.8)}` }}><At x={46} y={42} style={{ ...title(190), whiteSpace: "nowrap" }}>1 <span style={{ fontSize: 92 }}>false alarm</span></At><At x={48} y={242} style={text(40, 600)}>in 138 facts that were kept</At></Paper>
    <Paper x={1120} y={440} w={736} h={360} turn={-1} color="#ffd9cd" style={{ scale: `${pop(116.6)}` }}><At x={46} y={46} style={{ ...title(94), whiteSpace: "nowrap" }}>Weak at requests</At><At x={48} y={184} w={640} style={text(44, 600)}>It found 3 of 7 lost requests. We published that too.</At></Paper>
    {now > 118.2 && <div style={{ position: "absolute", left: 1480, top: 356, rotate: "-7deg", scale: `${mix(1.7, 1, pop(118.4, 20))}`, opacity: ramp(now, 118.35, 118.45), border: `8px solid ${C.leafy}`, background: "#fffdf7", color: C.leafy, borderRadius: 18, font: `700 58px ${SANS}`, lineHeight: 1, padding: "24px 24px 10px" }}>PUBLISHED</div>}
    <Flag x={330} y={836} style={{ fontSize: 26 }}>40 notes, made-up complaints, one small model. A careful question to Gemini came close</Flag>
  </>;
};

/** 119.7 to 132 s: what we gave back to Irys. */
export const Irys = () => {
  const now = useNow(); const pop = usePop(); const out = ramp(now, 127.1, 127.8);
  return <>
    {out < 1 && <div style={{ position: "absolute", inset: 0, translate: `0 ${-out * 1000}px` }}>
      <Paper x={62} y={mix(-800, 60, pop(120.2, 16))} w={860} h={430} turn={-1}>
        <At x={44} y={40} style={text(32, 700)}>Irys’s example report on Datadog says</At>
        <At x={44} y={112} w={770} style={{ ...title(60), lineHeight: 1.18 }}>“Datadog reported net income of <span style={{ background: "#ff9d86", borderRadius: 8, padding: "0 8px" }}>$485.2 million</span> for the fiscal year ended December 31, 2025”</At>
      </Paper>
      <Paper x={62} y={mix(1100, 530, pop(122.4, 16))} w={1794} h={280} turn={0.4}>
        <At x={44} y={30} style={text(32, 700)}>The company’s own filing says</At>
        <div style={{ position: "absolute", left: 24, top: 88, width: 1746, height: 170, overflow: "hidden" }}><Img src={staticFile("filing.png")} style={{ position: "absolute", width: 1980, left: -10, top: -58 }} />
          <At x={222} y={34} w={410} h={46} style={{ background: C.marigold, mixBlendMode: "multiply", transformOrigin: "0 50%", scale: `${ramp(now, 123.2, 123.7)} 1` }} /></div>
      </Paper>
      <Paper x={980} y={60} w={876} h={400} turn={1} color={C.marigold} style={{ scale: `${pop(124.5)}` }}><At x={50} y={36} style={{ ...title(300) }}>7</At><At x={260} y={102} w={580} style={{ ...title(82), lineHeight: 1.05 }}>amounts did not match the filing</At></Paper>
    </div>}
    {now > 127.2 && <div style={{ position: "absolute", inset: 0, translate: `${mix(1900, 0, ramp(now, 127.3, 128.05))}px 0` }}>
      <Paper x={62} y={120} w={1330} h={566} turn={-0.6}><div style={{ position: "absolute", left: 18, top: 18, width: 1294, height: 530, overflow: "hidden", background: "#fff" }}><Img src={staticFile("merged.png")} style={{ position: "absolute", width: 1294, left: 0, top: 0 }} /></div></Paper>
      <Paper x={1440} y={130} w={416} h={250} turn={1.4} color={C.sky}><At x={36} y={44} w={360} style={{ ...title(76), lineHeight: 1.05 }}>I found a small bug</At></Paper>
      <Paper x={1440} y={406} w={416} h={156} turn={-1.2} color={C.mint} style={{ scale: `${pop(129.4)}` }}><At x={36} y={44} style={title(84)}>I fixed it</At></Paper>
      <Paper x={1440} y={590} w={416} h={224} turn={1} color={C.parrot} style={{ scale: `${mix(1.5, 1, pop(130.8, 12))}`, opacity: ramp(now, 130.7, 130.85) }}><At x={36} y={34} w={360} style={{ ...title(84), color: "#fff" }}>Irys merged it</At></Paper>
    </div>}
    <Flag x={330} y={836}>Our full list of numbers is public, in our GitHub</Flag>
  </>;
};

/** 132 s to the end: who it is for, then the last line. */
export const Close = () => {
  const now = useNow(); const pop = usePop(); const leave = ramp(now, 140.1, 140.6);
  const Who = ({ x, at, color, name, price, icon }: { x: number; at: number; color: string; name: string; price: string; icon: number }) => <Paper x={x} y={90} w={540} h={690} turn={[-1, 0.8, -0.7][icon]} style={{ translate: `0 ${mix(-900, 0, pop(at, 15)) - leave * 1000}px` }}>
    <At x={3} y={3} w={534} h={290} style={{ background: color, display: "flex", justifyContent: "center", alignItems: "center" }}><Icon n={icon} /></At>
    <At x={36} y={336} w={470} style={{ ...title(82), lineHeight: 1.04 }}>{name}</At><At x={36} y={560} style={{ scale: `${pop(icon ? 139.1 : 134.2)}`, transformOrigin: "0 50%" }}><Chip color={icon ? "#fffdf7" : C.parrot} size={52}>{price}</Chip></At></Paper>;
  return <>
    {leave < 1 && <><Who x={90} at={132.5} color={C.marigold} name="Everyone" price="Free" icon={0} />
      <Who x={690} at={135.9} color={C.sky} name="Support teams" price="Could pay later" icon={1} /><Who x={1290} at={137.4} color={C.lotus} name="Makers of AI note tools" price="Could pay later" icon={2} />
      <div style={{ opacity: 1 - leave }}><Flag x={330} y={836}>A plan, not a promise</Flag><Flag x={668} y={836} color={C.marigold}>Go-to-market</Flag></div></>}
    {now > 140.2 && <Paper x={250} y={96} w={1420} h={700} turn={mix(6, -0.7, pop(140.4, 13))} style={{ scale: `${pop(140.4, 13)}` }}>
      <div style={{ position: "absolute", left: 80, top: 118 }}><Parrot size={420} /></div>
      <At x={510} y={86} w={880} style={{ ...title(116), lineHeight: 1.08, whiteSpace: "nowrap" }}>You said it.<br /><span style={{ opacity: ramp(now, 141.45, 141.6) }}>Did they hear&nbsp;it?</span></At>
      <At x={514} y={396} style={{ scale: `${pop(142.9)}`, transformOrigin: "0 50%" }}><Chip color={C.marigold} size={60}>kahasuna.vercel.app</Chip></At>
      <At x={514} y={532} w={860} style={{ ...text(36, 600), color: C.soft, opacity: ramp(now, 143.4, 143.8) }}>Free. No sign-up.<br />By Gaurav Sharma, for IRYS Prove &amp; Build</At>
    </Paper>}
  </>;
};
const Icon = ({ n }: { n: number }) => <svg width="230" height="210" viewBox="0 0 230 210" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
  {n === 0 && [[60, C.beak], [115, C.leafy], [170, C.plum]].map(([x, c], i) => <g key={i} transform={`translate(${x} ${i === 1 ? 84 : 104})`}><path d="M-36 100V56C-36 22 36 22 36 56V100Z" fill={c as string} /><circle r="28" fill={["#b9774a", "#8d5533", "#d49a6a"][i]} /></g>)}
  {n === 1 && <><path d="M20 30H156V122H84L52 156V122H20Z" fill="#fffdf7" /><path d="M96 86H212V164H182V194L150 164H96Z" fill={C.marigold} /><path d="M46 60H130M118 114H188M118 138H166" fill="none" /></>}
  {n === 2 && <><path d="M46 12H150L188 50V198H46Z" fill="#fffdf7" /><path d="M150 12V50H188" fill={C.marigold} /><path d="M74 78H160M74 108H160M74 138H124" fill="none" /><path d="M128 178L190 112L212 132L150 198L122 204Z" fill={C.beak} /></>}
</svg>;
