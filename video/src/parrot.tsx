import { interpolate, useCurrentFrame } from "remotion";
import mouth from "./mouth.json";
import { C, FPS } from "./base";

/** Our parrot from the app, cut into parts: the beak follows the voice, the head nods, the eyes blink, and it jumps at the moments in `shocks`. */
export const Parrot = ({ size, shocks = [], quiet = false }: { size: number; shocks?: number[]; quiet?: boolean }) => {
  const frame = useCurrentFrame(); const now = frame / FPS;
  const open = quiet ? 0 : (mouth[frame] ?? 0);
  const hit = shocks.reduce((most, at) => Math.max(most, now < at ? 0 : Math.max(0, 1 - (now - at) / 0.9)), 0);
  const hop = Math.abs(Math.sin(hit * Math.PI * 2)) * 16 * hit;
  const blink = frame % 104 < 5 && !hit ? 0.12 : 1;
  const nod = Math.sin(now * 2.1) * 2 + open * 3 - hit * 9;
  const wing = hit * 26 + Math.sin(now * 1.7) * 1.5;
  return (
    <svg viewBox="0 0 120 150" width={size * 0.8} height={size} style={{ overflow: "visible", translate: `0 ${-hop * size / 150}px` }}>
      <path d="M38 88 L17 146 L31 141 L37 149 L62 104Z" fill="#17614a" /><path d="M33 102 L23 134 L33 128Z" fill={C.sky} />
      <path d="M34 47C27 73 32 108 58 113C86 116 97 86 91 58C88 45 84 38 80 33L44 25Z" fill="#3aa868" />
      <g transform={`rotate(${wing} 44 60)`}>
        <path d="M29 62C22 88 34 112 53 116C63 97 62 72 46 56Z" fill="#17614a" />
        <path d="M36 76C36 90 42 101 50 107M44 70C45 83 49 92 55 98" stroke="#3aa868" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g transform={`rotate(${nod} 62 52)`}>
        <circle cx="62" cy="32" r="27" fill="#4fc07e" />
        <path d="M36 42C46 58 74 61 89 44C82 65 45 66 34 50Z" fill={C.lotus} /><path d="M40 47C52 58 74 58 86 48" stroke={C.ink} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <g transform={`rotate(${interpolate(open, [0, 1], [0, 34])} 82 39)`}><path d="M80 38C88 40 93 45 95 52C88 54 81 50 79 43Z" fill={C.plum} /></g>
        <path d="M83 18C102 17 109 34 97 51C93 44 86 41 82 40Z" fill={C.beak} transform={`rotate(${-open * 9} 83 28)`} />
        <g transform={`translate(69 26) scale(${1 + hit * 0.25} ${blink * (1 + hit * 0.25)})`}><circle r="7.5" fill="#fff" /><circle cx="2" r="4" fill={C.ink} /><circle cx="3.5" cy="-1.6" r="1.3" fill="#fff" /></g>
      </g>
      <path d="M55 113V124M52 124H61M69 111V122M66 122H75" stroke={C.beak} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
};
