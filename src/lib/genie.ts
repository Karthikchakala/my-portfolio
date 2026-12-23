const STRIPS = 22;
const FRAMES = 34;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

interface Edge { x: number; y: number; w: number }

/** Maps a strip onto the shape between two level edges, so neighbouring strips meet without steps. */
function slant(top: Edge, foot: Edge, w: number, h: number) {
  const k = top.w / foot.w;
  const drop = Math.max(foot.y - top.y, 0.01);
  const m = [top.w / w, 0, 0, 0, (foot.x * k - top.x) / h, ((top.y + drop) * k - top.y) / h, 0, (k - 1) / h, 0, 0, 1, 0, top.x, top.y, 0, 1];
  return `matrix3d(${m.map((n) => n.toFixed(7)).join(",")})`;
}

/**
 * Pours a panel into a button, or back out of it, the way macOS minimises a window.
 * The panel is copied into thin strips, and each strip follows the curve of the funnel.
 * Only transforms and opacity move, so it stays cheap. Resolves when the panel has settled.
 */
export function genie(panel: HTMLElement, button: DOMRect, way: "open" | "close"): { done: Promise<void>; stop: () => void } {
  const box = panel.getBoundingClientRect();
  const end = Math.max(button.top + button.height / 2, box.bottom);
  const reach = end - box.top;
  const h = box.height / STRIPS;
  const log = panel.querySelector(".chat-log")?.scrollTop ?? 0;

  const layer = document.createElement("div");
  layer.className = "genie";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;

  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const strip = document.createElement("div");
    const copy = panel.cloneNode(true) as HTMLElement;
    copy.removeAttribute("role");
    copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    Object.assign(copy.style, { width: `${box.width}px`, height: `${box.height}px`, marginTop: `${-i * h}px` });
    // One pixel of overlap hides the seams.
    Object.assign(strip.style, { left: `${box.left}px`, top: `${box.top + i * h}px`, width: `${box.width}px`, height: `${h + 1}px` });
    strip.append(copy);
    layer.append(strip);
    return strip;
  });
  panel.before(layer);
  if (log) layer.querySelectorAll(".chat-log").forEach((el) => { el.scrollTop = log; });
  // Unseen but still there, so typing can start at once.
  panel.style.opacity = "0";

  const frames = (i: number) =>
    Array.from({ length: FRAMES + 1 }, (_, f) => {
      const t = f / FRAMES;
      // First the sides bend towards the button, then the panel slides down the funnel.
      const bend = smooth(clamp(t / 0.5));
      const slide = reach * clamp((t - 0.18) / 0.82) ** 1.7;
      const edge = (at: number) => {
        const y = Math.min(at + slide, reach);
        const pull = smooth(clamp(y / reach)) * bend;
        return { y: y - i * h, x: (button.left - box.left) * pull, w: box.width + (button.width - box.width) * pull };
      };
      return { transform: slant(edge(i * h), edge((i + 1) * h), box.width, h), opacity: slide > 0 && i * h + slide >= reach - 1 ? 0 : 1 };
    });

  const moves = strips.map((strip, i) =>
    strip.animate(frames(i), { duration: way === "open" ? 560 : 500, direction: way === "open" ? "reverse" : "normal", fill: "both", easing: "linear" }),
  );
  const stop = () => {
    layer.remove();
    panel.style.opacity = "";
  };
  const done = Promise.all(moves.map((m) => m.finished)).then(
    () => { if (way === "open") stop(); },
    () => undefined,
  );
  return { done, stop };
}
