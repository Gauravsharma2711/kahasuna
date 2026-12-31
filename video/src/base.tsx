import { loadFont as loadAnek } from "@remotion/google-fonts/AnekDevanagari";
import { loadFont as loadNews } from "@remotion/google-fonts/Newsreader";
import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";

export const FPS = 30;
export const SANS = loadAnek("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin", "devanagari"] }).fontFamily;
export const SERIF = loadNews("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
/** The app's colours: docs/DESIGN.md */
export const C = { paper: "#f7f3ea", ink: "#17231c", soft: "#55604f", beak: "#cf3a1b", leaf: "#0b3d2e", leafy: "#17614a", parrot: "#3aa868", marigold: "#ffcb3d", lotus: "#f5b8d8", sky: "#a8d8f0", plum: "#3b1023", mint: "#d5efda" };

/** Seconds into the voice note. Every scene uses these, so pictures and words stay together. */
export const useNow = () => useCurrentFrame() / FPS;
/** 0 to 1, with a small bounce, from the second `at`. */
export const usePop = () => { const frame = useCurrentFrame(); return (at: number, damping = 14) => spring({ frame: frame - at * FPS, fps: FPS, config: { damping, stiffness: 130, mass: 0.7 } }); };
/** 0 to 1, smooth, between two moments. */
export const ramp = (now: number, from: number, to: number) => interpolate(now, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const At = ({ x, y, w, h, style, children }: { x: number; y: number; w?: number; h?: number; style?: CSSProperties; children?: ReactNode }) => <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>;

/** A cut piece of paper with an ink edge and a shadow. */
export const Paper = ({ x, y, w, h, turn = 0, color = "#fffdf7", torn = false, style, children }: { x: number; y: number; w: number; h: number; turn?: number; color?: string; torn?: boolean; style?: CSSProperties; children?: ReactNode }) => {
  const teeth = Math.max(4, Math.round(w / 44)); const step = w / teeth;
  const bottom = torn ? Array.from({ length: teeth }, (_, i) => `L${w - 3 - (i + 0.5) * step} ${h - 20} L${Math.max(3, w - (i + 1) * step)} ${h - 3}`).join(" ") : `L3 ${h - 3}`;
  return (
    <At x={x} y={y} w={w} h={h} style={{ rotate: `${turn}deg`, filter: "drop-shadow(0 12px 10px rgba(23,35,28,.22))", ...style }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}><path d={`M3 3 H${w - 3} V${h - 3} ${bottom} Z`} fill={color} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" /></svg>
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
    </At>
  );
};

export const Flag = ({ x, y, color = C.sky, children, style }: { x: number; y: number; color?: string; children: ReactNode; style?: CSSProperties }) => <At x={x} y={y} style={{ background: color, color: C.ink, font: `600 28px ${SANS}`, lineHeight: 1, padding: "15px 40px 9px 22px", clipPath: "polygon(0 0, 100% 0, calc(100% - 16px) 50%, 100% 100%, 0 100%)", whiteSpace: "nowrap", ...style }}>{children}</At>;

/** A key fact in its app colour. */
export const Chip = ({ color, children, size = 44, style }: { color: string; children: ReactNode; size?: number; style?: CSSProperties }) => <span style={{ display: "inline-block", background: color, color: C.ink, font: `700 ${size}px ${SANS}`, lineHeight: 1, padding: `${size * 0.34}px ${size * 0.42}px ${size * 0.2}px`, borderRadius: size * 0.24, border: `4px solid ${C.ink}`, whiteSpace: "nowrap", ...style }}>{children}</span>;
