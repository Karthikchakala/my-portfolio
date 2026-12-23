"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Film as FilmData } from "@/data/types";
import { useMoving } from "@/lib/motion";

const HOLD_MS = 4200;

interface Props {
  film: FilmData;
  sizes: string;
  /** Adds the caption and, for stills, buttons to choose a frame. */
  controls?: boolean;
  eager?: boolean;
  /** False while another film is in front of this one. */
  active?: boolean;
  /** Something to show before the first still. */
  intro?: ReactNode;
}

/** Real footage of a project: a recording, or screens that drift and dissolve. */
export default function Film({ film, sizes, controls, eager, active = true, intro }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const moving = useMoving();
  const frames = film.kind === "stills" ? film.frames : undefined;
  const lead = intro ? 1 : 0;
  const count = (frames?.length ?? 0) + lead;
  const run = visible && moving && active;

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0.25 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (run) video.current?.play().catch(() => undefined);
    else video.current?.pause();
  }, [run]);

  useEffect(() => {
    if (!run || held || count < 2) return;
    const timer = setInterval(() => setAt((i) => (i + 1) % count), HOLD_MS);
    return () => clearInterval(timer);
  }, [run, held, count]);

  return (
    <div className="film-wrap">
      <div ref={box} className="film" data-whole={(film.kind === "stills" && film.whole) || undefined} data-centred={(film.kind === "stills" && film.centred) || undefined} data-run={run || undefined}>
        {film.kind === "video" ? (
          <video ref={video} muted loop playsInline preload="none" poster={film.poster} width={film.width} height={film.height} aria-label={film.alt}>
            {film.sources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          </video>
        ) : (
          <>
          {intro && <div className="film-intro" data-on={at === 0 || undefined} aria-hidden={at !== 0}>{intro}</div>}
          {film.frames.map((f, n) => { const i = n + lead; return (
            <Image key={f.src} src={f.src} width={f.width} height={f.height} alt={i === at ? f.alt : ""} aria-hidden={i !== at} sizes={sizes} quality={90} preload={eager && i === 0} data-on={i === at || undefined} data-tall={f.height > f.width || undefined} />
          ); })}
          </>
        )}
      </div>
      {controls && (
        <div className="film-foot">
          <p className="small">{film.kind === "video" ? film.caption : film.frames[at - lead]?.caption}</p>
          {frames && (
            <div className="film-dots" role="group" aria-label="Choose a screen">
              {frames.map((f, i) => (
                <button key={f.src} type="button" aria-label={f.caption} aria-pressed={i + lead === at} onClick={() => { setAt(i + lead); setHeld(true); }} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
