"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ASSISTANT_OPEN } from "@/lib/events";
import { genie } from "@/lib/genie";
import { useMoving } from "@/lib/motion";
import Mark from "./ui/Mark";

const load = () => import("./Assistant");
const Assistant = dynamic(load, { ssr: false });

/** The button in the corner. The chat itself loads when it is first needed. */
export default function AssistantHost() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  /** On phones the button is hidden behind the open chat, so its place is remembered. */
  const spot = useRef<DOMRect>(null);
  const panel = useRef<HTMLElement>(null);
  const run = useRef<ReturnType<typeof genie>>(null);
  const closing = useRef(false);
  const moving = useMoving();

  const show = useCallback(() => {
    const at = button.current?.getBoundingClientRect();
    if (at?.width) spot.current = at;
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      const combo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
      if (combo || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(ASSISTANT_OPEN, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(ASSISTANT_OPEN, show);
      window.removeEventListener("keydown", onKey);
    };
  }, [show]);

  // The motion switch also holds loops that only exist in the style sheet.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", !moving);
  }, [moving]);

  const ready = useCallback((el: HTMLElement | null) => {
    panel.current = el;
    if (!el) return run.current?.stop();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-still");
    if (!reduced && spot.current) run.current = genie(el, spot.current, "open");
  }, []);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    run.current?.stop();
    if (moving && panel.current && spot.current) {
      run.current = genie(panel.current, spot.current, "close");
      await run.current.done;
    }
    closing.current = false;
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }, [moving]);

  return (
    <div className="ask on-dark" data-open={open || undefined}>
      {open && <Assistant panel={ready} onClose={close} />}
      <button
        ref={button}
        type="button"
        className="ask-open"
        aria-expanded={open}
        aria-keyshortcuts="Control+K"
        onPointerEnter={load}
        onFocus={load}
        onClick={() => (open ? close() : show())}
      >
        <Mark />
        <span>{open ? "Close" : "Ask"}</span>
        <span className="sr-only"> the site assistant</span>
      </button>
    </div>
  );
}
