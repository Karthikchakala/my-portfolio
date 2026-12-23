import trees from "@/data/repo-trees.json";
import { site } from "@/data/site";
import { digest, type Digest } from "./tree";

export interface Repo {
  name: string;
  url: string;
  language: string | null;
  created: string;
  pushed: string;
}

export interface GithubData {
  live: boolean;
  publicRepos: number;
  /** Repositories written by me; forks are left out. */
  repos: Repo[];
}

interface ApiRepo {
  name: string;
  html_url: string;
  language: string | null;
  created_at: string;
  pushed_at: string;
  fork: boolean;
}

export const SNAPSHOT_DATE = "23 December 2026";

const r = (name: string, language: string | null, created: string, pushed: string): Repo => ({
  name, language, created, pushed, url: `${site.github}/${name}`,
});

/** Shown, and labelled as a snapshot, when GitHub cannot be reached. */
const snapshot: GithubData = {
  live: false,
  publicRepos: 14,
  repos: [
    r("GoAified_Agent", "Python", "2026-12-19", "2026-12-22"),
    r("studify", "TypeScript", "2026-11-12", "2026-11-12"),
    r("cloudbox", "Python", "2026-09-29", "2026-10-06"),
    r("miRNA-disease-association-prediction", "Python", "2026-09-22", "2026-09-22"),
    r("virtualization", "Python", "2026-09-16", "2026-09-17"),
    r("college-management-system", "HTML", "2026-08-19", "2026-09-03"),
    r("Karthikchakala", null, "2026-06-26", "2026-06-26"),
    r("Image-Steganography", null, "2026-04-19", "2026-04-23"),
    r("FarmToHome", "JavaScript", "2026-03-20", "2026-04-16"),
    r("HospitalManagement", "TypeScript", "2026-02-02", "2026-02-12"),
    r("my-portfolio", "JavaScript", "2026-01-24", "2026-08-13"),
    r("hospital-mgmt", "TypeScript", "2025-10-13", "2026-01-05"),
    r("course-mgmt-sys", "JavaScript", "2025-10-11", "2025-10-25"),
  ],
};

async function get<T>(path: string): Promise<T> {
  // GITHUB_TOKEN is optional. It only raises the rate limit.
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) },
    next: { revalidate: 21600 },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getGithub(): Promise<GithubData> {
  try {
    const [user, repos] = await Promise.all([
      get<{ public_repos: number }>(`/users/${site.githubUser}`),
      get<ApiRepo[]>(`/users/${site.githubUser}/repos?per_page=100&sort=created`),
    ]);
    return {
      live: true,
      publicRepos: user.public_repos,
      repos: repos
        .filter((x) => !x.fork)
        .map((x) => ({ name: x.name, url: x.html_url, language: x.language, created: x.created_at, pushed: x.pushed_at }))
        .sort((a, b) => b.created.localeCompare(a.created)),
    };
  } catch (error) {
    console.warn("GitHub data unavailable, using the snapshot:", error instanceof Error ? error.message : error);
    return snapshot;
  }
}

/** The source files of one repository, or the saved list when GitHub cannot be reached. */
export async function getTree(name: string): Promise<{ live: boolean; digest: Digest } | null> {
  try {
    const { tree } = await get<{ tree: { path: string; type: string; size?: number }[] }>(`/repos/${site.githubUser}/${name}/git/trees/HEAD?recursive=1`);
    const live = digest(tree.filter((t) => t.type === "blob").map((t) => [t.path, t.size ?? 0]));
    if (live.total) return { live: true, digest: live };
  } catch {
    // The saved copy below is labelled as such on the page.
  }
  const saved = (trees as unknown as Record<string, Digest>)[name];
  return saved ? { live: false, digest: saved } : null;
}
