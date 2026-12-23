"use client";

import Rise from "@/components/ui/Rise";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects, studies } from "@/data/projects";
import { CATEGORIES, type Category } from "@/data/types";
import { useMoving } from "@/lib/motion";
import MotionToggle from "../ui/MotionToggle";
import Screen from "../ui/Screen";

type Filter = Category | "All";
const filters: Filter[] = ["All", ...CATEGORIES];
const inFilter = (f: Filter) => dated.filter(({ p }) => f === "All" || p.categories.includes(f));

const LONG = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const TICKS = Array.from({ length: 8 }, (_, i) => i);

/** A project sits on the ruler at its last commit on GitHub. */
const dated = projects
  .map((p) => ({ p, at: new Date(p.lastCommit) }))
  .sort((a, b) => b.at.getTime() - a.at.getTime());

export default function Work() {
  const [filter, setFilter] = useState<Filter>("All");
  return (
    <section id="projects" className="era on-dark" data-dark aria-labelledby="projects-h">
      <div className="era-head">
        <h2 id="projects-h"><Rise tint>All projects</Rise></h2>
        <div className="filters" role="group" aria-label="Filter projects by category">
          {filters.map((f) => (
            <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>
              {f} <span>{inFilter(f).length}</span>
            </button>
          ))}
        </div>
      </div>
      {/* A new key starts the ruler again from the most recent match. */}
      <Era key={filter} list={inFilter(filter)} />

      <div id="studies" className="studies">
        <h3>Studies of published work</h3>
        {studies.map((s) => (
          <div key={s.name}>
            <p><strong>{s.name}.</strong> {s.what}</p>
            <p className="small">
              <a href={s.creditUrl} target="_blank" rel="noreferrer">{s.credit}</a>
              {", "}
              <a href={s.repo} target="_blank" rel="noreferrer">my repository</a>
            </p>
          </div>
        ))}
        <MotionToggle />
      </div>
    </section>
  );
}

/** Rests on each project, then glides to the next. */
function settle(at: number) {
  const whole = Math.floor(at);
  const t = Math.min(1, Math.max(0, (at - whole - 0.2) / 0.6));
  return whole + t * t * (3 - 2 * t);
}

/**
 * A ruler of dates above a row of slides. The section holds still while the page
 * scrolls, and the row moves sideways until every project has passed. Without
 * motion, or on very short screens, the row is swiped by hand instead (see `.era-track`).
 */
function Era({ list }: { list: typeof dated }) {
  const [at, setAt] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const slides = useRef<HTMLUListElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const moving = useMoving();
  const last = list.length - 1;

  /** How far the page scrolls while the section is held, or 0 when it is not. */
  const room = () => {
    const held = pin.current && getComputedStyle(pin.current).position === "sticky";
    return held ? Math.max(0, track.current!.offsetHeight - pin.current!.offsetHeight) : 0;
  };

  useEffect(() => {
    const update = () => {
      const row = slides.current;
      const span = room();
      if (!row || !track.current || !span) return;
      const done = Math.min(1, Math.max(0, -track.current.getBoundingClientRect().top / span));
      const place = settle(done * last);
      row.scrollLeft = place * row.clientWidth;
      setAt(Math.round(place));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [last, moving]);

  const go = (i: number) => {
    const to = Math.min(last, Math.max(0, i));
    const row = slides.current;
    const span = room();
    const behavior = moving ? "smooth" : "auto";
    if (span) window.scrollTo({ top: track.current!.getBoundingClientRect().top + window.scrollY + (to / last) * span, behavior });
    else row?.scrollTo({ left: to * row.clientWidth, behavior });
  };

  return (
    <div className="era-track" ref={track} style={{ "--steps": last } as CSSProperties}>
    <div className="era-body" ref={pin} style={{ "--glow": `${((at + 0.5) / list.length) * 100}%` } as CSSProperties}>
      <p className="sr-only" role="status">{list.length} projects, showing {list[at]?.p.name}</p>
      <div className="ruler">
        <button type="button" className="ruler-move" aria-label="Previous project" disabled={at === 0} onClick={() => go(at - 1)}><Arrow flip /></button>
        <ol>
          {list.map(({ p, at: date }, i) => (
            <li key={p.slug} data-on={i === at || undefined}>
              <span className="ticks" aria-hidden>{TICKS.map((t) => <i key={t} />)}</span>
              <button type="button" aria-current={i === at ? "true" : undefined} onClick={() => go(i)}>
                <time dateTime={date.toISOString().slice(0, 7)}>{date.toISOString().slice(5, 7)}/<b>{String(date.getUTCFullYear()).slice(0, 2)}</b>{String(date.getUTCFullYear()).slice(2)}</time>
                <span>{p.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="ruler-move" aria-label="Next project" disabled={at === list.length - 1} onClick={() => go(at + 1)}><Arrow /></button>
      </div>

      <ul
        className="slides"
        ref={slides}
        aria-label="Projects, newest first"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && room()) window.scrollBy({ top: e.deltaX, behavior: "instant" }); }}
        onTouchStart={(e) => { const t = e.touches[0]!; touch.current = { x: t.clientX, y: t.clientY }; }}
        onTouchEnd={(e) => {
          const from = touch.current;
          const t = e.changedTouches[0]!;
          touch.current = null;
          if (!from || !room()) return;
          const dx = t.clientX - from.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - from.y)) go(at + (dx < 0 ? 1 : -1));
        }}
      >
        {list.map(({ p, at: date }, i) => (
          <li key={p.slug} className="slide" data-on={i === at || undefined} onFocus={(e) => { if (e.target.matches(":focus-visible")) go(i); }}>
            <Link href={`/work/${p.slug}`} className="slide-media" tabIndex={-1} aria-hidden>
              <Screen project={p} sizes="(max-width: 899px) 92vw, 54vw" active={i === at} />
            </Link>
            <div className="slide-text">
              <h3><span>{LONG.format(date)}:</span> {p.name}</h3>
              <p>{p.summary}</p>
              <p className="slide-result">{p.results[0]}.</p>
              <div className="slide-links">
                <Link className="btn light" href={`/work/${p.slug}`}>Case study<span className="sr-only">: {p.name}</span></Link>
                <a className="link" href={p.repo} target="_blank" rel="noreferrer">View code</a>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
