"use client";

import { useEffect, useRef, useState } from "react";
import { resumes } from "@/data/site";

/** One button for both résumés. Each opens as a PDF in a new tab. */
export default function ResumeMenu({ className, up, onPick }: { className?: string; up?: boolean; onPick?: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div
      className="resume-menu"
      ref={root}
      data-up={up || undefined}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation();
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(e) => { if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false); }}
    >
      <button ref={button} type="button" className={className} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Résumé
        <svg viewBox="0 0 12 12" aria-hidden><path d="m2.5 4.5 3.5 3.5 3.5-3.5" /></svg>
      </button>
      {open && (
        <ul>
          {Object.values(resumes).map((r) => (
            <li key={r.file}>
              <a href={r.file} target="_blank" rel="noreferrer" onClick={() => { setOpen(false); onPick?.(); }}>
                {r.title} <span>PDF</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
