import Rise from "@/components/ui/Rise";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { getGithub, getTree, SNAPSHOT_DATE } from "@/lib/github";
import { layout } from "@/lib/tree";
import CodeMap, { type MappedRepo } from "./CodeMap";

const FIELD = 640;
const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function Github() {
  const [{ live, publicRepos, repos }, trees] = await Promise.all([
    getGithub(),
    Promise.all(projects.map(async (p) => ({ p, tree: await getTree(p.repo.split("/").pop()!) }))),
  ]);
  const latest = repos.length ? repos.reduce((a, b) => (a.pushed > b.pushed ? a : b)) : undefined;

  const mapped = trees.flatMap(({ p, tree }): MappedRepo[] => {
    if (!tree) return [];
    const { total, languages, files } = tree.digest;
    const all = languages.reduce((sum, [, bytes]) => sum + bytes, 0);
    return [{ slug: p.slug, name: p.name, url: p.repo, total, shown: files.length, languages: languages.map(([name, bytes]) => [name, (bytes / all) * 100]), ...layout(tree.digest, FIELD) }];
  });
  const fresh = live && trees.every(({ tree }) => tree?.live);

  return (
    <section id="github" className="band github on-dark" data-dark aria-labelledby="github-h">
      <div className="chapter">
        <h2 id="github-h"><Rise tint>Inside the code</Rise></h2>
        <p className="lead">Each bubble is a source file from GitHub, sized by its length and grouped by folder. Choose one to read it.</p>
      </div>
      <CodeMap repos={mapped} field={FIELD} />
      <div className="github-foot">
        <p className="small">
          {publicRepos} public repositories.
          {latest && <> The most recent push was to <a href={latest.url} target="_blank" rel="noreferrer">{latest.name}</a> in {month.format(new Date(latest.pushed))}.</>}
          {" "}{fresh ? "Read from the GitHub API and refreshed every six hours." : `Some of this is a saved copy from ${SNAPSHOT_DATE}, because GitHub could not be reached.`}
        </p>
        <a className="btn light" href={site.github} target="_blank" rel="noreferrer">Open my GitHub</a>
      </div>
    </section>
  );
}
