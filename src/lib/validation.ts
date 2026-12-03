import { z } from "zod";

/** Mobile number: digits with an optional leading +; spaces/dashes/brackets ignored. A bare Indian 10-digit mobile gets +91. */
export function normalizePhone(raw: string): string | null {
  const s = raw.replace(/[\s\-().]/g, "");
  if (/^[6-9][0-9]{9}$/.test(s)) return "+91" + s;
  if (/^0?[6-9][0-9]{9}$/.test(s)) return "+91" + s.slice(-10);
  return /^\+[1-9][0-9]{7,14}$/.test(s) ? s : null;
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(10, "Use at least 10 characters").max(128),
  phone: z.string().trim().optional().default(""),
  marketing: z.string().optional(),
}).superRefine((d, ctx) => {
  // The mobile number is optional but must be valid when given.
  if (d.phone && !normalizePhone(d.phone)) ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter a valid mobile number, e.g. +91 98765 43210" });
}).transform((d) => ({ ...d, phone: normalizePhone(d.phone) }));

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(128),
});

export const LANGUAGES = ["English", "Hindi", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Sanskrit"] as const;
