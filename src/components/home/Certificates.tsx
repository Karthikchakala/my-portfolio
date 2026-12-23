"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { record } from "@/data/site";

const SIZE = { width: 2000, height: 1414 };
const items = record.certificates;

/** The real certificates. Each opens larger; without JavaScript the link opens the image itself. */
export default function Certificates() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<(typeof items)[number] | null>(null);

  return (
    <>
      <ul className="certs" aria-labelledby="certs-h">
        {items.map((c) => (
          <li key={c.what} className="cert">
            <a
              href={c.image}
              aria-label={`View certificate: ${c.what}, ${c.by}`}
              onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                e.preventDefault();
                setOpen(c);
                dialog.current?.showModal();
              }}
            >
              <Image src={c.image} {...SIZE} alt="" quality={90} sizes="(min-width: 1100px) 24vw, (min-width: 640px) 46vw, 90vw" />
            </a>
            <h4>{c.what}</h4>
            <p>{c.by}</p>
            <p className="grade">{c.grade}</p>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="cert-view on-dark"
        aria-label={open ? `${open.what} certificate` : "Certificate"}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        {open && (
          <div>
            <Image src={open.image} {...SIZE} alt={`${open.what} certificate from ${open.by}, awarded to Karthik Chakala. ${open.grade}.`} quality={90} sizes="(min-width: 1300px) 1200px, 94vw" />
            <p>
              <a href={open.image} target="_blank" rel="noreferrer">Open full size</a>
              <button type="button" onClick={() => dialog.current?.close()}>Close</button>
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
