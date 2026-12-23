"use client";

import Rise from "@/components/ui/Rise";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { projects, studies } from "@/data/projects";
import { CATEGORIES, type Category, type Project } from "@/data/types";
import { useMoving } from "@/lib/motion";
import ArchDiagram from "../ui/ArchDiagram";
import Film from "../ui/Film";
import MotionToggle from "../ui/MotionToggle";

type Filter = Category | "All";
const filters: Filter[] = ["All", ...CATEGORIES];
const inFilter = (f: Filter) => dated.filter(({ p }) => f === "All" || p.categories.includes(f));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const TICKS = Array.from({ length: 8 }, (_, i) => i);

/** A project sits on the ruler at the month it was finished. */
function finished(p: Project) {
  const [month = "", year = ""] = p.period.split(" ").slice(-2);
  return new Date(Date.UTC(Number(year), MONTHS.indexOf(month)));
}

const dated = projects
  .map((p) => ({ p, at: finished(p) }))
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

/** A ruler of dates above a row of slides. The scroll position of the row decides which date is lit. */
function Era({ list }: { list: typeof dated }) {
  const [at, setAt] = useState(0);
  const slides = useRef<HTMLUListElement>(null);
  const moving = useMoving();

  const go = (i: number) => {
    const row = slides.current;
    row?.scrollTo({ left: i * row.clientWidth, behavior: moving ? "smooth" : "auto" });
  };

  return (
    <div className="era-body" style={{ "--glow": `${((at + 0.5) / list.length) * 100}%` } as CSSProperties}>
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

      <ul className="slides" ref={slides} aria-label="Projects, newest first" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {list.map(({ p, at: date }, i) => (
          <li key={p.slug} className="slide" data-on={i === at || undefined}>
            <Link href={`/work/${p.slug}`} className="slide-media" tabIndex={-1} aria-hidden>
              {p.film ? (
                <Film film={p.film} sizes="(max-width: 899px) 92vw, 54vw" active={i === at} />
              ) : (
                <div className="screen-arch"><ArchDiagram arch={p.arch} fixed live={i === at} label={`Architecture of ${p.name}`} /></div>
              )}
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
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
