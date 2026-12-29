"use client";

import { useEffect, useRef } from "react";
import { DatePage, Letter, OrderTag, Parrot, PostBox, Receipt } from "./art";

const word = "rounded-xl border-4 border-white px-4 py-1.5 font-display text-3xl tracking-tight whitespace-nowrap shadow-md";
const STICKERS = [
  <span key="kaha" className={`${word} block bg-beak text-white`}>Kaha</span>,
  <span key="suna" className={`${word} block bg-lotus text-ink`}>Suna</span>,
  <Parrot key="parrot" className="h-32" />,
  <Receipt key="receipt" className="h-28" />,
  <DatePage key="date" className="h-24" />,
  <span key="facts" className={`${word} block bg-marigold text-ink`}>Put the facts back</span>,
  <PostBox key="post" className="h-36" />,
  <OrderTag key="tag" className="h-16" />,
  <Letter key="letter" className="h-20" />,
];

interface Body { el: HTMLElement; x: number; y: number; vx: number; vy: number; turn: number; spin: number; w: number; h: number; rest: number }

/** Stickers fall in when the footer comes into view, bump into each other and can be thrown. Pure decoration. */
export function Stickers() {
  const yard = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = yard.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return; // they simply lie there
    let bodies: Body[] = [];
    let held: { body: Body; dx: number; dy: number } | null = null;
    let frame = 0;
    let quiet = 0;
    let last = 0;

    const start = () => {
      const width = root.clientWidth;
      root.dataset.live = "";
      bodies = [...root.children].map((child, i, list) => {
        const el = child as HTMLElement;
        const { offsetWidth: w, offsetHeight: h } = el;
        return { el, w, h, rest: ((i * 47) % 17) - 8, x: ((i + 0.5) / list.length) * (width - w) + w / 2, y: -120 - ((i * 137) % 420), vx: ((i * 53) % 7) - 3, vy: 0, turn: ((i * 71) % 50) - 25, spin: ((i * 31) % 5) - 2 };
      });
      wake();
    };
    const wake = () => {
      quiet = 0;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    const tick = (now: number) => {
      const t = Math.min(2, (now - last) / 16.7);
      last = now;
      const width = root.clientWidth;
      const floor = root.clientHeight;
      let speed = 0;
      for (const b of bodies) {
        if (held?.body !== b) { b.vy += 0.7 * t; b.x += b.vx * t; b.y += b.vy * t; b.turn += b.spin * t; b.spin = b.spin * 0.96 - (b.turn - b.rest) * 0.006 * t; } // they settle almost upright, so words stay readable
        const half = b.w / 2;
        if (b.y > floor - b.h / 2) { b.y = floor - b.h / 2; b.vy *= Math.abs(b.vy) > 2 ? -0.35 : 0; b.vx *= 0.86; b.spin *= 0.7; }
        if (b.x < half) { b.x = half; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x > width - half) { b.x = width - half; b.vx = -Math.abs(b.vx) * 0.5; }
        speed += Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.spin);
      }
      for (const [i, a] of bodies.entries()) for (const b of bodies.slice(i + 1)) {
        const dx = b.x - a.x; const dy = b.y - a.y;
        const wide = (a.w + b.w) * 0.46 - Math.abs(dx); const tall = (a.h + b.h) * 0.46 - Math.abs(dy);
        if (wide <= 0 || tall <= 0) continue;
        const side = wide < tall; // push apart the short way
        const nx = side ? Math.sign(dx) || 1 : 0; const ny = side ? 0 : Math.sign(dy) || 1;
        const push = Math.min(wide, tall) * 0.3;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (hit < 0) { a.vx += nx * hit * 0.6; a.vy += ny * hit * 0.6; b.vx -= nx * hit * 0.6; b.vy -= ny * hit * 0.6; a.spin -= nx * 0.4; b.spin += nx * 0.4; }
      }
      for (const b of bodies) b.el.style.transform = `translate(${b.x - b.w / 2}px, ${b.y - b.h / 2}px) rotate(${b.turn}deg)`;
      quiet = !held && speed < bodies.length * 0.9 ? quiet + 1 : 0;
      frame = quiet > 40 ? 0 : requestAnimationFrame(tick); // sleep when nothing moves
    };

    const place = (e: PointerEvent) => { const at = root.getBoundingClientRect(); return { x: e.clientX - at.left, y: e.clientY - at.top }; };
    const down = (e: PointerEvent) => {
      const body = bodies.find((b) => b.el.contains(e.target as Node));
      if (!body) return;
      const p = place(e);
      held = { body, dx: body.x - p.x, dy: body.y - p.y };
      body.el.setPointerCapture(e.pointerId);
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const p = place(e); const { body } = held;
      const x = p.x + held.dx; const y = p.y + held.dy;
      body.vx = Math.max(-26, Math.min(26, (x - body.x) * 0.6)); body.vy = Math.max(-26, Math.min(26, (y - body.y) * 0.6)); body.spin = body.vx * 0.25;
      body.x = x; body.y = y;
    };
    const up = () => { held = null; };
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); start(); } }, { threshold: 0.35 });
    watch.observe(root);
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("resize", wake);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", wake);
    };
  }, []);

  return (
    <div ref={yard} aria-hidden="true" className="group relative mt-10 flex h-80 flex-wrap content-end items-end justify-center gap-3 overflow-hidden sm:h-96">
      {STICKERS.map((s, i) => <div key={i} className="cursor-grab touch-pan-y select-none active:cursor-grabbing group-data-live:absolute group-data-live:left-0 group-data-live:top-0">{s}</div>)}
    </div>
  );
}
