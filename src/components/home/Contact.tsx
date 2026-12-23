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
        <a className="contact-mail" href={`mailto:${site.email}`}>{site.email}</a>
        <ul className="contact-links">
          <li><a className="link" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a className="link" href={site.github} target="_blank" rel="noreferrer">GitHub</a></li>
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
                  <textarea {...shared} rows={6} onChange={(e) => change(f, e.target.value)} />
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
