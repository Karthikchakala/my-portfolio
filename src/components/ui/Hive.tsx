"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { useMoving } from "@/lib/motion";

/** Half the width of a hexagon's bounding circle, and the room each one gets, in pixels. */
const RADIUS = 21;
const PITCH = 25;
/** How far the light reaches. */
const REACH = 118;

interface Cell { x: number; y: number; lit: number }

/**
 * A navy card over a honeycomb. Cells light up around the pointer and dim behind it;
 * with no pointer, a light wanders by itself. The card leans slightly towards the pointer.
 */
export default function Hive({ children, seed = 0 }: { children: ReactNode; seed?: number }) {
  const card = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const moving = useMoving();

  useEffect(() => {
    const el = canvas.current;
    const ink = el?.getContext("2d");
    if (!el || !ink) return;
    let cells: Cell[] = [];
    let wide = 0;
    let tall = 0;
    let frame = 0;
    let timer = 0;
    let visible = false;
    let last = 0;
    let clock = seed * 4.7;
    const at = { x: 0, y: 0 };

    /** The unlit honeycomb, drawn once; each frame adds only the cells that are lit. */
    const plain = document.createElement("canvas");

    const hexagon = (ink: CanvasRenderingContext2D, { x, y }: Cell) => {
      ink.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        ink.lineTo(x + RADIUS * Math.cos(a), y + RADIUS * Math.sin(a));
      }
      ink.closePath();
    };
    const draw = () => {
      ink.clearRect(0, 0, wide, tall);
      ink.drawImage(plain, 0, 0, wide, tall);
      for (const cell of cells) {
        const { lit } = cell;
        if (lit < 0.03) continue;
        hexagon(ink, cell);
        ink.fillStyle = `rgba(${lit > 0.62 ? "150,166,205" : "44,92,190"},${(lit * 0.34).toFixed(3)})`;
        ink.fill();
        ink.lineWidth = 1 + lit * 0.7;
        ink.strokeStyle = `rgba(${Math.round(58 + 120 * lit)},${Math.round(98 + 104 * lit)},${Math.round(178 + 56 * lit)},${(lit * 0.78).toFixed(3)})`;
        ink.stroke();
        if (lit > 0.12) {
          ink.beginPath();
          ink.arc(cell.x, cell.y, 1.6 + lit * 1.7, 0, Math.PI * 2);
          ink.fillStyle = `rgba(${lit > 0.62 ? "226,236,255" : "76,136,240"},${Math.min(1, lit * 1.1).toFixed(3)})`;
          ink.fill();
        }
      }
    };
    /** Moves the light and lets every cell follow: quick to light, slow to dim. */
    const advance = (seconds: number) => {
      const goal = pointer.current ?? {
        x: wide * (0.5 + 0.34 * Math.sin(clock * 0.62)),
        y: tall * (0.3 + 0.17 * Math.sin(clock * 0.93 + 1)),
      };
      const pull = 1 - Math.exp(-seconds / 0.12);
      at.x += (goal.x - at.x) * pull;
      at.y += (goal.y - at.y) * pull;
      for (const cell of cells) {
        const near = Math.max(0, 1 - Math.hypot(cell.x - at.x, cell.y - at.y) / REACH);
        const want = Math.min(1, near * 1.35);
        cell.lit += (want - cell.lit) * (1 - Math.exp(-seconds / (want > cell.lit ? 0.09 : 0.42)));
      }
    };
    const step = (ms: number) => {
      const gap = last ? Math.min(ms - last, 100) / 1000 : 0.03;
      last = ms;
      clock += gap;
      advance(gap);
      draw();
      timer = window.setTimeout(() => (frame = requestAnimationFrame(step)), 24);
    };
    const stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      last = 0;
    };
    const fit = () => {
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      wide = el.offsetWidth;
      tall = el.offsetHeight;
      el.width = Math.round(wide * density);
      el.height = Math.round(tall * density);
      ink.setTransform(density, 0, 0, density, 0, 0);
      cells = [];
      const across = PITCH * Math.sqrt(3);
      for (let row = 0; row * PITCH * 1.5 < tall + PITCH; row++)
        for (let x = row % 2 ? across / 2 : 0; x < wide + across; x += across) cells.push({ x, y: row * PITCH * 1.5 + 4, lit: 0 });
      plain.width = el.width;
      plain.height = el.height;
      const base = plain.getContext("2d");
      if (base) {
        base.setTransform(density, 0, 0, density, 0, 0);
        base.strokeStyle = "rgba(58,98,178,0.2)";
        for (const cell of cells) {
          hexagon(base, cell);
          base.stroke();
        }
      }
      advance(5);
      advance(5);
      draw();
    };
    const resize = new ResizeObserver(fit);
    const seen = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      stop();
      if (visible && moving) frame = requestAnimationFrame(step);
    });
    resize.observe(el);
    seen.observe(el);
    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
    };
  }, [moving, seed]);

  const follow = (e: PointerEvent) => {
    if (!moving || e.pointerType !== "mouse" || !card.current) return;
    const box = card.current.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    pointer.current = { x, y };
    card.current.style.setProperty("--mx", `${x.toFixed(0)}px`);
    card.current.style.setProperty("--my", `${y.toFixed(0)}px`);
    card.current.style.setProperty("--rx", `${((0.5 - y / box.height) * 7).toFixed(2)}deg`);
    card.current.style.setProperty("--ry", `${((x / box.width - 0.5) * 7).toFixed(2)}deg`);
  };
  const leave = () => {
    pointer.current = null;
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="hive" ref={card} onPointerMove={follow} onPointerLeave={leave}>
      <canvas ref={canvas} aria-hidden />
      {children}
    </div>
  );
}
