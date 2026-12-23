import Image from "next/image";
import type { ComponentProps } from "react";
import { intro, sides, site } from "@/data/site";
import type Light from "../ui/Light";
import ResumeMenu from "../ui/ResumeMenu";
import HeroSky from "./HeroSky";

const ring: ComponentProps<typeof Light> = {
  wide: { at: [0.5, 0.565], radius: 0.345 },
  narrow: { at: [0.5, 0.635], radius: 0.46 },
};

/**
 * The first screen holds still while the page scrolls: the name gives way to
 * the two kinds of work, one on each side of the portrait.
 */
export default function Hero() {
  return (
    <section className="hero on-dark" data-dark aria-labelledby="name">
      <div className="hero-pin">
        <HeroSky {...ring} dawn={1} />
        <div className="hero-photo">
          <Image src="/images/karthik.webp" alt="Portrait of Karthik Chakala" width={1024} height={1024} sizes="(max-width: 899px) 120vw, 90vh" preload />
        </div>
        <div className="hero-copy">
          <h1 id="name">{site.name}</h1>
          <p className="hero-title">{intro}</p>
          <div className="hero-actions">
            <a className="btn light" href="#work">See my work</a>
            <ResumeMenu className="btn quiet" up />
          </div>
        </div>
        <div className="hero-sides">
          {sides.map((s) => (
            <div key={s.title}>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
