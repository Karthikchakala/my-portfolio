import type { ArchNode, Architecture } from "@/data/types";

const CELL = { u: 190, v: 118 };
const NODE = { w: 154, h: 66 };
/** Turned a quarter for phones: rows become columns, so text stays readable. */
const TALL = { u: 104, v: 162 };

interface Props {
  arch: Architecture;
  label: string;
  tall?: boolean;
  /** Keep the wide drawing on phones, for small decorative previews. */
  fixed?: boolean;
  /** Sends small markers along the edges. */
  live?: boolean;
  active?: string;
  seen?: string[];
  from?: string;
}

export default function ArchDiagram({ arch, label, tall, fixed, live, active, seen = [], from }: Props) {
  const cell = tall ? TALL : CELL;
  const byId = new Map(arch.nodes.map((n) => [n.id, n]));
  const cols = Math.max(...arch.nodes.map((n) => n.x)) + 1;
  const rows = Math.max(...arch.nodes.map((n) => n.y)) + 1;

  // (u, v) runs along the flow; `place` turns it into page coordinates.
  const place = (u: number, v: number) => (tall ? `${v} ${u}` : `${u} ${v}`);
  const centre = (n: ArchNode) => ({ u: n.x * cell.u + cell.u / 2, v: n.y * cell.v + cell.v / 2 });

  const route = (a: ArchNode, b: ArchNode) => {
    const p = centre(a);
    const q = centre(b);
    if (a.x === b.x || a.y === b.y) return `M${place(p.u, p.v)}L${place(q.u, q.v)}`;
    const mid = (p.u + q.u) / 2;
    return `M${place(p.u, p.v)}L${place(mid, p.v)}L${place(mid, q.v)}L${place(q.u, q.v)}`;
  };

  const width = tall ? rows * cell.v : cols * cell.u;
  const height = tall ? cols * cell.u : rows * cell.v;
  const isLit = (a: string, b: string) =>
    !!active && !!from && ((a === from && b === active) || (b === from && a === active));

  return (
    <svg
      className={`arch ${tall ? "tall" : "wide"}${fixed ? " fixed" : ""}`}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      data-tracing={active ? "true" : undefined}
    >
      {arch.edges.map(([a, b]) => {
        const from = byId.get(a);
        const to = byId.get(b);
        if (!from || !to) return null;
        return <path key={`${a}-${b}`} className="edge" d={route(from, to)} data-on={isLit(a, b) || undefined} />;
      })}
      {live && !active && arch.edges.map(([a, b], i) => {
        const from = byId.get(a);
        const to = byId.get(b);
        if (!from || !to) return null;
        return <circle key={`p-${a}-${b}`} className="packet" r={6} style={{ offsetPath: `path("${route(from, to)}")`, animationDelay: `${(from.x * 0.7 + i * 0.13).toFixed(2)}s` }} />;
      })}
      {/* Solid backing, so edges stay hidden behind nodes that are dimmed during a trace. */}
      {arch.nodes.map((n) => {
        const { u, v } = centre(n);
        const [cx, cy] = tall ? [v, u] : [u, v];
        return <rect key={n.id} className="back" x={cx - NODE.w / 2} y={cy - NODE.h / 2} width={NODE.w} height={NODE.h} rx={n.kind === "model" ? NODE.h / 2 : 0} />;
      })}
      {arch.nodes.map((n) => {
        const { u, v } = centre(n);
        const [cx, cy] = tall ? [v, u] : [u, v];
        const r = n.kind === "model" ? NODE.h / 2 : 0;
        return (
          <g
            key={n.id}
            className="node"
            data-kind={n.kind ?? "service"}
            data-on={n.id === active || undefined}
            data-seen={seen.includes(n.id) || undefined}
            transform={`translate(${cx} ${cy})`}
          >
            <rect className="halo" x={-NODE.w / 2 - 6} y={-NODE.h / 2 - 6} width={NODE.w + 12} height={NODE.h + 12} rx={r && r + 6} />
            <rect className="shape" x={-NODE.w / 2} y={-NODE.h / 2} width={NODE.w} height={NODE.h} rx={r} />
            <text className="t1" y={n.sub ? -3 : 6}>{n.label}</text>
            {n.sub && <text className="t2" y={17}>{n.sub}</text>}
          </g>
        );
      })}
    </svg>
  );
}
