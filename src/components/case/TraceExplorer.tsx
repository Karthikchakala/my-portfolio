"use client";

import { useEffect, useState } from "react";
import type { Architecture } from "@/data/types";
import ArchDiagram from "../ui/ArchDiagram";

const STEP_MS = 3200;

const KEY = [["service", "Service"], ["store", "Data store"], ["model", "Model"], ["external", "External"]] as const;

export default function TraceExplorer({ arch, name }: { arch: Architecture; name: string }) {
  const { steps, title } = arch.trace;
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const label = new Map(arch.nodes.map((n) => [n.id, n.label]));

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step >= steps.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, step, steps.length]);

  const play = () => {
    if (playing) return setPlaying(false);
    if (step < 0 || step >= steps.length - 1) setStep(0);
    setPlaying(true);
  };

  const view = {
    arch,
    live: true,
    label: `Architecture of ${name}: ${arch.nodes.map((n) => n.label).join(", ")}`,
    active: steps[step]?.at,
    from: steps[step - 1]?.at,
    seen: steps.slice(0, Math.max(step, 0)).map((s) => s.at),
  };

  return (
    <div className="trace">
      <div className="trace-fig">
        <ArchDiagram {...view} />
        <ArchDiagram {...view} tall />
        <ul className="arch-key small" aria-label="Key">
          {KEY.filter(([kind]) => arch.nodes.some((n) => (n.kind ?? "service") === kind)).map(([kind, name]) => (
            <li key={kind} data-kind={kind}>{name}</li>
          ))}
        </ul>
      </div>
      <div className="trace-steps">
        <div className="trace-head">
          <h3>{title}</h3>
          <div>
            <button type="button" className="btn" onClick={play}>{playing ? "Pause" : step >= steps.length - 1 && step > 0 ? "Play again" : "Play"}</button>
            {step >= 0 && <button type="button" className="link" onClick={() => { setPlaying(false); setStep(-1); }}>Show all</button>}
          </div>
        </div>
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => { setPlaying(false); setStep(i); }}>
                <strong>{label.get(s.at)}</strong>
                <span>{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
