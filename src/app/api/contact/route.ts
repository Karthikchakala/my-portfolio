import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { validateContact, type ContactInput } from "@/lib/contact";

const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
/** Per instance, so it slows abuse down rather than ruling it out. */
const recent = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  for (const [key, times] of recent) if (times.every((t) => now - t > WINDOW)) recent.delete(key);
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

/** Gmail by default. SMTP_URL points the form at any other provider. */
function transport() {
  const { SMTP_URL, EMAIL_USER, EMAIL_PASS } = process.env;
  if (SMTP_URL) return nodemailer.createTransport(SMTP_URL);
  if (EMAIL_USER && EMAIL_PASS)
    return nodemailer.createTransport({ service: "gmail", auth: { user: EMAIL_USER, pass: EMAIL_PASS } });
  return null;
}

const fail = (status: number, error: string, extra?: object) => NextResponse.json({ error, ...extra }, { status });

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return fail(400, "The message could not be read.");

  const raw = body as Record<string, unknown>;
  const text = (key: string) => (typeof raw[key] === "string" ? raw[key] : "");
  const input: ContactInput = { name: text("name"), email: text("email"), message: text("message") };

  const fields = validateContact(input);
  if (Object.keys(fields).length) return fail(400, "Some fields need another look.", { fields });

  // Only bots fill the hidden field. Answer as if it worked so they do not adapt.
  if (text("website")) return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return fail(429, "That is a lot of messages in ten minutes. Please wait a little.");

  const mailer = transport();
  const to = process.env.EMAIL_USER;
  if (!mailer || !to) {
    console.error("Contact form: EMAIL_USER and EMAIL_PASS are not set.");
    return fail(503, "The contact form is not available right now.");
  }

  const name = input.name.replace(/[\r\n]+/g, " ").trim();
  try {
    await mailer.sendMail({
      from: to,
      to,
      replyTo: { name, address: input.email.trim() },
      subject: `Portfolio message from ${name}`,
      text: `${input.message.trim()}\n\n${name}\n${input.email.trim()}`,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form: sending failed.", error);
    return fail(502, "The message was not sent.");
  }
}
