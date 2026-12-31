import { interpolateColors } from "remotion";
import { C, mix } from "./base";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const arch = (x: number, y: number, w: number, h: number) => `M${x} ${y + h}V${y + w / 2}C${x} ${y + w * 0.12} ${x + w * 0.34} ${y + w * 0.16} ${x + w / 2} ${y}C${x + w * 0.66} ${y + w * 0.16} ${x + w} ${y + w * 0.12} ${x + w} ${y + w / 2}V${y + h}Z`;
const WALLS = [["#f0a63c", "#fbe3ac", "#7c3b12"], ["#f5b8d8", "#fff1f7", "#3b1023"], ["#7cc4a0", "#e4f5ea", "#0b3d2e"], ["#f3d9b0", "#fff7e6", "#cf3a1b"], ["#8fbfe0", "#e9f5fc", "#17614a"]];
export const GROUND = 905;

/** One old house, seen from the front. */
const House = ({ x, w, h, look }: { x: number; w: number; h: number; look: number }) => {
  const [wall, trim, dark] = WALLS[look % WALLS.length]; const top = GROUND - h; const n = Math.max(2, Math.floor(w / 150)); const gap = w / n;
  return (
    <g>
      <path d={`M${x} ${top}H${x + w}V${GROUND}H${x}Z`} fill={wall} />
      {range(Math.floor(w / 60)).map((i) => <path key={i} d={`M${x + 12 + i * 60} ${top}v-26h34v26z`} fill={wall} />)}
      <path d={`M${x - 10} ${top + 60}h${w + 20}v26h${-w - 20}zM${x - 10} ${top + h * 0.52}h${w + 20}v24h${-w - 20}z`} fill={trim} />
      {range(n).map((i) => { const c = x + gap * i + gap / 2; return (
        <g key={i}>
          <path d={arch(c - 50, top + 122, 100, h * 0.52 - 150)} fill={trim} /><path d={arch(c - 36, top + 142, 72, h * 0.52 - 170)} fill={dark} />
          <path d={arch(c - 56, top + h * 0.52 + 62, 112, h * 0.48 - 62)} fill={trim} /><path d={arch(c - 40, top + h * 0.52 + 84, 80, h * 0.48 - 84)} fill={dark} />
        </g>); })}
    </g>
  );
};

/** The long lane. `cam` is how far the camera has walked, `day` goes from 0 (morning) to 1 (sunset). */
export const Street = ({ cam, day, places }: { cam: number; day: number; places: number }) => {
  const sky = interpolateColors(day, [0, 0.55, 1], ["#a8d8f0", "#bfe0ea", "#f7b98a"]); const hill = interpolateColors(day, [0, 1], ["#8fc9a5", "#c79a86"]);
  const length = places * 1920; const houses: { x: number; w: number; h: number; look: number }[] = [];
  for (let x = -60, i = 0; x < length + 200; i++) { const w = 330 + ((i * 97) % 5) * 62; houses.push({ x, w, h: 560 + ((i * 53) % 4) * 58, look: i }); x += w + ((i * 31) % 3) * 34; }
  const seen = houses.filter((h) => h.x + h.w > cam - 80 && h.x < cam + 2000);
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <rect width="1920" height="1080" fill={sky} />
      <g transform={`translate(${1320 - cam * 0.03} ${mix(210, 430, day)})`}><circle r="190" fill="#ffe08a" opacity=".6" /><circle r="128" fill={C.marigold} /></g>
      <g transform={`translate(${-cam * 0.12} 0)`}>{range(6).map((i) => <path key={i} d={`M${i * 900 - 200} 620C${i * 900} 430 ${i * 900 + 260} 520 ${i * 900 + 420} 470C${i * 900 + 560} 420 ${i * 900 + 760} 520 ${i * 900 + 720} 620V960H${i * 900 - 200}Z`} fill={hill} />)}</g>
      <g transform={`translate(${-cam} 0)`}>{seen.map((h) => <House key={h.x} {...h} />)}
        <path d={`M${cam - 20} 150C${cam + 480} 236 ${cam + 1440} 236 ${cam + 1940} 150`} stroke={C.ink} strokeWidth="4" fill="none" opacity="0" />
      </g>
      <rect y={GROUND} width="1920" height="180" fill={interpolateColors(day, [0, 1], ["#f3e2c0", "#e9c59a"])} />
      <rect y={GROUND} width="1920" height="10" fill="#dcc08c" />
      <g transform={`translate(${-(cam * 1.15) % 240} 0)`}>{range(11).map((i) => <path key={i} d={`M${i * 240} ${GROUND + 60}h70M${i * 240 + 130} ${GROUND + 118}h46`} stroke="#d3b27a" strokeWidth="7" strokeLinecap="round" />)}</g>
    </svg>
  );
};

/** A paper hand in a sleeve. It comes from above and holds the top of a note. */
export const Hand = ({ color, size = 1 }: { color: string; size?: number }) => (
  <svg width={150 * size} height={330 * size} viewBox="0 0 150 330" style={{ overflow: "visible" }}>
    <path d="M36 -400H114V212H36Z" fill={color} stroke={C.ink} strokeWidth="4" /><path d="M28 196H122V228H28Z" fill="#fff7e6" stroke={C.ink} strokeWidth="4" />
    <path d="M44 228H106C116 262 112 292 98 304L92 268V312C84 324 66 324 60 312V268L50 296C38 282 38 254 44 228Z" fill="#b9774a" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);
