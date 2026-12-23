"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMoving } from "@/lib/motion";
import type { FileCircle, FolderCircle } from "@/lib/tree";

export interface MappedRepo {
  slug: string;
  name: string;
  url: string;
  total: number;
  shown: number;
  /** Share of the source code, in percent. */
  languages: [name: string, share: number][];
  files: FileCircle[];
  folders: FolderCircle[];
}

const TONES: Record<string, string> = {
  Python: "#8fb4d9", JavaScript: "#e6bd7e", TypeScript: "#d98f66", CSS: "#d596a3", HTML: "#c9b29b", SQL: "#a9bfa0", Shell: "#a3a3ab", C: "#8d9fc4",
};
const HOLD_MS = 5200;
const kb = (bytes: number) => (bytes < 1000 ? `${bytes} bytes` : `${Math.round(bytes / 1000)} KB`);
const share = (percent: number) => (percent < 1 ? "<1%" : percent > 99 && percent < 100 ? ">99%" : `${Math.round(percent)}%`);
const spot = (c: { x: number; y: number; r: number }, i: number) => ({ "--cx": `${c.x}px`, "--cy": `${c.y}px`, "--r": `${c.r}px`, "--i": i }) as CSSProperties;

export default function CodeMap({ repos, field }: { repos: MappedRepo[]; field: number }) {
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  const [language, setLanguage] = useState<string | null>(null);
  const [file, setFile] = useState<FileCircle | null>(null);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const moving = useMoving();
  const repo = repos[at];

  const show = (i: number) => {
    setAt(i);
    setLanguage(null);
    setFile(null);
  };

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // The map moves through the projects by itself until someone takes over.
  useEffect(() => {
    if (!moving || !visible || touched) return;
    const timer = setInterval(() => show((at + 1) % repos.length), HOLD_MS);
    return () => clearInterval(timer);
  }, [moving, visible, touched, at, repos.length]);

  if (!repo) return null;
  const most = Math.max(...repos.map((r) => r.files.length));

  return (
    <div className="codemap" onPointerEnter={() => setTouched(true)} onFocus={() => setTouched(true)}>
      <ul className="codemap-pick" aria-label="Projects">
        {repos.map((r, i) => (
          <li key={r.slug}><button type="button" aria-pressed={i === at} onClick={() => { setTouched(true); show(i); }}>{r.name}</button></li>
        ))}
      </ul>

      <div className="codemap-main" ref={box}>
        <div className="codemap-field">
          {/* A picture of the counts given beside it, so it is hidden from screen readers. */}
          <svg viewBox={`0 0 ${field} ${field}`} aria-hidden onPointerLeave={() => setFile(null)}>
            <defs>
              {Object.entries(TONES).map(([name, tone]) => (
                <radialGradient key={name} id={`tone-${name}`} cx="0.36" cy="0.3" r="0.78">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.22" stopColor={tone} /><stop offset="0.72" stopColor={tone} stopOpacity="0.62" /><stop offset="1" stopColor="#fff" stopOpacity="0.5" />
                </radialGradient>
              ))}
              {repo.folders.map((f, i) => <path key={i} id={`arc-${i}`} d={`M${f.x - f.r} ${f.y}A${f.r} ${f.r} 0 0 1 ${f.x + f.r} ${f.y}`} />)}
            </defs>
            {repo.folders.map((f, i) => <circle key={i} className="folder" style={spot(f, 0)} />)}
            {Array.from({ length: most }, (_, i) => {
              const f = repo.files[i];
              // Spare bubbles shrink away and come back for a larger project.
              if (!f) return <circle key={i} className="bubble" style={spot({ x: field / 2, y: field / 2, r: 0 }, i)} />;
              return (
                <a key={i} href={`${repo.url}/blob/HEAD/${f.path.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer" tabIndex={-1} onPointerEnter={() => setFile(f)}>
                  <circle className="bubble" fill={`url(#tone-${f.language})`} data-dim={(language && f.language !== language) || undefined} style={spot(f, i)} />
                </a>
              );
            })}
            {repo.folders.map((f, i) => f.r > 58 && (
              <text key={`${repo.slug}-${i}`} className="folder-name" dy="-1"><textPath href={`#arc-${i}`} startOffset="50%">{f.name.split("/").slice(-2).join("/")}</textPath></text>
            ))}
          </svg>
        </div>
        <p className="codemap-file" aria-hidden>
          {file ? <><strong>{file.path}</strong><br />{file.language}, {kb(file.bytes)}</> : `${repo.shown < repo.total ? `The ${repo.shown} largest files` : `All ${repo.total} source files`} of ${repo.name}`}
        </p>
      </div>

      <div className="codemap-about">
        <h3>{repo.name}</h3>
        <p className="count" role={touched ? "status" : undefined}>{repo.total} source files<span className="sr-only"> in {repo.name}</span></p>
        <ul className="codemap-langs" aria-label="Languages by share of code">
          {repo.languages.slice(0, 5).map(([name, percent]) => (
            <li key={name}>
              <button type="button" aria-pressed={language === name} onClick={() => { setTouched(true); setLanguage(language === name ? null : name); }}>
                <i style={{ "--tone": TONES[name] } as CSSProperties} aria-hidden /> {name} <span>{share(percent)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="codemap-links">
          <a className="link" href={repo.url} target="_blank" rel="noreferrer">Repository<span className="sr-only"> of {repo.name}</span></a>
          <Link className="link" href={`/work/${repo.slug}`}>Case study<span className="sr-only">: {repo.name}</span></Link>
        </div>
      </div>
    </div>
  );
}
