import { z } from "zod";

/* ==========================================================================
   WINGS STUDIOS INDIA — SHARED CONTACT BRIEF ZOD CONTRACT
   Used by both ContactPage.tsx (client validation) and netlify/functions/contact.ts
   (authoritative server validation). Contains zero secrets.
   ========================================================================== */

export const MIN_FORM_FILL_MS = 2500;

export const BUDGET_RANGE_OPTIONS = [
  "Under ₹5L (Previs / Edit / Post)",
  "₹5L – ₹20L (Digital Commercial)",
  "₹20L – ₹75L (Campaign / Multi-Day Shoot)",
  "₹75L+ (Series / Multi-Film Slate)",
  "To be scoped with producer",
] as const;

export const TIMELINE_OPTIONS = [
  "Immediate (Within 2–4 weeks)",
  "Next Quarter (1–3 months)",
  "In Development / Script Stage",
  "Flexible Schedule",
] as const;

export const contactSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid work email address (e.g. name@company.com).")
    .max(254, "Email must be 254 characters or fewer."),
  company: z
    .string()
    .trim()
    .min(2, "Please enter your company, brand, or agency name.")
    .max(160, "Company / brand must be 160 characters or fewer."),
  projectType: z
    .string()
    .trim()
    .min(2, "Please select a project type.")
    .max(120, "Project type must be 120 characters or fewer."),
  budgetRange: z
    .string()
    .trim()
    .max(120, "Budget range must be 120 characters or fewer.")
    .optional()
    .default(""),
  timeline: z
    .string()
    .trim()
    .min(2, "Please select your target timeline.")
    .max(120, "Timeline must be 120 characters or fewer."),
  brief: z
    .string()
    .trim()
    .min(
      20,
      "Please share at least 20 characters about your project, deliverables, or deck link.",
    )
    .max(6000, "Brief must be 6,000 characters or fewer."),
  consent: z.boolean().refine((val) => val === true, {
    message: "Please confirm you agree to our Privacy Policy before submitting.",
  }),
  /** Hidden anti-bot honeypot field — legitimate users never touch this. */
  website: z.string().max(400).optional().default(""),
  /** Client epoch timestamp (ms) recorded when the form rendered. */
  formStartedAt: z.number().int().positive(),
});

export type ContactSubmissionPayload = z.infer<typeof contactSubmissionSchema>;

export type ContactFieldErrorKey =
  | "name"
  | "email"
  | "company"
  | "projectType"
  | "budgetRange"
  | "timeline"
  | "brief"
  | "consent";

export type ContactFieldErrors = Partial<Record<ContactFieldErrorKey, string>>;

export function formatContactZodErrors(
  error: z.ZodError,
): ContactFieldErrors {
  const fieldErrors: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as ContactFieldErrorKey | undefined;
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}
