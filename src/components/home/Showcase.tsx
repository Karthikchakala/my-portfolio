"use client";

import Rise from "@/components/ui/Rise";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { projectBySlug } from "@/data/projects";
import { showcase } from "@/data/site";
import Laptop from "../ui/Laptop";
import Screen from "../ui/Screen";

const items = showcase.flatMap(({ slug, ...rest }) => {
  const project = projectBySlug(slug);
  return project ? [{ project, ...rest }] : [];
});

const SIZES = "(max-width: 999px) 92vw, 62vw";

/** One laptop stays put while each project's words scroll past it. */
export default function Showcase() {
  const list = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    list.current?.querySelectorAll("article").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="work" className="showcase on-dark" data-dark aria-labelledby="work-h">
      <div className="chapter">
        <h2 id="work-h"><Rise tint>Selected work</Rise></h2>
        <p className="lead">Four projects, with figures taken from their code and reports.</p>
      </div>
      <div className="show-body">
        <div className="show-stage">
          <Laptop>
            {items.map(({ project }, i) => (
              <div key={project.slug} className="show-layer" data-on={i === at || undefined} aria-hidden={i !== at}>
                <Screen project={project} sizes={SIZES} active={i === at} />
              </div>
            ))}
          </Laptop>
        </div>
        <div className="show-list" ref={list}>
          {items.map(({ project, claim, facts }, i) => (
            <article key={project.slug} data-index={i}>
              <div className="show-inline"><Laptop><Screen project={project} sizes={SIZES} /></Laptop></div>
              <div className="show-left">
                <p className="over">{project.name}</p>
                <h3>{claim}</h3>
                <p>{project.kicker}, {project.period.replace("Since", "since")}</p>
                <Link className="btn quiet" href={`/work/${project.slug}`}>Read the case study<span className="sr-only">: {project.name}</span></Link>
              </div>
              <dl className="show-right">
                {facts.map((f) => (
                  <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
