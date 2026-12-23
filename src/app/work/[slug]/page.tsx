import Rise from "@/components/ui/Rise";
import type { Metadata } from "next";
import Film from "@/components/ui/Film";
import MotionToggle from "@/components/ui/MotionToggle";
import Link from "next/link";
import { notFound } from "next/navigation";
import FigureView from "@/components/case/FigureView";
import TraceExplorer from "@/components/case/TraceExplorer";
import { projectBySlug, projects } from "@/data/projects";
import { site } from "@/data/site";
import { techLabel } from "@/data/stack";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  const title = `${p.name}: ${p.kicker}`;
  const url = `/work/${p.slug}`;
  return {
    title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { title, description: p.summary, url, type: "article" },
    twitter: { card: "summary_large_image", title, description: p.summary },
  };
}

export default async function CaseStudy({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length]!;
  const related = p.related.map(projectBySlug).filter((x) => x !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: p.name,
    description: p.summary,
    codeRepository: p.repo,
    url: `${site.url}/work/${p.slug}`,
    contributor: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <main id="main" className="case">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="case-head on-dark" data-dark>
        <Link className="link" href="/#work">All work</Link>
        <h1>{p.name}</h1>
        <p className="case-kick">{p.kicker}</p>
        <p className="lead">{p.summary}</p>
        <div className="case-links">
          <a className="btn light" href={p.repo} target="_blank" rel="noreferrer">View code</a>
          {p.live && <a className="link" href={p.live} target="_blank" rel="noreferrer">Open the live site</a>}
        </div>
        {p.film && <div className="case-film"><Film film={p.film} sizes="(max-width: 1100px) 94vw, 1040px" controls eager /><MotionToggle /></div>}
      </header>

      <dl className="case-facts">
        <div><dt>Status</dt><dd>{p.status}</dd></div>
        <div><dt>When</dt><dd>{p.period}</dd></div>
        <div><dt>Who</dt><dd>{p.role}</dd></div>
        <div><dt>Where it runs</dt><dd>{p.deployment}</dd></div>
      </dl>

      <section className="band case-why">
        <div><h2><Rise tint>Problem</Rise></h2><p>{p.problem}</p></div>
        <div><h2><Rise tint>Approach</Rise></h2><p>{p.solution}</p></div>
      </section>

      <section className="band case-arch" aria-labelledby="arch-h">
        <h2 id="arch-h"><Rise tint>Architecture</Rise></h2>
        <TraceExplorer arch={p.arch} name={p.name} />
      </section>

      <section className="band case-build">
        <div>
          <h2><Rise tint>Design decisions</Rise></h2>
          <dl className="choices">
            {p.choices.map((c) => <div key={c.pick}><dt>{c.pick}</dt><dd>{c.why}</dd></div>)}
          </dl>
        </div>
        <div>
          <h2><Rise tint>Features</Rise></h2>
          <ul className="ticks">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="ui stack-line"><strong>Built with</strong> {p.stack.map((t) => techLabel[t]).join(", ")}.</p>
        </div>
      </section>

      <section className="band case-hard" aria-labelledby="hard-h">
        <h2 id="hard-h"><Rise tint>{p.challenges.length > 1 ? "Challenges" : "Challenge"}</Rise></h2>
        <div>
          {p.challenges.map((c) => <article key={c.title}><h3>{c.title}</h3><p>{c.body}</p></article>)}
        </div>
      </section>

      <section className="band case-results" aria-labelledby="results-h">
        <div>
          <h2 id="results-h"><Rise tint>Results</Rise></h2>
          <ul className="results">{p.results.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
        {p.figure && <FigureView figure={p.figure} />}
      </section>

      <section className="band case-limits" aria-labelledby="limits-h">
        <h2 id="limits-h"><Rise tint>Limits</Rise></h2>
        <ul>{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>

      <nav className="band case-next" aria-label="More work">
        <div>
          <h2 className="h3">Related</h2>
          <ul>
            {related.map((r) => <li key={r.slug}><Link href={`/work/${r.slug}`}>{r.name}</Link></li>)}
          </ul>
        </div>
        <Link className="next-link" href={`/work/${next.slug}`}><span className="ui">Next</span> {next.name}</Link>
      </nav>
    </main>
  );
}
