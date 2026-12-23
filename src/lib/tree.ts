/** Turns a repository's file list into the picture in the GitHub section: a circle per file, grouped by folder. */

export type FileEntry = [path: string, bytes: number];

export interface Digest {
  /** Source files found, before the cut to the largest ones. */
  total: number;
  /** Bytes by language, largest first. */
  languages: [name: string, bytes: number][];
  /** The largest source files. */
  files: FileEntry[];
}

export interface Circle { x: number; y: number; r: number }
export interface FileCircle extends Circle { path: string; bytes: number; language: string }
export interface FolderCircle extends Circle { name: string }

const KEEP = 72;
/** Anything larger was written by a tool, such as an exported report. */
const LARGEST = 200_000;
const LANGUAGES: Record<string, string> = {
  py: "Python", js: "JavaScript", jsx: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", ts: "TypeScript", tsx: "TypeScript",
  css: "CSS", scss: "CSS", html: "HTML", sql: "SQL", sh: "Shell", ps1: "Shell", c: "C", prisma: "SQL",
};
/** Installed or generated code, which says nothing about the author. */
const SKIP = /(^|\/)(node_modules|\.?venv|env|site-packages|dist|build|out|\.next|vendor|coverage|__pycache__|\.git)\/|\.min\.|\.d\.ts$/;

export const languageOf = (path: string) => LANGUAGES[path.slice(path.lastIndexOf(".") + 1).toLowerCase()];

export function digest(entries: FileEntry[]): Digest {
  const source = entries.filter(([path, bytes]) => bytes > 0 && bytes <= LARGEST && languageOf(path) && !SKIP.test(path));
  const languages = new Map<string, number>();
  for (const [path, bytes] of source) languages.set(languageOf(path)!, (languages.get(languageOf(path)!) ?? 0) + bytes);
  return {
    total: source.length,
    languages: [...languages].sort((a, b) => b[1] - a[1]),
    files: source.sort((a, b) => b[1] - a[1]).slice(0, KEEP),
  };
}

/** Places circles one at a time, each as near the centre as it can sit against two others. */
function pack<T extends { r: number }>(items: T[], gap: number): (T & Circle)[] {
  const done: (T & Circle)[] = [];
  for (const item of [...items].sort((a, b) => b.r - a.r)) {
    let best: Circle | undefined;
    const consider = (x: number, y: number) => {
      if (best && Math.hypot(x, y) >= Math.hypot(best.x, best.y)) return;
      if (done.every((d) => Math.hypot(d.x - x, d.y - y) >= d.r + item.r + gap - 0.01)) best = { x, y, r: item.r };
    };
    if (!done.length) consider(0, 0);
    if (done.length === 1) consider(done[0]!.r + item.r + gap, 0);
    for (let i = 0; i < done.length; i++) {
      for (let j = i + 1; j < done.length; j++) {
        const a = done[i]!, b = done[j]!;
        const ra = a.r + item.r + gap, rb = b.r + item.r + gap;
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > ra + rb) continue;
        const along = (ra * ra - rb * rb + d * d) / (2 * d);
        const off = Math.sqrt(Math.max(0, ra * ra - along * along));
        const ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
        consider(a.x + ux * along - uy * off, a.y + uy * along + ux * off);
        consider(a.x + ux * along + uy * off, a.y + uy * along - ux * off);
      }
    }
    done.push({ ...item, x: best?.x ?? 0, y: best?.y ?? 0 });
  }
  return done;
}

/** The smallest circle around the others, near enough: step towards whichever sticks out most. */
function enclose(circles: Circle[]): Circle {
  let x = 0, y = 0;
  const reach = () => circles.reduce((m, c) => (Math.hypot(c.x - x, c.y - y) + c.r > Math.hypot(m.x - x, m.y - y) + m.r ? c : m));
  for (let step = 0.5; step > 0.001; step *= 0.97) { const f = reach(); x += (f.x - x) * step * 0.2; y += (f.y - y) * step * 0.2; }
  const f = reach();
  return { x, y, r: Math.hypot(f.x - x, f.y - y) + f.r };
}

/** Splits large folders into their children until there are a handful of groups. */
function folders(files: FileEntry[]): Map<string, FileEntry[]> {
  const cut = (group: FileEntry[], depth: number) => {
    const out = new Map<string, FileEntry[]>();
    for (const f of group) {
      const parts = f[0].split("/").slice(0, -1);
      const key = parts.slice(0, depth).join("/");
      out.set(key, [...(out.get(key) ?? []), f]);
    }
    return out;
  };
  let groups = cut(files, 1);
  for (let depth = 2; depth < 7; depth++) {
    const next = new Map<string, FileEntry[]>();
    for (const [name, group] of groups) {
      if (group.length > files.length * 0.3 && name.split("/").length === depth - 1) for (const [n, g] of cut(group, depth)) next.set(n, g);
      else next.set(name, group);
    }
    if (next.size > 9) break;
    groups = next;
  }
  return groups;
}

/** Positions for a square drawing of the given size. */
export function layout({ files }: Digest, size: number): { files: FileCircle[]; folders: FolderCircle[] } {
  const groups = [...folders(files)].map(([name, group]) => {
    const inside = pack(group.map(([path, bytes]) => ({ path, bytes, language: languageOf(path)!, r: Math.sqrt(Math.min(Math.max(bytes, 500), 60_000)) })), 5);
    const around = enclose(inside);
    return { name, inside, around, r: around.r + (group.length > 1 ? 16 : 0) };
  });
  const placed = pack(groups, 26);
  const all = enclose(placed);
  const k = size / 2 / all.r;
  const at = (x: number, y: number, r: number): Circle => ({ x: +((x - all.x) * k + size / 2).toFixed(1), y: +((y - all.y) * k + size / 2).toFixed(1), r: +(r * k).toFixed(1) });
  return {
    folders: placed.filter((g) => g.inside.length > 1).map((g) => ({ name: g.name || "top level", ...at(g.x, g.y, g.r) })),
    files: placed.flatMap((g) => g.inside.map((f) => ({ path: f.path, bytes: f.bytes, language: f.language, ...at(g.x + f.x - g.around.x, g.y + f.y - g.around.y, f.r) }))),
  };
}
