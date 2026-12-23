import { site } from "@/data/site";
import MotionToggle from "./ui/MotionToggle";

export default function Footer() {
  return (
    <footer className="site-foot on-dark" data-dark>
      <p>{site.name}</p>
      <ul>
        <li><a href={`mailto:${site.email}`}>Email</a></li>
        <li><a href={site.github} target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
        <li><a href={`${site.github}/my-portfolio`} target="_blank" rel="noreferrer">Site source</a></li>
        <li><MotionToggle /></li>
      </ul>
    </footer>
  );
}
