/** Which side of the work something belongs to. */
export type Plate = "systems" | "research" | "both";

export const CATEGORIES = [
  "Full-Stack",
  "Backend",
  "AI / ML",
  "Research",
  "Cloud / DevOps",
  "Real-Time",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface ArchNode {
  id: string;
  label: string;
  sub?: string;
  /** Grid column and row; the diagram is laid out on whole cells. */
  x: number;
  y: number;
  kind?: "client" | "service" | "store" | "model" | "external";
}

export interface TraceStep {
  at: string;
  text: string;
}

export interface Architecture {
  nodes: ArchNode[];
  edges: [from: string, to: string][];
  trace: { title: string; steps: TraceStep[] };
}

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

/** Footage shown on the home page and at the top of a case study. */
export type Film =
  | { kind: "stills"; frames: Shot[]; /** Crop both sides equally, for interfaces with empty margins. */ centred?: boolean; /** Never crop on the laptop, for interfaces that fill their width. */ whole?: boolean; /** On the home page, the architecture diagram plays first. */ withArch?: boolean }
  | { kind: "video"; sources: { src: string; type: string }[]; poster: string; width: number; height: number; alt: string; caption: string };

export interface BarFigure {
  kind: "bars";
  title: string;
  /** What the reader should take from the figure. */
  note: string;
  source: string;
  max: number;
  digits: number;
  groups: { label: string; note: string; bars: { label: string; value: number; lead?: boolean }[] }[];
}

export interface RangeFigure {
  kind: "ranges";
  title: string;
  note: string;
  source: string;
  metrics: {
    label: string;
    unit: string;
    digits: number;
    rows: { label: string; min: number; mean: number; max: number }[];
  }[];
}

export interface TableFigure {
  kind: "table";
  title: string;
  note: string;
  source: string;
  head: string[];
  rows: string[][];
}

export type Figure = BarFigure | RangeFigure | TableFigure;

export interface Project {
  slug: string;
  name: string;
  kicker: string;
  plate: Plate;
  categories: Category[];
  status: "Completed" | "Academic project" | "Research";
  period: string;
  /** Date of the last commit on GitHub. Places the project on the timeline. */
  lastCommit: string;
  role: string;
  summary: string;
  problem: string;
  solution: string;
  /** Technology ids from `stack.ts`; drives the evidence matrix. */
  stack: string[];
  arch: Architecture;
  features: string[];
  choices: { pick: string; why: string }[];
  challenges: { title: string; body: string }[];
  results: string[];
  figure?: Figure;
  limits: string[];
  film?: Film;
  repo: string;
  live?: string;
  /** Said plainly on the page when there is no public deployment. */
  deployment: string;
  related: string[];
}
