"use client";

import { useSyncExternalStore } from "react";

/** One switch for all looping motion on the site. The choice is remembered. */
const KEY = "motion";
const EVENT = "motion:change";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function isMoving() {
  if (reduced()) return false;
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

function subscribe(fn: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener(EVENT, fn);
  query.addEventListener("change", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    query.removeEventListener("change", fn);
  };
}

export const useMoving = () => useSyncExternalStore(subscribe, isMoving, () => false);

export function setMoving(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private windows may refuse storage; the event below still applies the change.
  }
  window.dispatchEvent(new Event(EVENT));
}
