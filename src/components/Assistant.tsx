"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { ask, STARTERS, type Reply } from "@/lib/ask";
import { setMoving, useMoving } from "@/lib/motion";
import Mark from "./ui/Mark";

interface Turn {
  id: number;
  question: string;
  reply?: Reply;
}

const KEY = "assistant";
const LIMIT = 200;

/** The conversation lasts as long as the tab does. */
function restore(): Turn[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? (saved as Turn[]).filter((t) => t.reply) : [];
  } catch {
    return [];
  }
}

export default function Assistant({ panel, onClose }: { panel: (el: HTMLElement | null) => void; onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const [turns, setTurns] = useState(restore);
  const [seen] = useState(turns.length);
  const [value, setValue] = useState("");
  const [recall, setRecall] = useState(0);
  const moving = useMoving();

  const waiting = turns.at(-1)?.reply === undefined && turns.length > 0;
  const next = waiting ? [] : (turns.at(-1)?.reply?.next ?? []);

  useEffect(() => {
    // On a phone, opening the keyboard straight away would hide the suggestions.
    if (window.matchMedia("(hover: hover)").matches) input.current?.focus({ preventScroll: true });
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(turns.slice(-30)));
    } catch {
      // Private windows may refuse storage; the chat still works.
    }
    const last = log.current?.querySelector<HTMLElement>(".turn:last-of-type");
    // Long answers start at the question, so they are read from the top.
    if (last) log.current?.scrollTo({ top: last.offsetTop - 16, behavior: moving ? "smooth" : "auto" });
  }, [turns, moving]);

  const send = (raw: string) => {
    const question = raw.trim().slice(0, LIMIT);
    if (!question || waiting) return;
    setValue("");
    setRecall(0);
    const topic = turns.findLast((t) => t.reply?.topic)?.reply?.topic;
    let reply = ask(question, topic);
    if (reply.action === "clear") return setTurns([]);
    if (reply.action === "motion") {
      setMoving(!moving);
      reply = { text: moving ? "Animations paused. Type motion to play them again." : "Animations playing." };
    }
    const id = (turns.at(-1)?.id ?? 0) + 1;
    setTurns((t) => [...t, { id, question }]);
    // Looking an answer up takes no time. The short pause shows where it will appear.
    timer.current = window.setTimeout(() => setTurns((t) => t.map((x) => (x.id === id ? { ...x, reply } : x))), moving ? 520 : 0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    const at = Math.min(turns.length, Math.max(0, recall + (e.key === "ArrowUp" ? 1 : -1)));
    e.preventDefault();
    setRecall(at);
    setValue(at ? turns.at(-at)!.question : "");
  };

  return (
    <section ref={panel} className="chat" role="dialog" aria-label="Site assistant" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}>
      <div className="chat-top">
        <Mark />
        <div>
          <h2>Ask about my work</h2>
          <p>From this site only</p>
        </div>
        {turns.length > 0 && <button type="button" onClick={() => { window.clearTimeout(timer.current); setTurns([]); input.current?.focus(); }}>Clear</button>}
        <button type="button" className="chat-close" onClick={onClose} aria-label="Close assistant">
          <svg viewBox="0 0 20 20" aria-hidden><path d="m5 5 10 10M15 5 5 15" /></svg>
        </button>
      </div>

      <div className="chat-log" ref={log} role="log" aria-live="polite" aria-label="Conversation" tabIndex={0}>
        {!turns.length && (
          <>
            <p className="chat-hello">I look up answers in the case studies, skills, education and résumés here. When something is not on the site, I say so.</p>
            <ul className="chat-start" aria-label="Questions to start with">
              {STARTERS.map((q) => <li key={q}><button type="button" onClick={() => send(q)}>{q}</button></li>)}
            </ul>
          </>
        )}
        {turns.map((t, n) => (
          <article key={t.id} className="turn" data-new={n >= seen || undefined}>
            <p className="chat-q"><span className="sr-only">You asked: </span>{t.question}</p>
            {t.reply ? (
              <div className="chat-a">
                <p>{t.reply.text}</p>
                {t.reply.points && (
                  <ul>
                    {t.reply.points.map((x, i) => <li key={i} style={{ "--i": i + 1 } as CSSProperties}>{x}</li>)}
                  </ul>
                )}
                {t.reply.links && (
                  <p className="chat-links">
                    {t.reply.links.map((l) =>
                      l.href.startsWith("/") && !l.href.endsWith(".pdf") ? (
                        <Link key={l.href} href={l.href} onClick={() => { if (window.matchMedia("(max-width: 700px)").matches) onClose(); }}>{l.label}</Link>
                      ) : (
                        <a key={l.href} href={l.href} target={l.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">{l.label}</a>
                      ),
                    )}
                  </p>
                )}
              </div>
            ) : (
              <p className="chat-wait"><span className="sr-only">Looking it up</span><i /><i /><i /></p>
            )}
          </article>
        ))}
      </div>

      {next.length > 0 && (
        <ul className="chat-next" aria-label="Suggested questions">
          {next.map((q) => <li key={q}><button type="button" onClick={() => send(q)}>{q}</button></li>)}
        </ul>
      )}

      <form onSubmit={(e: FormEvent) => { e.preventDefault(); send(value); }}>
        <span aria-hidden>&gt;</span>
        <input
          ref={input}
          id="ask-input"
          aria-label="Your question"
          placeholder="Type a question"
          value={value}
          maxLength={LIMIT}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button type="submit" aria-label="Send" disabled={!value.trim() || waiting}>
          <svg viewBox="0 0 20 20" aria-hidden><path d="M10 16V4M5 9l5-5 5 5" /></svg>
        </button>
      </form>
    </section>
  );
}
