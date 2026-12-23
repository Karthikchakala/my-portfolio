import Rise from "@/components/ui/Rise";
import Link from "next/link";
import { domains } from "@/data/site";

export default function Domains() {
  return (
    <section id="domains" className="band domains" aria-labelledby="domains-h">
      <h2 id="domains-h"><Rise tint>What I work on</Rise></h2>
      <div className="domain-cols">
        {domains.map((d) => (
          <div key={d.plate} className={d.plate === "systems" ? "panel dark on-dark" : "panel"}>
            <h3>{d.title}</h3>
            <p className="domain-lead">{d.lead}</p>
            <ul>
              {d.items.map((c) => (
                <li key={c.name}>
                  <span className="cap">{c.name}</span>
                  <span className="note">{c.note}</span>
                  <Link href={c.proof.href}>{c.proof.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
