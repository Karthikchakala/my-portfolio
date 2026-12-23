"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { useMoving } from "@/lib/motion";
import Light from "../ui/Light";

/** Share of a screen over which the light softens and dims. */
const SPAN = 0.26;
/** How quickly the picture catches up with the page, in seconds. */
const CATCH_UP = 0.16;

/** The light of the first screen. It loses focus and dims as the page starts to move. */
export default function HeroSky(props: ComponentProps<typeof Light>) {
  const sky = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const moving = useMoving();

  useEffect(() => {
    const light = sky.current;
    const shade = veil.current;
    if (!light || !shade) return;
    const held = window.matchMedia("(min-width: 1000px) and (min-height: 560px)");
    let frame = 0;
    let last = 0;
    let now = -1;

    const paint = () => {
      const eased = 1 - (1 - now) ** 2;
      shade.style.opacity = eased.toFixed(3);
      const soft = held.matches && moving && eased > 0.001;
      // The light softens itself: a CSS blur over a moving picture is far too slow.
      light.dataset.soft = soft ? eased.toFixed(3) : "0";
      light.style.transform = soft ? `scale(${(1 + eased * 0.1).toFixed(4)})` : "";
    };
    const step = (ms: number) => {
      const goal = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * SPAN)));
      const gap = last ? Math.min(ms - last, 64) / 1000 : 0.016;
      now = now < 0 || !moving ? goal : now + (goal - now) * (1 - Math.exp(-gap / CATCH_UP));
      if (Math.abs(goal - now) < 0.002) now = goal;
      last = ms;
      paint();
      frame = now === goal ? 0 : requestAnimationFrame(step);
      if (!frame) last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [moving]);

  return (
    <>
      <div className="hero-sky" ref={sky}><Light {...props} /></div>
      <div className="hero-veil" ref={veil} />
      <div className="hero-foot" />
    </>
  );
}
