/** One set of rules, used by the form and again by the API. */
export interface ContactInput {
  name: string;
  email: string;
  message: string;
}
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const LIMITS = { name: 100, email: 200, message: 4000 } as const;

export function validateContact({ name, email, message }: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (!name.trim()) errors.name = "Add your name so I know who is writing.";
  else if (name.length > LIMITS.name) errors.name = `Keep it under ${LIMITS.name} characters.`;
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email.trim()) || email.length > LIMITS.email)
    errors.email = "Enter an address I can reply to, like name@company.com.";
  if (message.trim().length < 10) errors.message = "Write at least a sentence.";
  else if (message.length > LIMITS.message) errors.message = `Keep it under ${LIMITS.message} characters.`;
  return errors;
}
