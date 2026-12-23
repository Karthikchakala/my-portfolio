import type { ReactNode } from "react";

/** A MacBook seen from the front: the project fills the display, with the camera in a notch, above an aluminium deck. */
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
