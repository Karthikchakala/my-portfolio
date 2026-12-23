import type { Project } from "@/data/types";
import ArchDiagram from "./ArchDiagram";
import Film from "./Film";

/** What a project shows on the home page: its footage, its diagram, or the diagram followed by pictures. */
export default function Screen({ project, sizes, active = true }: { project: Project; sizes: string; active?: boolean }) {
  const { film, arch, name } = project;
  const diagram = <div className="screen-arch"><ArchDiagram arch={arch} fixed live={active} label={`Architecture of ${name}`} /></div>;
  if (!film) return diagram;
  return <Film film={film} sizes={sizes} active={active} intro={film.kind === "stills" && film.withArch ? diagram : undefined} />;
}
