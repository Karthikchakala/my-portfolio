import type { CSSProperties } from "react";
import { record } from "@/data/site";
import Rise from "../ui/Rise";
import Certificates from "./Certificates";

/** Drawn on a 1200 by 500 field. Each stage sits on the curve at its `at` point. */
const CURVE = "M170 350C300 350 370 235 500 235S710 330 850 330 1010 190 1130 190";
const FIELD = { width: 1200, height: 500 };

export default function Education() {
  return (
    <div id="education" className="band record">
      <div className="campus on-dark">
        <div className="campus-light" aria-hidden />
        <div className="campus-head">
          <p className="tag">Academic journey</p>
          <h2 id="education-h"><Rise>My Education</Rise></h2>
        </div>

        <div className="journey">
          <div className="journey-line" aria-hidden>
            <svg viewBox={`0 0 ${FIELD.width} ${FIELD.height}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="journey-ink" gradientUnits="userSpaceOnUse" x1="170" x2="1130" y1="0" y2="0">
                <stop offset="0" stopColor="#a8c8e6" stopOpacity="0.55" /><stop offset="0.45" stopColor="#f7f1ec" /><stop offset="0.75" stopColor="#e0a988" /><stop offset="1" stopColor="#e0a988" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={CURVE} stroke="url(#journey-ink)" />
          </svg>
          <i className="spark" />
          </div>
          <ol>
            {record.stages.map((s) => (
              <li key={s.title} data-side={s.side} style={{ "--px": `${(s.at[0] / FIELD.width) * 100}%`, "--py": `${(s.at[1] / FIELD.height) * 100}%` } as CSSProperties}>
                <p className="stage">{s.stage}</p>
                <i aria-hidden />
                <div>
                  <h3>{s.title}</h3>
                  <p className="where">{s.where}</p>
                  <p className="focus">{s.focus}</p>
                  <p className="score">{s.score}</p>
                  <p className="when">{s.when}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <h3 className="certs-h" id="certs-h">Certifications</h3>
        <Certificates />
        <p className="small courses"><strong>Also certified:</strong> {record.alsoCertified}.<br /><strong>Coursework:</strong> {record.coursework.join(", ")}.</p>
      </div>
    </div>
  );
}
