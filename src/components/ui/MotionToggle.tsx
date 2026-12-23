"use client";

import { useEffect } from "react";
import { setMoving, useMoving } from "@/lib/motion";

export default function MotionToggle() {
  const moving = useMoving();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", !moving);
  }, [moving]);
  return (
    <button type="button" className="motion-toggle" onClick={() => setMoving(!moving)}>
      {moving ? "Pause motion" : "Play motion"}
    </button>
  );
}
