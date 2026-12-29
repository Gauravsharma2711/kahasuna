"use client";

import { useEffect, useRef } from "react";
import { DatePage, Letter, OrderTag, Parrot, Receipt } from "./art";

// The 5-second opening: your facts float on a page, crash into one pile marked "AI rewrote it", and burst open into the website.
// The promised date does not make it: it falls out. Whether it plays is decided in layout.tsx, before the first paint.
const GATHER = 2700;
const BURST = 3550;
const END = 5000;
const STEPS = [["You say it", "your words"], ["AI rewrites it", "its own words"], ["They hear it", "what is left"]];

const skip = () => {
  document.documentElement.dataset.intro = "skip";
};

export function Intro() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = stage.current;
    const html = document.documentElement;
    if (!root || html.dataset.intro === "skip") return;
    try { sessionStorage.setItem("intro", "1"); } catch { /* private mode: it may play again */ }

    const running: Animation[] = [];
    const play = (el: Element | null | undefined, frames: Keyframe[], start: number, length: number, easing = "cubic-bezier(.2,.8,.2,1)") => {
      if (el) running.push(el.animate(frames, { delay: start, duration: length, easing, fill: "both" }));
    };
    const all = (name: string, from: ParentNode = root) => [...from.querySelectorAll<HTMLElement>(`[data-${name}]`)];
    const { width, height } = root.getBoundingClientRect();
    const middle = { x: width / 2, y: height * 0.52 };
    const reach = Math.min(170, width * 0.26);
    const away = Math.hypot(width, height) * 0.75;

    all("step").forEach((el, i) => play(el, [{ opacity: 0.28 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0.28 }], 350 + i * 760, 860, "linear"));
    all("steps").forEach((el) => play(el, [{ opacity: 1 }, { opacity: 0 }], GATHER, 220));

    all("item").forEach((el, i) => {
      const at = el.getBoundingClientRect();
      const x = middle.x - (at.left + at.width / 2);
      const y = middle.y - (at.top + at.height / 2);
      const turn = (i % 2 ? 1 : -1) * (6 + i * 3);
      play(el, [{ opacity: 0, transform: "scale(.5) rotate(-12deg)" }, { opacity: 1, transform: "none" }], 180 + i * 130, 520, "cubic-bezier(.3,1.6,.5,1)");
      // Fanned out, so each piece still peeks out from under the sheet.
      const fan = (i / 5) * Math.PI * 2 - 2.4;
      const pile = `translate(${x + Math.cos(fan) * reach}px, ${y + Math.sin(fan) * reach * 0.62}px) rotate(${turn}deg) scale(.86)`;
      const target = el.dataset.item === "date" ? document.querySelector("[data-fallen]")?.getBoundingClientRect() : null;
      const gather = { delay: GATHER + i * 40, duration: 520, easing: "cubic-bezier(.7,-.25,.7,1)" };
      running.push(el.animate([{ transform: "none" }, { transform: pile }], { ...gather, fill: "forwards" }));
      if (target) {
        // The date hops out of the pile and falls to where it lies on the finished page.
        const fx = target.left + target.width / 2 - (at.left + at.width / 2);
        const fy = Math.min(target.top + target.height / 2, height + 160) - (at.top + at.height / 2);
        const size = target.width / at.width;
        running.push(el.animate([
          { transform: pile, easing: "ease-out", zIndex: 2 },
          { transform: `translate(${x + (fx - x) * 0.35}px, ${y - height * 0.2}px) rotate(-40deg) scale(1.1)`, offset: 0.3, easing: "ease-in" },
          { transform: `translate(${fx}px, ${fy}px) rotate(22deg) scale(${size})`, offset: 0.76, easing: "ease-out" },
          { transform: `translate(${fx}px, ${fy - 34}px) rotate(6deg) scale(${size})`, offset: 0.87, easing: "ease-in" },
          { transform: `translate(${fx}px, ${fy}px) rotate(12deg) scale(${size})`, zIndex: 2 },
        ], { delay: BURST, duration: 1300, fill: "forwards" }));
      } else {
        running.push(el.animate([{ transform: pile }, { transform: `translate(${x + Math.cos(fan) * away}px, ${y + Math.sin(fan) * away}px) rotate(${turn * 9}deg) scale(1.5)` }], { delay: BURST, duration: 650, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }));
      }
    });

    // The white sheet lands on the pile, then grows into the real checker.
    const sheet = root.querySelector<HTMLElement>("[data-sheet]");
    const card = document.querySelector("[data-card]")?.getBoundingClientRect();
    if (sheet && card) {
      const w = Math.min(290, width * 0.62);
      const start = { left: `${middle.x - w / 2}px`, top: `${middle.y - 80}px`, width: `${w}px`, height: "160px" };
      play(sheet, [{ ...start, opacity: 0, transform: "translateY(-60vh) rotate(9deg)" }, { ...start, opacity: 1, transform: "rotate(-3deg)" }], GATHER + 260, 460, "cubic-bezier(.5,0,.4,1.3)");
      running.push(sheet.animate([{ ...start, transform: "rotate(-3deg)" }, { left: `${card.left}px`, top: `${card.top}px`, width: `${card.width}px`, height: `${card.height}px`, transform: "none" }], { delay: BURST, duration: 620, easing: "cubic-bezier(.3,.9,.3,1)", fill: "forwards" }));
      play(sheet.firstElementChild, [{ opacity: 1 }, { opacity: 0 }], BURST, 140);
      running.push(sheet.animate([{ opacity: 1 }, { opacity: 0 }], { delay: BURST + 700, duration: 260, fill: "forwards" }));
    }
    all("label").forEach((el) => play(el, [{ opacity: 1 }, { opacity: 0 }], BURST + 500, 300, "linear"));
    all("fallen", document).forEach((el) => play(el, [{ opacity: 0 }, { opacity: 0 }], 0, END)); // one date at a time
    all("page").forEach((el) => play(el, [{ opacity: 1 }, { opacity: 0 }], BURST + 40, 380, "linear"));

    // The headline of the real page rises line by line, then the menu drops in.
    all("rise", document).forEach((el, i) => play(el, [{ opacity: 0, transform: "translateY(70%)" }, { opacity: 1, transform: "none" }], BURST + 420 + i * 90, 520));
    all("drop", document).forEach((el) => play(el, [{ opacity: 0, transform: "translateY(-120%)" }, { opacity: 1, transform: "none" }], BURST + 900, 420));

    const finish = () => {
      skip();
      running.forEach((a) => a.cancel());
    };
    const timer = setTimeout(finish, END);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    const button = root.querySelector("button");
    button?.addEventListener("click", finish);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", finish);
    return () => {
      clearTimeout(timer);
      running.forEach((a) => a.cancel());
      button?.removeEventListener("click", finish);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", finish);
    };
  }, []);

  const float = (n: number) => ({ animation: `float ${2 + n * 0.3}s ${-n * 0.7}s ease-in-out infinite alternate` });
  return (
    <div ref={stage} className="intro" role="region" aria-label="Opening animation">
      <div data-page className="ruled absolute inset-0">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="size-full opacity-[0.09]" fill="none" stroke="#17231c" strokeWidth="11" strokeLinecap="round" aria-hidden="true">
          <path d="M-20 130C60 220 90 60 160 150S250 260 330 190S520 40 620 110M1060 880C1200 700 1500 640 1480 380C1460 170 1190 200 1180 390C1170 560 1400 610 1520 420C1590 300 1560 90 1640 -20M-30 520C160 470 380 560 360 740C340 890 90 860 130 700C160 600 280 640 250 740" />
        </svg>
      </div>

      <div aria-hidden="true">
        <div data-item="letter" className="absolute opacity-0 left-[66%] top-[13%] w-[clamp(6rem,14vw,14rem)] sm:left-[73%] sm:top-[12%]"><div style={float(1)}><Letter className="w-full" /></div></div>
        <div data-item="receipt" className="absolute opacity-0 left-[8%] top-[66%] w-[clamp(4.8rem,10vw,10rem)] sm:left-[12%] sm:top-[58%]"><div style={float(2)}><Receipt className="w-full" /></div></div>
        <div data-item="tag" className="absolute opacity-0 left-[36%] top-[80%] w-[clamp(8rem,18vw,18rem)] sm:left-[52%] sm:top-[74%]"><div style={float(3)}><OrderTag className="w-full" /></div></div>
        <div data-item="parrot" className="absolute opacity-0 left-[77%] top-[63%] w-[clamp(4rem,9vw,9rem)] sm:left-[82%] sm:top-[52%]"><div style={float(0)}><Parrot className="w-full" /></div></div>
        <div data-item="date" className="absolute opacity-0 left-[9%] top-[13%] w-[clamp(5.5rem,12vw,12rem)] sm:left-[12%] sm:top-[10%]">
          <div style={float(2)}><DatePage className="w-full" /><span className="absolute -bottom-8 left-[55%] whitespace-nowrap rounded-xl rounded-tl-none bg-beak px-3 pb-0.5 pt-1.5 font-medium text-white" data-label>refund by 12 December</span></div>
        </div>
        <div data-sheet className="absolute grid place-items-center overflow-hidden rounded-3xl bg-white opacity-0 shadow-2xl"><p className="whitespace-nowrap font-display text-3xl">AI rewrote it</p></div>
      </div>

      <ol data-steps className="absolute left-1/2 top-[42%] grid -translate-x-1/2 gap-3 font-display text-[1.7rem] tracking-tight sm:top-1/2 sm:-translate-y-1/2 sm:gap-4 sm:text-5xl">
        {STEPS.map(([name, tag]) => (
          <li key={name} data-step className="flex items-center gap-3 whitespace-nowrap opacity-30">{name}<span className="rounded-md bg-[#d9d8bd] px-2 pb-0.5 pt-1 font-sans text-base tracking-normal">{tag}</span></li>
        ))}
      </ol>
      <button type="button" className="absolute bottom-5 right-5 min-h-11 rounded-xl border border-ink/40 bg-white/80 px-5 font-medium"><span className="mid">Skip</span></button>
    </div>
  );
}
