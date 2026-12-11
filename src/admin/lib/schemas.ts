import { z } from "zod";

/* ==========================================================================
   WINGS STUDIOS INDIA — ADMIN ZOD VALIDATION SCHEMAS
   Enforces clean slugs, required alt text whenever an image URL exists,
   valid URLs/paths, and structured field-level error reporting.
   ========================================================================== */

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const statusSchema = z.enum(["draft", "published"]);

const optionalUrlOrPath = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      /^https?:\/\/.+/i.test(val),
    "Must be a valid https:// URL or /assets/... path.",
  );

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const categorySchema = z.object({
  label: z.string().trim().min(2, "Category name is required (min 2 chars)."),
  slug: z
    .string()
    .trim()
    .regex(SLUG_REGEX, "Use lowercase letters, numbers, and hyphens only."),
  description: z.string().trim().max(300, "Max 300 characters."),
  status: statusSchema,
});

export const projectGalleryItemSchema = z
  .object({
    id: z.string().optional(),
    media_type: z.enum(["image", "video"]),
    url: optionalUrlOrPath,
    alt_text: z.string().trim(),
    poster_url: optionalUrlOrPath,
    poster_alt: z.string().trim(),
    caption: z.string().trim().max(240, "Caption max 240 chars."),
    aspect_ratio: z.enum(["16/9", "2.39/1", "4/5", "4/3"]),
    status: statusSchema,
    sort_order: z.number().int().nonnegative(),
  })
  .superRefine((item, ctx) => {
    if (item.media_type === "image" && item.url && !item.alt_text) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["alt_text"],
        message: "Alt text is required when a gallery image is uploaded.",
      });
    }
  });

export const projectCreditSchema = z.object({
  role: z.string().trim().min(1, "Role is required."),
  name: z.string().trim().min(1, "Name is required."),
});

export const projectSchema = z
  .object({
    title: z.string().trim().min(2, "Project title is required."),
    slug: z
      .string()
      .trim()
      .regex(SLUG_REGEX, "Slug must be lowercase kebab-case (e.g. my-film)."),
    summary: z.string().trim().min(8, "Provide a short summary / logline."),
    category_id: z.string().uuid("Select a valid category.").nullable(),
    cover_image_url: optionalUrlOrPath,
    cover_image_alt: z.string().trim(),
    card_image_url: optionalUrlOrPath,
    card_image_alt: z.string().trim(),
    video_url: optionalUrlOrPath,
    year: z.coerce
      .number()
      .int()
      .min(1990, "Year must be 1990 or later.")
      .max(2050, "Year must be 2050 or earlier."),
    duration: z.string().trim().max(80, "Max 80 chars."),
    aspect_ratio: z.enum(["16/9", "2.39/1", "4/5"]),
    client_name: z.string().trim().max(160, "Max 160 chars."),
    is_concept: z.boolean(),
    is_featured: z.boolean(),
    brief: z.string().trim(),
    concept: z.string().trim(),
    approach: z.string().trim(),
    outcome: z.string().trim(),
    deliverables: z.array(z.string().trim().min(1)),
    credits: z.array(projectCreditSchema),
    gallery: z.array(projectGalleryItemSchema),
    seo_title: z.string().trim().max(120, "SEO title max 120 chars."),
    seo_description: z
      .string()
      .trim()
      .max(220, "SEO description max 220 chars."),
    og_image_url: optionalUrlOrPath,
    og_image_alt: z.string().trim(),
    status: statusSchema,
  })
  .superRefine((val, ctx) => {
    if (val.cover_image_url && !val.cover_image_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cover_image_alt"],
        message: "Cover image alt text is required when a cover image is set.",
      });
    }
    if (val.card_image_url && !val.card_image_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["card_image_alt"],
        message: "Card image alt text is required when a card image is set.",
      });
    }
    if (val.og_image_url && !val.og_image_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["og_image_alt"],
        message: "OG image alt text is required when an OG image is set.",
      });
    }
  });

export const serviceSchema = z
  .object({
    service_number: z.string().trim().min(1, "Unit number is required (e.g. 01)."),
    title: z.string().trim().min(2, "Service title is required."),
    slug: z.string().trim().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
    summary: z.string().trim().min(8, "Short summary is required."),
    description: z.string().trim().min(12, "Full description is required."),
    cover_image_url: optionalUrlOrPath,
    cover_image_alt: z.string().trim(),
    deliverables: z.array(z.string().trim().min(1)),
    workflow_highlights: z.array(z.string().trim().min(1)),
    status: statusSchema,
  })
  .superRefine((val, ctx) => {
    if (val.cover_image_url && !val.cover_image_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cover_image_alt"],
        message: "Alt text is required when a service cover image is set.",
      });
    }
  });

