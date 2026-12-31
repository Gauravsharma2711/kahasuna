import type { ReactNode } from "react";
import { Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { At, C, Chip, FPS, Flag, Paper, SANS, SERIF, mix, ramp, useNow, usePop } from "./base";

const title = (size: number) => ({ font: `400 ${size}px ${SERIF}`, letterSpacing: "-0.035em", lineHeight: 1, color: C.ink }) as const;
const text = (size: number, weight = 500) => ({ font: `${weight} ${size}px ${SANS}`, lineHeight: 1.25, color: C.ink }) as const;
const Lost = ({ children }: { children: ReactNode }) => <span style={{ display: "inline-block", lineHeight: 1, border: `4px dashed ${C.beak}`, borderRadius: 10, padding: "12px 12px 4px", color: C.beak, fontWeight: 700, whiteSpace: "nowrap" }}>{children}</span>;
const Verdict = ({ ok, changed, children }: { ok?: boolean; changed?: boolean; children: ReactNode }) => <span style={{ background: changed ? C.marigold : ok ? C.mint : C.beak, color: changed ? C.ink : ok ? C.leaf : "#fff", borderRadius: 10, padding: "12px 16px 5px", font: `700 32px ${SANS}`, lineHeight: 1, whiteSpace: "nowrap" }}>{changed ? "≠ " : ok ? "✓ " : "✕ "}{children}</span>;

/** 47.5 to 55 s: notes fly out of the windows, then the shop opens. */
export const Why = () => {
  const now = useNow(); const pop = usePop(); const gone = ramp(now, 50.9, 51.6);
  const notes = Array.from({ length: 14 }, (_, i) => ({ x: (i * 443) % 1760 + 40, y: 90 + ((i * 211) % 560), at: 47.9 + i * 0.17, turn: ((i * 37) % 26) - 13 }));
  return <>
    {gone < 1 && notes.map((n, i) => { const t = pop(n.at, 18); const drift = now - n.at; return <Paper key={i} x={n.x + drift * 26} y={mix(n.y + 260, n.y, t) - drift * 14 - gone * 1000} w={190} h={150} turn={n.turn + Math.sin(drift * 2 + i) * 5} style={{ scale: `${t}` }}>
      {[36, 64, 92].map((y, k) => <At key={y} x={26} y={y} w={[138, 120, 76][k]} h={11} style={{ background: i % 3 === 0 && k === 1 ? C.beak : C.ink, opacity: i % 3 === 0 && k === 1 ? 0.9 : 0.2, borderRadius: 8 }} />)}
    </Paper>; })}
    {gone < 1 && <Paper x={410} y={262 - gone * 1000} w={1100} h={300} turn={-1} color={C.marigold} style={{ scale: `${pop(48)}` }}><At x={0} y={62} w={1100} style={{ ...title(92), textAlign: "center", lineHeight: 1.02 }}>You can’t control what other people’s AI writes</At></Paper>}
    {now > 51.2 && <div style={{ position: "absolute", left: 350, top: 70, translate: `0 ${mix(-900, 0, pop(51.4, 15))}px` }}>
      <Paper x={0} y={0} w={1220} h={760} color="#fffdf7">
        <svg width="1220" height="190" viewBox="0 0 1220 190" style={{ position: "absolute", top: 0, left: 0, overflow: "visible" }}>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-24 + i * 126.8} -6h126.8v138a63.4 46 0 0 1 -126.8 0z`} fill={i % 2 ? "#fff7e6" : C.beak} stroke={C.ink} strokeWidth="4" />)}</svg>
        <At x={0} y={222} w={1220} style={{ ...title(190), textAlign: "center" }}>Kahasuna</At>
        <div style={{ position: "absolute", left: 90, top: 478, width: 1040, display: "flex", justifyContent: "space-between" }}>
          {[["Kaha", "said", C.marigold, 53.8], ["Suna", "heard", C.lotus, 54.65]].map(([a, b, color, at]) => <div key={a} style={{ width: 490, height: 200, background: color as string, border: `4px solid ${C.ink}`, borderRadius: 18, scale: `${pop(+at)}`, textAlign: "center" }}>
            <div style={{ ...title(92), marginTop: 30 }}>{a}</div><div style={{ ...text(46, 600), marginTop: 10 }}>means {b}</div></div>)}
        </div>
      </Paper>
    </div>}
  </>;
};

type Shot = [at: number, x: number, y: number, zoom: number];
const glide = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) } as const;
const W = 1210, H = Math.round((W * 9) / 16);
/** A paper browser that shows a real recording of the live site, with a slow zoom, a drawn pointer and drawn clicks. */
const Browser = ({ x, y, src, start, last, shots, pointer, clicks }: { x: number; y: number; src: string; start: number; last: number; shots: Shot[]; pointer: [number, number, number][]; clicks: number[] }) => {
  const frame = useCurrentFrame(); const now = frame / FPS; const at = shots.map((s) => s[0]);
  const zoom = interpolate(now, at, shots.map((s) => s[3]), glide); const view = 1280 / zoom, tall = 720 / zoom;
  const left = Math.min(1280 - view, Math.max(0, interpolate(now, at, shots.map((s) => s[1]), glide) - view / 2)); const top = Math.min(720 - tall, Math.max(0, interpolate(now, at, shots.map((s) => s[2]), glide) - tall / 2));
  const k = (W / 1280) * zoom; const times = pointer.map((p) => p[0]); const px = (interpolate(now, times, pointer.map((p) => p[1]), glide) - left) * k, py = (interpolate(now, times, pointer.map((p) => p[2]), glide) - top) * k;
  const press = clicks.find((c) => now >= c - 0.1 && now < c + 0.6); const inside = Math.min(last, Math.max(0, frame - Math.round(start * FPS)));
  return (
    <Paper x={x} y={y} w={W + 24} h={H + 76} color="#fffdf7">
      {[C.beak, C.marigold, C.parrot].map((c, i) => <At key={c} x={26 + i * 34} y={23} w={20} h={20} style={{ background: c, borderRadius: 20, border: `3px solid ${C.ink}` }} />)}
      <At x={146} y={14} w={W - 146} h={40} style={{ background: C.paper, borderRadius: 20, ...text(25, 600), lineHeight: 1, padding: "9px 22px 0", color: C.soft }}>kahasuna.vercel.app</At>
      <At x={12} y={64} w={W} h={H} style={{ overflow: "hidden", background: C.paper }}>
        <div style={{ position: "absolute", width: W, height: H, transformOrigin: "0 0", transform: `translate(${-left * k}px, ${-top * k}px) scale(${zoom})` }}>
          <Sequence from={Math.round(start * FPS)} layout="none"><Freeze frame={inside} active={frame - Math.round(start * FPS) >= last}><OffthreadVideo src={staticFile(src)} muted style={{ width: W, height: H, display: "block" }} /></Freeze></Sequence>
        </div>
        {press !== undefined && <At x={px - 60} y={py - 60} w={120} h={120} style={{ borderRadius: 99, border: `8px solid ${C.marigold}`, scale: `${0.3 + ramp(now, press, press + 0.55)}`, opacity: 1 - ramp(now, press + 0.2, press + 0.6) }} />}
        <svg width="64" height="76" viewBox="0 0 32 38" style={{ position: "absolute", left: px - 6, top: py - 4, scale: press !== undefined && now < press + 0.12 ? "0.8" : "1", transformOrigin: "0 0", opacity: ramp(now, times[0], times[0] + 0.3) * (1 - ramp(now, times.at(-1)! + 1, times.at(-1)! + 1.4)), filter: "drop-shadow(0 4px 4px rgba(0,0,0,.3))" }}><path d="M3 2L27 19L16 21L22 33L16 36L11 24L3 31Z" fill="#fff" stroke={C.ink} strokeWidth="2.6" strokeLinejoin="round" /></svg>
      </At>
    </Paper>
  );
};

/** 55 to 87 s: the real app, on the live site. */
export const Demo = () => {
  const now = useNow(); const pop = usePop();
  const step = (from: number, to: number) => ({ translate: `${mix(-700, 0, pop(from, 15)) - ramp(now, to, to + 0.45) * 760}px 0` });
  const Row = ({ y, at, name, children }: { y: number; at: number; name: string; children: ReactNode }) => <At x={34} y={y} w={470} style={{ opacity: ramp(now, at, at + 0.2), scale: `${mix(0.8, 1, pop(at))}`, transformOrigin: "0 50%" }}><div style={{ ...text(28, 600), color: C.soft }}>{name}</div><div style={{ marginTop: 5 }}>{children}</div></At>;
  return <>
    <Browser x={618} y={52} src="screen-a.mp4" start={55.7} last={977}
      shots={[[57, 640, 360, 1], [58.4, 942, 420, 1.72], [60.9, 942, 420, 1.72], [61.7, 942, 330, 1.72], [67, 942, 330, 1.72], [67.8, 942, 350, 1.72], [71, 942, 350, 1.72], [72, 942, 300, 1.72], [76.8, 942, 300, 1.72], [77.5, 942, 440, 1.72], [80.6, 942, 440, 1.72], [81.3, 942, 340, 1.72], [85.6, 942, 340, 1.72], [86.6, 640, 360, 1]]}
      pointer={[[58.6, 760, 560], [60.35, 1085, 577], [66.6, 1085, 577], [68.6, 1130, 470], [70.55, 1090, 430], [81.8, 1090, 430], [83.6, 822, 468]]} clicks={[60.6, 70.8, 84]} />
    {now < 59.7 && <div style={step(54, 59.1)}><Paper x={56} y={110} w={530} h={430} turn={-1.5} color={C.marigold}><At x={42} y={50} w={450} style={title(118)}>Here it is, live</At><At x={44} y={318} w={440} style={text(36, 600)}>The sample is made up. The site is real.</At></Paper></div>}
    {now > 59.2 && now < 67.5 && <div style={step(59.4, 66.9)}><Paper x={56} y={62} w={530} h={730} turn={-0.8}>
      <At x={34} y={40} w={460} style={title(72)}>1. Find my facts</At>
      <Row y={210} at={62.3} name="Amount"><Chip color={C.marigold} size={46}>₹4,999</Chip></Row><Row y={336} at={63.2} name="Promised date"><Chip color={C.lotus} size={46}>by 12 December</Chip></Row><Row y={462} at={64.8} name="Order number"><Chip color={C.sky} size={46}>KH-48213</Chip></Row><Row y={588} at={66} name="Request"><Chip color="#c5e8c9" size={36}>refund to my bank account</Chip></Row>
    </Paper></div>}
    {now > 67 && now < 81.6 && <div style={step(67.2, 81)}><Paper x={56} y={62} w={530} h={730} turn={-0.8}>
      <At x={34} y={40} w={470} style={title(72)}>2. Check their reply</At>
      <Row y={196} at={71.9} name="Promised date"><span style={text(36, 600)}><Lost>by 12 December</Lost></span></Row><At x={34} y={328} style={{ scale: `${pop(72.5)}`, transformOrigin: "0 50%" }}><Verdict>Not found</Verdict></At>
      <Row y={404} at={73.7} name="My request"><span style={text(36, 600)}>bank refund <span style={{ opacity: ramp(now, 75.4, 75.6), color: C.beak }}>→ wallet credit</span></span></Row><At x={34} y={508} style={{ scale: `${pop(76)}`, transformOrigin: "0 50%" }}><Verdict changed>Changed</Verdict></At>
      <At x={34} y={592} w={470} style={{ ...title(62), opacity: ramp(now, 77.5, 77.8) }}>You said 4 things. <span style={{ opacity: ramp(now, 79.9, 80.2) }}>Their reply has 2.</span></At>
    </Paper></div>}
    {now > 80.8 && <div style={step(81.1, 88)}><Paper x={56} y={62} w={530} h={500} turn={-0.8} color={C.mint}>
      <At x={34} y={40} w={460} style={title(72)}>3. Send the correction</At>
      <At x={34} y={222} w={460} style={{ ...text(38), opacity: ramp(now, 81.9, 82.2) }}>It is already written, from my own words.</At>
      <At x={34} y={350} w={460} style={{ ...text(38, 700), color: C.leafy, opacity: ramp(now, 84.3, 84.6) }}>WhatsApp opens. I choose the chat and press send.</At>
    </Paper>{now > 84.1 && <Letterfly at={84.2} />}</div>}
    <Flag x={330} y={836}>Live site. Made-up complaint</Flag><Flag x={756} y={836} color={C.marigold}>Product sense</Flag>
  </>;
};
const Letterfly = ({ at }: { at: number }) => { const now = useNow(); const t = ramp(now, at, at + 2.6); return <div style={{ position: "absolute", left: mix(210, 420, t), top: 640 - Math.sin(t * Math.PI) * 30 - t * 60, rotate: `${mix(-8, 5, t)}deg`, scale: `${ramp(now, at, at + 0.3)}` }}>
  <svg width="210" height="140" viewBox="0 0 210 140"><path d="M4 4H206V136H4Z" fill="#fffdf7" stroke={C.ink} strokeWidth="5" strokeLinejoin="round" /><path d="M4 6L105 82L206 6" fill="none" stroke={C.ink} strokeWidth="5" /><circle cx="105" cy="84" r="25" fill={C.parrot} stroke={C.ink} strokeWidth="4" /><path d="M94 84l8 9l15-17" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /></svg></div>; };

/** 87 to 109.3 s: what happens in the background. */
export const Inside = () => {
  const now = useNow(); const pop = usePop(); const up = ramp(now, 104.1, 104.8); const fall = Math.max(0, now - 98.6);
  const Card = ({ i, at, name, who, color, children }: { i: number; at: number; name: string; who: string; color: string; children: ReactNode }) => <Paper x={62 + i * 455} y={mix(-800, 70, pop(at, 16)) - up * 1000} w={430} h={650} turn={[-0.9, 0.7, -0.5, 0.9][i]}>
    <At x={3} y={3} w={424} h={160} style={{ background: color }} /><At x={28} y={30} style={text(27, 700)}>{who}</At><At x={28} y={76} w={390} style={title(60)}>{name}</At>{children}</Paper>;
  const Hide = ({ y, at, before, token }: { y: number; at: number; before: string; token: string }) => { const t = ramp(now, at, at + 0.35); return <At x={28} y={y} w={380} style={text(32, 600)}>{before}<div style={{ position: "relative", marginTop: 6, height: 58, width: 370 }}>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - t, display: "flex", gap: 9, alignItems: "center" }}>{Array.from({ length: 10 }, (_, k) => <span key={k} style={{ width: 25, height: 34, background: "#d9d3c3", borderRadius: 6 }} />)}</div>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", scale: `${t} 1`, background: C.plum, borderRadius: 10, ...text(34, 700), lineHeight: 1, paddingTop: 16, paddingLeft: 18 }}><span style={{ color: C.marigold }}>{token}</span></div></div></At>; };
  const Same = ({ y, seen, at, color, value, ok }: { y: number; seen: number; at: number; color: string; value: string; ok: boolean }) => <At x={26} y={y} style={{ opacity: ramp(now, seen, seen + 0.2), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}><Chip color={color} size={36}>{value}</Chip><div style={{ scale: `${pop(at)}`, transformOrigin: "0 50%" }}><Verdict ok={ok}>{ok ? "Kept" : "Not found"}</Verdict></div></At>;
  return <>
    {up < 1 && <>
      <Card i={0} at={87.7} name="1. Hide" who="Your browser" color={C.lotus}><Hide y={196} at={90.3} before="My phone" token="[PHONE_1]" /><Hide y={340} at={91.8} before="My account" token="[ACCOUNT_1]" /><Hide y={484} at={92.7} before="My order" token="[REF_1]" /></Card>
      <Card i={1} at={93.4} name="2. Find" who="AI helps" color={C.sky}>
        <At x={28} y={200} w={378} style={{ ...text(34), lineHeight: 1.55 }}>Your agent promised that <Glow at={94.4} color={C.marigold}>₹4,999</Glow> would be refunded <Glow at={94.9} color={C.lotus}>by 12 December</Glow>. Please <Glow at={95.4} color="#c5e8c9">refund the money to my bank account</Glow></At>
      </Card>
      <Card i={2} at={95.3} name="3. Check" who="Code checks the quote" color={C.marigold}>
        <At x={28} y={194} w={370} style={{ ...text(30, 600), color: C.soft }}>Is it word for word in your message?</At>
        <At x={28} y={292} style={{ opacity: ramp(now, 96, 96.2), display: "flex", gap: 14, alignItems: "center" }}><Chip color="#fffdf7" size={38}>₹4,999</Chip><Verdict ok>Yes</Verdict></At>
        <At x={28} y={382 + fall * fall * 760} style={{ opacity: ramp(now, 97.4, 97.6) * (fall > 0.55 ? 0 : 1), rotate: `${fall * 70}deg`, display: "flex", gap: 14, alignItems: "center" }}><Chip color="#ff9d86" size={38}>₹5,499</Chip><Verdict>No</Verdict></At>
        <svg width="150" height="130" viewBox="0 0 150 130" style={{ position: "absolute", left: 140, top: 498, scale: `${pop(97)}`, rotate: `${now > 99.1 && now < 99.5 ? Math.sin(now * 50) * 4 : 0}deg` }}><path d="M12 22H138L124 126H26Z" fill={C.leafy} stroke={C.ink} strokeWidth="5" strokeLinejoin="round" /><path d="M4 8H146V26H4Z" fill={C.parrot} stroke={C.ink} strokeWidth="5" /><path d="M54 46L58 106M96 46L92 106" stroke={C.mint} strokeWidth="6" strokeLinecap="round" /></svg>
        <At x={300} y={590} style={{ ...text(24, 600), color: C.soft, opacity: ramp(now, 97.4, 97.6) }}>Example</At>
      </Card>
      <Card i={3} at={99.5} name="4. Compare" who="Plain code, not AI" color="#c5e8c9"><Same y={190} seen={100.1} at={102.9} color={C.marigold} value="₹4,999" ok /><Same y={342} seen={100.5} at={103.4} color={C.lotus} value="by 12 December" ok={false} /><Same y={494} seen={100.9} at={103.9} color={C.sky} value="KH-48213" ok /></Card>
    </>}
    {now > 104 && <>
      <div style={{ position: "absolute", inset: 0, translate: `${mix(1900, 0, ramp(now, 104.2, 104.95))}px 0` }}>
        <Browser x={618} y={52} src="screen-b.mp4" start={104.6} last={164} shots={[[104.6, 942, 405, 1.72], [107, 942, 405, 1.72], [107.6, 942, 270, 1.72]]} pointer={[[104.7, 860, 600], [105.1, 722, 541], [106.1, 722, 541], [106.9, 1090, 541]]} clicks={[105.15, 107]} />
        <Paper x={56} y={110} w={530} h={330} turn={-1.2} color={C.marigold}><At x={40} y={48} w={460} style={title(104)}>AI off? It still works</At></Paper>
        <Paper x={56} y={478} w={530} h={312} turn={0.9} style={{ scale: `${pop(107)}` }}><At x={40} y={50} w={460} style={title(76)}>Your text stays in your browser</At></Paper>
      </div>
    </>}
    <Flag x={330} y={836}>AI also helps to check the request</Flag><Flag x={838} y={836} color={C.marigold}>Engineering quality</Flag>
  </>;
};
const Glow = ({ at, color, children }: { at: number; color: string; children: ReactNode }) => { const now = useNow(); return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: "no-repeat", backgroundSize: `${ramp(now, at, at + 0.4) * 100}% 100%`, borderRadius: 6, padding: "4px 5px 0", fontWeight: 700, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span>; };
