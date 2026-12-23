import About from "@/components/home/About";
import Contact from "@/components/home/Contact";
import Domains from "@/components/home/Domains";
import Github from "@/components/home/Github";
import Hero from "@/components/home/Hero";
import Showcase from "@/components/home/Showcase";
import StackMap from "@/components/home/StackMap";
import Work from "@/components/home/Work";
import Sky from "@/components/ui/Sky";
import { site } from "@/data/site";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  image: `${site.url}/images/karthik.webp`,
  jobTitle: "Software and AI/ML engineer",
  affiliation: { "@type": "CollegeOrUniversity", name: "IIIT Kurnool" },
  sameAs: [site.github, site.linkedin],
};

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />
      <div className="flow">
        <Sky />
        <Showcase />
        <Work />
      </div>
      <Domains />
      <StackMap />
      <About />
      <Github />
      <Contact />
    </main>
  );
}
