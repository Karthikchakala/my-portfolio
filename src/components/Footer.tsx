import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="site-foot on-dark" data-dark>
      <p>© {site.name} 2026</p>
    </footer>
  );
}