export const teamMemberSchema = z
  .object({
    name: z.string().trim().min(2, "Team member name is required."),
    slug: z.string().trim().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
    role: z.string().trim().min(2, "Role / title is required."),
    bio: z.string().trim().max(1200, "Bio max 1200 chars."),
    photo_url: optionalUrlOrPath,
    photo_alt: z.string().trim(),
    is_founder: z.boolean(),
    linkedin_url: optionalUrlOrPath,
    imdb_url: optionalUrlOrPath,
    status: statusSchema,
  })
  .superRefine((val, ctx) => {
    if (val.photo_url && !val.photo_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["photo_alt"],
        message: "Portrait alt text is required when a photo is set.",
      });
    }
  });

export const processStepSchema = z
  .object({
    step_number: z.string().trim().min(1, "Step number is required (e.g. 01)."),
    title: z.string().trim().min(2, "Step title is required."),
    slug: z.string().trim().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
    subtitle: z.string().trim().max(200, "Max 200 chars."),
    duration_badge: z.string().trim().max(80, "Max 80 chars."),
    description: z.string().trim().min(10, "Description is required."),
    deliverables: z.array(z.string().trim().min(1)),
    image_url: optionalUrlOrPath,
    image_alt: z.string().trim(),
    status: statusSchema,
  })
  .superRefine((val, ctx) => {
    if (val.image_url && !val.image_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["image_alt"],
        message: "Alt text is required when a stage image is set.",
      });
    }
  });

export const showreelSchema = z
  .object({
    title: z.string().trim().min(2, "Showreel title is required."),
    slug: z.string().trim().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
    caption: z.string().trim().max(300, "Max 300 chars."),
    video_url: optionalUrlOrPath,
    poster_url: optionalUrlOrPath,
    poster_alt: z.string().trim(),
    duration: z.string().trim().max(40, "Max 40 chars."),
    year: z.coerce.number().int().min(2000).max(2050),
    aspect_ratio: z.enum(["16/9", "2.39/1"]),
    status: statusSchema,
  })
  .superRefine((val, ctx) => {
    if (val.poster_url && !val.poster_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["poster_alt"],
        message: "Poster alt text is required when a poster image is set.",
      });
    }
  });

export const siteSettingsSchema = z
  .object({
    studio_name: z.string().trim().min(2, "Studio name is required."),
    short_name: z.string().trim().min(2, "Short brand name is required."),
    tagline: z.string().trim().max(200, "Max 200 chars."),
    logo_url: optionalUrlOrPath,
    logo_alt: z.string().trim(),
    brand_card_url: optionalUrlOrPath,
    brand_card_alt: z.string().trim(),
    og_image_url: optionalUrlOrPath,
    og_image_alt: z.string().trim(),
    favicon_url: optionalUrlOrPath,
    email: z.string().trim().email("Enter a valid contact email."),
    phone: z.string().trim().max(40),
    phone_href: z.string().trim().max(40),
    whatsapp_url: optionalUrlOrPath,
    address_lines: z.array(z.string().trim().min(1)),
    city: z.string().trim().min(2, "City is required."),
    google_maps_url: optionalUrlOrPath,
    availability_badge: z.string().trim().max(140),
    socials: z.object({
      instagram: optionalUrlOrPath,
      youtube: optionalUrlOrPath,
      linkedin: optionalUrlOrPath,
      facebook: optionalUrlOrPath,
      x: optionalUrlOrPath,
      vimeo: optionalUrlOrPath,
    }),
    copyright_text: z.string().trim().min(4, "Copyright text is required."),
    seo_title: z.string().trim().max(120),
    seo_description: z.string().trim().max(240),
  })
  .superRefine((val, ctx) => {
    if (val.logo_url && !val.logo_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["logo_alt"],
        message: "Logo alt text is required when a logo image is set.",
      });
    }
    if (val.brand_card_url && !val.brand_card_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["brand_card_alt"],
        message: "Brand card alt text is required when a brand card image is set.",
      });
    }
    if (val.og_image_url && !val.og_image_alt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["og_image_alt"],
        message: "OG image alt text is required when an OG image is set.",
      });
    }
  });

export const studioStatItemSchema = z.object({
  id: z.string().min(1),
  value: z.string().trim().min(1, "Stat value is required (e.g. 50+)."),
  label: z.string().trim().min(2, "Stat label is required."),
  order: z.number().int().nonnegative(),
});

export const studioPillarItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(2, "Pillar title is required."),
  description: z.string().trim().min(6, "Pillar description is required."),
  order: z.number().int().nonnegative(),
});

export const siteContentFormSchema = z.object({
  copy: z.record(z.string(), z.string()),
  stats: z.array(studioStatItemSchema),
  pillars: z.array(studioPillarItemSchema),
});

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}
