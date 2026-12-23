import { record } from "@/data/site";
import Hive from "../ui/Hive";
import Rise from "../ui/Rise";
import Certificates from "./Certificates";

/** Line drawings on a 24-unit square, one for each stage in site.ts. */
const GLYPHS: Record<(typeof record.stages)[number]["stage"], string> = {
  Foundations: "M12 6.500C10 4.800 7 4.300 3.500 4.500v13.500c3.500-.2 6.500.3 8.500 2 2-1.700 5-2.200 8.500-2V4.500C17 4.300 14 4.800 12 6.500ZM12 6.500V20",
  Specialization: "M12 13.200a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400ZM12 16.200c5.200 0 9.500-1.900 9.500-4.200S17.200 7.800 12 7.800 2.500 9.700 2.500 12s4.300 4.200 9.500 4.200ZM8.400 14.100c2.600 4.500 6.400 7.300 8.400 6.100s1.400-5.800-1.200-10.300-6.400-7.300-8.400-6.100-1.400 5.800 1.200 10.300ZM15.600 14.100c-2.600 4.500-6.400 7.300-8.400 6.100s-1.400-5.800 1.200-10.300 6.400-7.300 8.400-6.100 1.400 5.800-1.200 10.300Z",
  Engineering: "M12 4 1.800 9 12 14l10.200-5L12 4ZM6 11.200V16.500c1.600 1.700 3.700 2.500 6 2.500s4.400-.8 6-2.500v-5.300M22.200 9v6",
};

export default function Education() {
  return (
    <div id="education" className="band record">
      <div className="campus">
        <div className="campus-head">
          <p className="tag">Academic journey</p>
          <h2 id="education-h"><Rise>My Education</Rise></h2>
        </div>

        <ol className="stages">
          {record.stages.map((s, i) => {
            const glyph = <svg viewBox="0 0 24 24" aria-hidden><path d={GLYPHS[s.stage]} /></svg>;
            return (
              <li key={s.title}>
                <Hive seed={i}>
                  <div className="hive-mark" aria-hidden>{glyph}</div>
                  <div className="hive-badge" aria-hidden>{glyph}</div>
                  <div className="hive-text">
                    <p className="stage">{s.stage} <span>{s.when}</span></p>
                    <h3>{s.title}</h3>
                    <p className="where">{s.where}</p>
                    <p className="focus">{s.focus}</p>
                    <p className="score">{s.score}</p>
                  </div>
                </Hive>
              </li>
            );
          })}
        </ol>

        <h3 className="certs-h" id="certs-h">Certifications</h3>
        <Certificates />
        <p className="small courses"><strong>Also certified:</strong> {record.alsoCertified}.<br /><strong>Coursework:</strong> {record.coursework.join(", ")}.</p>
      </div>
    </div>
  );
}
