import Rise from "@/components/ui/Rise";
import Image from "next/image";
import { resumes } from "@/data/site";

export default function Resumes() {
  return (
    <section id="resume" className="band resumes" aria-labelledby="resume-h">
      <h2 id="resume-h"><Rise tint>Résumé</Rise></h2>
      <div className="sheets">
        {[resumes.systems, resumes.research].map((cv) => (
          <article key={cv.file} className="sheet">
            <div className="sheet-page" aria-hidden>
              <Image src={cv.preview} alt="" width={745} height={1053} sizes="(max-width: 700px) 40vw, 18vw" />
            </div>
            <div className="sheet-copy">
              <h3>{cv.title}</h3>
              <p>{cv.lead}</p>
              <ul className="small">{cv.covers.map((c) => <li key={c}>{c}</li>)}</ul>
              <div className="sheet-actions">
                <a className="btn" href={cv.file} download>Download PDF</a>
                <a className="link" href={cv.file} target="_blank" rel="noreferrer">View</a>
              </div>
              <p className="small">One page, {cv.size}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
