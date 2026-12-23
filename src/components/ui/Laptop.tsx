import type { ReactNode } from "react";

/** An aluminium laptop: black bezel, notch, hinge and a deck with a thumb groove. */
export default function Laptop({ children }: { children: ReactNode }) {
  return (
    <div className="laptop">
      <div className="laptop-lid">
        <div className="laptop-screen">{children}</div>
        <i className="laptop-notch" aria-hidden />
      </div>
      <div className="laptop-base" aria-hidden><i /></div>
    </div>
  );
}
