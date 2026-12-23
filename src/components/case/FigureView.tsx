"use client";

import { useState } from "react";
import type { Figure } from "@/data/types";
import Segmented from "../ui/Segmented";

export default function FigureView({ figure }: { figure: Figure }) {
  const [pick, setPick] = useState(0);
  const options = figure.kind === "bars" ? figure.groups : figure.kind === "ranges" ? figure.metrics : [];

  return (
    <figure className="plot">
      <figcaption>
        <h3>{figure.title}</h3>
        <p className="ui">{figure.note}</p>
      </figcaption>
      {options.length > 1 && (
        <Segmented label="Figure view" value={String(pick)} onChange={(v) => setPick(Number(v))} options={options.map((o, i) => ({ value: String(i), label: o.label }))} />
      )}

      {figure.kind === "bars" && (() => {
        const group = figure.groups[pick]!;
        return (
          <>
            <dl className="bars">
              {group.bars.map((b) => (
                <div key={b.label} data-lead={b.lead}>
                  <dt>{b.label}</dt>
                  <dd><i style={{ width: `${(b.value / figure.max) * 100}%` }} /><span>{b.value.toFixed(figure.digits)}</span></dd>
                </div>
              ))}
            </dl>
            <p className="ui plot-say" role="status">{group.note}</p>
          </>
        );
      })()}

      {figure.kind === "ranges" && (() => {
        const m = figure.metrics[pick]!;
        const top = Math.max(...m.rows.map((r) => r.max)) * 1.04;
        const pct = (n: number) => `${(n / top) * 100}%`;
        return (
          <dl className="ranges">
            {m.rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>
                  <span className="lane" aria-hidden>
                    <i style={{ left: pct(r.min), width: pct(r.max - r.min) }} />
                    <b style={{ left: pct(r.mean) }} />
                  </span>
                  <span className="val">
                    <strong>{r.mean.toFixed(m.digits)}</strong> {m.unit}
                    <span className="small"> {r.min.toFixed(m.digits)} to {r.max.toFixed(m.digits)}</span>
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        );
      })()}

      {figure.kind === "table" && (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={figure.title}>
          <table>
            <thead><tr>{figure.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {figure.rows.map(([head, ...cells]) => (
                <tr key={head}><th scope="row">{head}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="small">Source: {figure.source}</p>
    </figure>
  );
}
