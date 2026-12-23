"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ASSISTANT_OPEN } from "@/lib/events";
import Mark from "./ui/Mark";

const Assistant = dynamic(() => import("./Assistant"), { ssr: false });

/** The button in the corner. The chat itself loads when it is first opened. */
export default function AssistantHost() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const show = () => setOpen(true);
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
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="ask on-dark" data-open={open || undefined}>
      {open && <Assistant onClose={close} />}
      <button ref={button} type="button" className="ask-open" aria-expanded={open} aria-keyshortcuts="Control+K" onClick={() => (open ? close() : setOpen(true))}>
        <Mark />
        <span>{open ? "Close" : "Ask"}</span>
        <span className="sr-only"> the site assistant</span>
      </button>
    </div>
  );
}
