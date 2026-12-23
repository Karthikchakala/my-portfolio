"use client";

import { setMoving, useMoving } from "@/lib/motion";

export default function MotionToggle() {
  const moving = useMoving();
  return (
    <button type="button" className="motion-toggle" onClick={() => setMoving(!moving)}>
      {moving ? "Pause motion" : "Play motion"}
    </button>
  );
}
