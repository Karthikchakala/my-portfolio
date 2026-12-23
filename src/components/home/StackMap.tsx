"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { projects } from "@/data/projects";
import { alsoUsed, projectsUsing, stackGroups, techLabel } from "@/data/stack";
import { useMoving } from "@/lib/motion";
import Rise from "../ui/Rise";

type Pick = { kind: "tech" | "project"; id: string };

/** Line drawings on a 32-unit square, one for each group in stack.ts. */
const GLYPHS: Record<string, string> = {
  Languages: "M11 9 4 16l7 7M21 9l7 7-7 7M18 6l-4 20",
  Data: "M6 8c0-2.2 4.5-4 10-4s10 1.8 10 4-4.5 4-10 4S6 10.2 6 8v16c0 2.2 4.5 4 10 4s10-1.8 10-4V8M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4",
  Backend: "M5 6h22v8H5zM5 18h22v8H5zM10 10h.01M10 22h.01M15 10h7M15 22h7",
  Frontend: "M4 6h24v20H4zM4 12h24M8 9h.01M12 9h.01M9 17h7M9 21h12",
  "AI and ML": "M16 5v7M16 20v7M6.5 10.500l6.1 3.500M19.4 18l6.1 3.500M25.5 10.5 19.4 14M12.6 18l-6.1 3.500M20 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  "Cloud and tooling": "M10 25a6 6 0 0 1-.8-11.95A8 8 0 0 1 24.6 14 5.6 5.6 0 0 1 23.5 25Z",
};

export default function StackMap() {
  const [pick, setPick] = useState<Pick>({ kind: "tech", id: "postgresql" });
  const panel = useRef<HTMLDivElement>(null);
  const moving = useMoving();
  const project = pick.kind === "project" ? projects.find((p) => p.slug === pick.id) : undefined;
  const users = pick.kind === "tech" ? projectsUsing(pick.id) : [];
  const techOn = (id: string) => (project ? project.stack.includes(id) : pick.id === id);
  const projectOn = (slug: string) => (project ? project.slug === slug : users.some((p) => p.slug === slug));

  /** The light and the glass both answer the pointer. */
  const follow = (e: PointerEvent) => {
    if (!moving || e.pointerType !== "mouse" || !panel.current) return;
    const box = panel.current.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    panel.current.style.setProperty("--x", x.toFixed(3));
    panel.current.style.setProperty("--y", y.toFixed(3));
  };

  return (
    <section id="stack" className="band stack" aria-labelledby="stack-h">
      <div className="stack-panel on-dark" ref={panel} onPointerMove={follow}>
        <div className="stack-light" aria-hidden><i /><i /></div>

        <div className="stack-side">
          <h2 id="stack-h"><Rise>Skills</Rise></h2>
          <p className="stack-lead">Choose a technology to see which projects use it, or a project to see its stack.</p>
          <p className="stack-say" role="status">
            {project ? (
              <><strong>{project.name}</strong> uses {project.stack.length} of these. <Link href={`/work/${project.slug}`}>Read the case study</Link></>
            ) : (
              <><strong>{techLabel[pick.id]}</strong> is in {users.length === 1 ? "one project" : `${users.length} projects`}.</>
            )}
          </p>
          <ul className="stack-projects" aria-label="Projects">
            {projects.map((p) => (
              <li key={p.slug}>
                <button type="button" className="switch" aria-pressed={project?.slug === p.slug} data-on={projectOn(p.slug) || undefined} onClick={() => setPick({ kind: "project", id: p.slug })}>
                  <i aria-hidden /> {p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="stack-groups">
          {stackGroups.map((g) => (
            <div key={g.name} className="glass" data-lit={g.items.some((t) => techOn(t.id)) || undefined}>
              <h3>
                <svg viewBox="0 0 32 32" aria-hidden><path d={GLYPHS[g.name]} /></svg>
                {g.name}
              </h3>
              <ul>
                {g.items.map((t) => (
                  <li key={t.id}>
                    <button type="button" className="bead" aria-pressed={pick.kind === "tech" && pick.id === t.id} data-on={techOn(t.id) || undefined} onClick={() => setPick({ kind: "tech", id: t.id })}>
                      {t.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <p className="stack-also small">
        <strong>Also used in coursework and practice:</strong> {alsoUsed.map((a) => a.items).join(", ")}.
      </p>
    </section>
  );
}
