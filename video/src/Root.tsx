import type { ComponentType } from "react";
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, staticFile } from "remotion";
import { C, FPS, ramp, useNow } from "./base";
import { Parrot } from "./parrot";
import { Hook, Problem, Research } from "./scenes1";
import { Demo, Inside, Why } from "./scenes2";
import { Close, Irys, Proof } from "./scenes3";
import { Street } from "./street";
import { Subtitles } from "./subtitles";

const LENGTH = 147.5;
/** The camera walks to the next place when it is time for it. */
const PLACES: [ComponentType, number][] = [[Hook, 0], [Problem, 11.15], [Research, 27.55], [Why, 47.75], [Demo, 55.4], [Inside, 86.75], [Proof, 109.05], [Irys, 119.55], [Close, 131.75]];
const WALK = 1.05;
const SHOCKS = [6, 20.9, 33.6, 71.9, 98.7, 124.7];

/** Quiet paper sounds: [second, name, level]. They stay far below the voice. */
const SOUNDS: [number, string, number][] = [
  [0.1, "slide", 0.2], [3.9, "slide", 0.2], [7.55, "stamp", 0.3], [9.25, "land", 0.25],
  ...PLACES.slice(1).map(([, at]): [number, string, number] => [at, "walk", 0.22]),
  [13.2, "slide", 0.16], [14.9, "slide", 0.16], [16.3, "slide", 0.16], [19.65, "land", 0.25], [20.9, "tear", 0.16], [22.75, "slide", 0.18], [25.35, "stamp", 0.28], [26.3, "land", 0.2],
  [33.6, "tear", 0.12], [34.6, "tear", 0.1], [35.5, "tear", 0.1], [40, "land", 0.2], [45.3, "slide", 0.18], [46.4, "land", 0.25], [51.4, "slide", 0.2], [53.8, "tap", 0.3], [54.65, "tap", 0.3],
  [60.6, "tap", 0.5], [62.3, "tap", 0.25], [63.2, "tap", 0.25], [64.8, "tap", 0.25], [66, "tap", 0.25], [70.8, "tap", 0.5], [72.5, "stamp", 0.2], [76, "stamp", 0.2], [81.1, "slide", 0.16], [84, "tap", 0.5],
  [90.3, "slide", 0.12], [91.8, "slide", 0.12], [92.7, "slide", 0.12], [93.4, "slide", 0.16], [95.3, "slide", 0.16], [99.1, "land", 0.3], [99.5, "slide", 0.16], [102.9, "tap", 0.3], [103.4, "tap", 0.3], [103.9, "tap", 0.3], [104.2, "slide", 0.18], [105.15, "tap", 0.45], [107, "tap", 0.45],
  [114.8, "land", 0.22], [116.6, "land", 0.22], [118.4, "stamp", 0.28], [122.4, "slide", 0.18], [124.5, "land", 0.24], [127.3, "slide", 0.18], [129.4, "land", 0.2], [130.8, "stamp", 0.3],
  [132.5, "slide", 0.18], [135.9, "slide", 0.18], [137.4, "slide", 0.18], [140.4, "land", 0.26], [142.9, "tap", 0.3],
];

const Video = () => {
  const now = useNow(); const cam = PLACES.slice(1).reduce((x, [, at]) => x + ramp(now, at, at + WALK) * 1920, 0);
  const walking = PLACES.slice(1).some(([, at]) => now > at && now < at + WALK);
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Street cam={cam} day={interpolate(now, [0, 109, 133, LENGTH], [0, 0.45, 0.9, 1])} places={PLACES.length} />
      {PLACES.map(([Scene, from], i) => { const x = i * 1920 - cam; const until = (PLACES[i + 1]?.[1] ?? LENGTH) + WALK; return now >= from && now <= until && <div key={from} style={{ position: "absolute", inset: 0, translate: `${x}px 0` }}><Scene /></div>; })}
      {now < 140.2 && <div style={{ position: "absolute", left: 100, top: 826, translate: `0 ${walking ? -Math.abs(Math.sin(now * 12)) * 16 : 0}px` }}><Parrot size={214} shocks={SHOCKS} /></div>}
      <Subtitles />
      <Audio src={staticFile("voice.wav")} volume={1.4} />
      {SOUNDS.map(([at, name, level]) => <Sequence key={`${at}${name}`} from={Math.round(at * FPS)} durationInFrames={30} layout="none"><Audio src={staticFile(`${name}.wav`)} volume={level * 1.4} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const Root = () => <Composition id="Kahasuna" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(LENGTH * FPS)} />;
