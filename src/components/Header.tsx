"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { site } from "@/data/site";
import { openAssistant } from "@/lib/events";
import Mark from "./ui/Mark";

const links = [
  { id: "work", label: "Work" },
  { id: "stack", label: "Skills" },
  { id: "about", label: "About" },
  { id: "github", label: "GitHub" },
  { id: "contact", label: "Contact" },
  { id: "resume", label: "Résumé" },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("");
  const [dark, setDark] = useState(path === "/" || path.startsWith("/work"));
  const menuBtn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState("");
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => {
    if (path !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSection(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main > *").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [path]);

  // The bar takes the tone of whatever is directly beneath it.
  useEffect(() => {
    const under = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) under[e.isIntersecting ? "add" : "delete"](e.target);
        setDark(under.size > 0);
      },
      { rootMargin: "-63px 0px -85% 0px" },
    );
    document.querySelectorAll("[data-dark]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuBtn.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 861px)");
    const onWide = () => setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const current = path === "/" ? (section === "projects" ? "work" : section) : path.startsWith("/work") ? "work" : "";

  // One highlight slides between the links: under the pointer, otherwise on the current section.
  const lit = hovered || current;
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const place = () => {
      const a = lit && lit !== "resume" && ul.querySelector<HTMLElement>(`[data-id="${lit}"]`);
      setPill(a && a.offsetWidth ? { x: a.offsetLeft, w: a.offsetWidth } : null);
    };
    place();
    const sizes = new ResizeObserver(place);
    sizes.observe(ul);
    return () => sizes.disconnect();
  }, [lit]);

  return (
    <header className="site-head" data-over={dark || open || undefined} data-clear={(path === "/" && section === "" && !open) || undefined}>
      <div className="bar">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <Mark />
          {site.name}
        </Link>
        <nav className="site-nav" id="site-nav" aria-label="Main" data-open={open}>
          <ul ref={list} onPointerLeave={() => setHovered("")}>
            {links.map((l, i) => (
              <li key={l.id} className={`nav-${l.id}`} style={{ "--i": i } as CSSProperties}>
                <Link
                  href={`/#${l.id}`}
                  data-id={l.id}
                  aria-current={current === l.id ? "true" : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(l.id)}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="nav-pill" aria-hidden data-on={pill ? true : undefined} style={pill ? { width: pill.w, transform: `translateX(${pill.x}px)` } : undefined} />
          </ul>
          <div className="menu-extra">
            <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <button type="button" onClick={() => { setOpen(false); openAssistant(); }}>Ask the assistant</button>
          </div>
        </nav>
        <button ref={menuBtn} type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
          <span className="sr-only">{open ? "Close" : "Menu"}</span>
          <i aria-hidden />
        </button>
      </div>
    </header>
  );
}
