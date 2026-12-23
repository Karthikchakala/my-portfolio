"use client";

import Rise from "@/components/ui/Rise";
import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { site } from "@/data/site";
import Light from "../ui/Light";
import { LIMITS, validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";

const horizon: ComponentProps<typeof Light> = {
  wide: { at: [0.5, -0.4], radius: 1.1 },
  narrow: { at: [0.5, -0.1], radius: 1.43 },
};

const links = [
  { name: `Email ${site.email}`, tip: site.email, href: `mailto:${site.email}`, away: false, icon: "M4.500 4h15A2.500 2.500 0 0 1 22 6.500v11a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 17.500v-11A2.500 2.500 0 0 1 4.500 4Zm.4 2L12 11.600 19.100 6H4.900ZM20 7.850l-7.380 5.820a1 1 0 0 1-1.240 0L4 7.850v9.650c0 .28.22.5.5.5h15a.5.5 0 0 0 .5-.5V7.850Z" },
  { name: "GitHub", tip: "GitHub", href: site.github, away: true, icon: "M12 .297c-6.630 0-12 5.373-12 12 0 5.303 3.438 9.800 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.040-.015-2.040-3.338.724-4.042-1.610-4.042-1.610C4.422 18.070 3.633 17.700 3.633 17.700c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.070 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.930 0-1.310.465-2.380 1.235-3.220-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.300 1.230.96-.267 1.980-.399 3-.405 1.020.006 2.040.138 3 .405 2.280-1.552 3.285-1.230 3.285-1.230.645 1.653.24 2.873.12 3.176.765.84 1.230 1.910 1.230 3.220 0 4.610-2.805 5.625-5.475 5.920.42.36.81 1.096.81 2.220 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" },
  { name: "LinkedIn", tip: "LinkedIn", href: site.linkedin, away: true, icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.850 3.370-1.850 3.601 0 4.267 2.370 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z" },
];

type Status = "idle" | "sending" | "sent" | "failed";
const fields = ["name", "email", "message"] as const;
const empty: ContactInput = { name: "", email: "", message: "" };

export default function Contact() {
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState("");

  const change = (key: keyof ContactInput, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const showErrors = (found: ContactErrors) => {
    setErrors(found);
    const first = fields.find((f) => found[f]);
    if (first) form.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
    return !!first;
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending" || showErrors(validateContact(values))) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: new FormData(e.currentTarget).get("website") }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: ContactErrors };
      if (res.ok) {
        setValues(empty);
        setStatus("sent");
        return;
      }
      if (body.fields) showErrors(body.fields);
      setProblem(body.error ?? "The message was not sent.");
      setStatus("failed");
    } catch {
      setProblem("The message was not sent because the connection dropped.");
      setStatus("failed");
    }
  };

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent("From your portfolio")}&body=${encodeURIComponent(values.message)}`;

  return (
    <section id="contact" className="band contact on-dark" data-dark aria-labelledby="contact-h">
      <Light {...horizon} />
      <div className="contact-copy">
        <h2 id="contact-h"><Rise tint>Get in touch</Rise></h2>
        <p className="lead">I am open to software engineering internships and to backend, full-stack and AI/ML roles.</p>
        <ul className="contact-links">
          {links.map((l) => (
            <li key={l.name}>
              <a href={l.href} aria-label={l.name} {...(l.away && { target: "_blank", rel: "noreferrer" })}>
                <svg viewBox="0 0 24 24" aria-hidden><path fillRule="evenodd" d={l.icon} /></svg>
                <span aria-hidden>{l.tip}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {status === "sent" ? (
        <div className="contact-done" role="status">
          <h3>Message sent</h3>
          <p>I will reply to the address you gave.</p>
          <button type="button" className="btn quiet" onClick={() => setStatus("idle")}>Write another</button>
        </div>
      ) : (
        <form ref={form} onSubmit={submit} noValidate>
          {fields.map((f) => {
            const shared = {
              id: `contact-${f}`,
              name: f,
              value: values[f],
              maxLength: LIMITS[f],
              required: true,
              "aria-invalid": !!errors[f] || undefined,
              "aria-describedby": errors[f] ? `contact-${f}-error` : undefined,
            };
            return (
              <div className="field" key={f}>
                <label htmlFor={`contact-${f}`}>{{ name: "Your name", email: "Your email", message: "Message" }[f]}</label>
                {f === "message" ? (
                  <textarea {...shared} rows={4} onChange={(e) => change(f, e.target.value)} />
                ) : (
                  <input {...shared} type={f === "email" ? "email" : "text"} autoComplete={f} onChange={(e) => change(f, e.target.value)} />
                )}
                {errors[f] && <p className="error" id={`contact-${f}-error`}>{errors[f]}</p>}
              </div>
            );
          })}
          <div className="trap" aria-hidden>
            <label htmlFor="contact-website">Leave this empty</label>
            <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          {status === "failed" && (
            <p className="error" role="alert">{problem} Your text is still here. You can also <a href={mailto}>send it by email</a>.</p>
          )}
          <button className="btn light" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Send message"}</button>
        </form>
      )}
    </section>
  );
}
