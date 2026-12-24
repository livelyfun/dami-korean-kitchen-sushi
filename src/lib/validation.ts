import { z } from "zod";

// Strictly browser-safe shared validation module (no node:* or DB imports)

export const RESERVATION_CODE_RE = /^DAMI-[A-F0-9]{6}$/;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = ["video/mp4", "video/webm"] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;

export const RESERVED_ADMIN_PREFIXES = [
  "/",
  "/api",
  "/menu",
  "/blog",
  "/about",
  "/contact",
  "/privacy",
  "/docs",
  "/reservations",
  "/cms-internal",
  "/_next",
  "/images",
  "/videos",
  "/data",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
] as const;

export function normalizeAdminPath(raw: string): string {
  let trimmed = raw.trim().toLowerCase();
  if (!trimmed.startsWith("/")) {
    trimmed = `/${trimmed}`;
  }
  if (trimmed.length > 1) {
    trimmed = trimmed.replace(/\/+$/, "");
  }
  return trimmed;
}

export function validateAdminPath(
  raw: string
): { ok: true; path: string } | { ok: false; error: string } {
  const normalized = normalizeAdminPath(raw);
  if (normalized.length < 2 || normalized.length > 64) {
    return {
      ok: false,
      error:
        "Admin path must be between 2 and 64 characters (e.g. /admin or /dami-portal).",
    };
  }
  if (
    !/^\/[a-z0-9][a-z0-9/-]*$/.test(normalized) ||
    normalized.includes("//") ||
    normalized.endsWith("-")
  ) {
    return {
      ok: false,
      error:
        "Admin path must start with '/' and contain only lowercase letters, numbers, hyphens, or single slashes.",
    };
  }
  for (const reserved of RESERVED_ADMIN_PREFIXES) {
    if (reserved === "/" && normalized === "/") {
      return { ok: false, error: "Admin path cannot be '/'." };
    }
    if (
      reserved !== "/" &&
      (normalized === reserved || normalized.startsWith(`${reserved}/`))
    ) {
      return {
        ok: false,
        error: `Admin path '${normalized}' conflicts with reserved public or system route '${reserved}'.`,
      };
    }
  }
  return { ok: true, path: normalized };
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeRelativeOrHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !CONTROL_CHARS_RE.test(trimmed);
  }
  return isSafeHttpUrl(trimmed);
}

export function isSafeTelHref(href: string): boolean {
  return /^tel:\+?[0-9\s().-]{6,25}$/.test(href.trim());
}

export function isValidPhoneNumber(phone: string): boolean {
  const trimmed = phone.trim();
  if (!/^[+\d][\d\s().-]{5,29}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}

export function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function getBucharestTodayYmd(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Bucharest",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

function ymdToUtcMs(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function isBookingDateInRange(
  dateStr: string
): { ok: true } | { ok: false; error: string } {
  if (!isValidCalendarDate(dateStr)) {
    return { ok: false, error: "Select a valid calendar date." };
  }
  const todayStr = getBucharestTodayYmd();
  const diffDays = Math.round(
    (ymdToUtcMs(dateStr) - ymdToUtcMs(todayStr)) / 86_400_000
  );
  if (diffDays < 0) {
    return { ok: false, error: "Please choose today or a future date." };
  }
  if (diffDays > 180) {
    return {
      ok: false,
      error: "Online bookings are available up to 180 days in advance.",
    };
  }
  return { ok: true };
}

export function isSundayDate(dateStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0;
}

export function isWithinOpeningHours(dateStr: string, timeStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) return false;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) return false;
  const [hh, mm] = timeStr.split(":").map(Number);
  const mins = hh * 60 + mm;
  const lastSeating = isSundayDate(dateStr) ? 20 * 60 + 30 : 21 * 60 + 30;
  return mins >= 12 * 60 && mins <= lastSeating;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too weak" | "Weak" | "Fair" | "Strong" | "Very strong";
  checks: {
    minLength: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    symbol: boolean;
  };
  isValid: boolean;
}

export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 10,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;
  const isValid = passedCount === 5;

  let score: 0 | 1 | 2 | 3 | 4 = 0;
  let label: PasswordStrengthResult["label"] = "Too weak";

  if (password.length === 0 || passedCount <= 1) {
    score = 0;
    label = "Too weak";
  } else if (passedCount === 2) {
    score = 1;
    label = "Weak";
  } else if (passedCount === 3) {
    score = 2;
    label = "Fair";
  } else if (passedCount === 4) {
    score = 3;
    label = "Strong";
  } else {
    score = 4;
    label = "Very strong";
  }

  return { score, label, checks, isValid };
}

export function extractFieldErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    if (!map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}

// =====================================================================
// Shared Zod Schemas (Client & Server)
// =====================================================================

export const reservationFormSchema = z
  .object({
    guestName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(100, "Name must be 100 characters or fewer.")
      .refine(
        (v) => !CONTROL_CHARS_RE.test(v),
        "Name contains invalid characters."
      ),
    guestEmail: z
      .string()
      .trim()
      .max(120, "Email address is too long.")
      .email("Enter a valid email address (e.g. you@example.com)."),
    guestPhone: z
      .string()
      .trim()
      .refine(
        isValidPhoneNumber,
        "Enter a valid phone number (7–15 digits, e.g. +40 770 000 000)."
      ),
    partySize: z.coerce
      .number()
      .int("Party size must be a whole number.")
      .min(1, "Party size must be at least 1 guest.")
      .max(20, "For parties over 20 guests, please call +40 770 282 015."),
    reservationDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid reservation date.")
      .superRefine((val, ctx) => {
        const res = isBookingDateInRange(val);
        if (!res.ok) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: res.error,
          });
        }
      }),
    reservationTime: z
      .string()
      .trim()
      .regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Select a valid 24-hour reservation time (HH:MM)."
      ),
    seatingPreference: z
      .enum([
        "Indoor Dining",
        "Korean BBQ Table",
        "Sushi Counter",
        "Quiet Corner",
      ])
      .default("Indoor Dining"),
    specialRequests: z
      .string()
      .trim()
      .max(500, "Special requests must be 500 characters or fewer.")
      .optional()
      .default(""),
    companyFax: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      isValidCalendarDate(data.reservationDate) &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(data.reservationTime) &&
      !isWithinOpeningHours(data.reservationDate, data.reservationTime)
    ) {
      const sun = isSundayDate(data.reservationDate);
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reservationTime"],
        message: sun
          ? "Sunday seating hours are 12:00 – 20:30 (we close at 21:00)."
          : "Mon–Sat seating hours are 12:00 – 21:30 (we close at 22:00).",
      });
    }
  });

export const cmsLoginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Enter your administrator username.")
    .max(48, "Username is too long."),
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(128, "Password is too long."),
});

const safeOptionalRelativeOrHttpUrl = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine(
    (v) => v === "" || isSafeRelativeOrHttpUrl(v),
    "Use a relative path starting with / or an http(s):// URL."
  );

const safeRequiredRelativeOrHttpUrl = z
  .string()
  .trim()
  .min(1, "A valid URL or path is required.")
  .max(500, "URL is too long.")
  .refine(
    isSafeRelativeOrHttpUrl,
    "Use a relative path starting with / or an http(s):// URL."
  );

export const cmsMenuItemBaseSchema = z.object({
  id: z.number().int().positive().optional(),
  categoryId: z.coerce
    .number()
    .int()
    .positive("Select a menu category."),
  slug: z
    .string()
    .trim()
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(
      /^$|^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens."
    )
    .optional()
    .default(""),
  name: z
    .string()
    .trim()
    .max(120, "Dish name must be 120 characters or fewer.")
    .optional()
    .default(""),
  nameKo: z
    .string()
    .trim()
    .max(80, "Korean name must be 80 characters or fewer.")
    .optional()
    .default(""),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters.")
    .max(500, "Description must be 500 characters or fewer."),
  priceRon: z.coerce
    .number()
    .min(0.5, "Price must be at least 0.50 RON.")
    .max(9999, "Price cannot exceed 9,999 RON."),
  weightGrams: z.coerce
    .number()
    .int("Weight must be a whole number in grams.")
    .min(1, "Weight must be at least 1g.")
    .max(5000, "Weight cannot exceed 5,000g.")
    .nullable()
    .optional(),
  spiceLevel: z.coerce.number().int().min(0).max(3).default(0),
  dietaryTags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  isSignature: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  storageKey: z.string().trim().max(180).nullable().optional(),
  imageUrl: safeOptionalRelativeOrHttpUrl.nullable().optional(),
  imageAlt: z.string().trim().max(240).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(10),
});

export const cmsCreateMenuItemSchema = cmsMenuItemBaseSchema.refine(
  (d) => d.name.length >= 1 || d.nameKo.length >= 1,
  { message: "Enter a dish name in English, Korean, or both." }
);

export const cmsUpdateMenuItemSchema = cmsMenuItemBaseSchema
  .extend({ id: z.coerce.number().int().positive() })
  .refine((d) => d.name.length >= 1 || d.nameKo.length >= 1, {
    message: "Enter a dish name in English, Korean, or both.",
  });

export const cmsCategoryBaseSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z
    .string()
    .trim()
    .max(64, "Slug must be 64 characters or fewer.")
    .regex(
      /^$|^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens."
    )
    .optional()
    .default(""),
  name: z
    .string()
    .trim()
    .max(100, "Category name must be 100 characters or fewer.")
    .optional()
    .default(""),
  nameKo: z
    .string()
    .trim()
    .max(80, "Korean name must be 80 characters or fewer.")
    .optional()
    .default(""),
  description: z
    .string()
    .trim()
    .max(400, "Description must be 400 characters or fewer.")
    .nullable()
    .optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

export const cmsCreateCategorySchema = cmsCategoryBaseSchema.refine(
  (d) => d.name.length >= 1 || d.nameKo.length >= 1,
  { message: "Enter a category name in English, Korean, or both." }
);

export const cmsUpdateCategorySchema = cmsCategoryBaseSchema
  .extend({ id: z.coerce.number().int().positive() })
  .refine((d) => d.name.length >= 1 || d.nameKo.length >= 1, {
    message: "Enter a category name in English, Korean, or both.",
  });

export const cmsHeroSlideBaseSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z
    .string()
    .trim()
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(
      /^$|^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens."
    )
    .optional()
    .default(""),
  eyebrowKo: z
    .string()
    .trim()
    .max(100, "Korean eyebrow must be 100 characters or fewer.")
    .optional()
    .default(""),
  title: z
    .string()
    .trim()
    .max(140, "Headline must be 140 characters or fewer.")
    .optional()
    .default(""),
  subtitle: z.string().trim().max(120).nullable().optional(),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters.")
    .max(500, "Description must be 500 characters or fewer."),
  ctaLabel: z
    .string()
    .trim()
    .min(2, "CTA label must be at least 2 characters.")
    .max(60, "CTA label must be 60 characters or fewer."),
  ctaHref: safeRequiredRelativeOrHttpUrl,
  storageKey: z.string().trim().max(180).nullable().optional(),
  imageUrl: safeRequiredRelativeOrHttpUrl,
  imageAlt: z
    .string()
    .trim()
    .min(2, "Image alt text must be at least 2 characters.")
    .max(240, "Image alt text must be 240 characters or fewer."),
  videoUrl: safeOptionalRelativeOrHttpUrl.nullable().optional(),
  posterUrl: safeOptionalRelativeOrHttpUrl.nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

export const cmsCreateHeroSlideSchema = cmsHeroSlideBaseSchema.refine(
  (d) => d.title.length >= 1 || d.eyebrowKo.length >= 1,
  { message: "Enter a slide headline in English, Korean, or both." }
);

export const cmsUpdateHeroSlideSchema = cmsHeroSlideBaseSchema
  .extend({ id: z.coerce.number().int().positive() })
  .refine((d) => d.title.length >= 1 || d.eyebrowKo.length >= 1, {
    message: "Enter a slide headline in English, Korean, or both.",
  });

export const cmsReviewSchema = z.object({
  id: z.number().int().positive().optional(),
  authorName: z
    .string()
    .trim()
    .min(2, "Author name must be at least 2 characters.")
    .max(80, "Author name must be 80 characters or fewer."),
  source: z
    .string()
    .trim()
    .min(2, "Source must be at least 2 characters.")
    .max(60, "Source must be 60 characters or fewer.")
    .default("Google Maps"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z
    .string()
    .trim()
    .min(5, "Quote must be at least 5 characters.")
    .max(600, "Quote must be 600 characters or fewer."),
  visitType: z.string().trim().max(80).nullable().optional(),
  isFeatured: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
});

export const cmsUpdateReviewSchema = cmsReviewSchema.extend({
  id: z.coerce.number().int().positive(),
});

export const cmsFaqSchema = z.object({
  id: z.number().int().positive().optional(),
  question: z
    .string()
    .trim()
    .min(5, "Question must be at least 5 characters.")
    .max(240, "Question must be 240 characters or fewer."),
  answer: z
    .string()
    .trim()
    .min(5, "Answer must be at least 5 characters.")
    .max(1000, "Answer must be 1,000 characters or fewer."),
  category: z
    .string()
    .trim()
    .min(2, "Category must be at least 2 characters.")
    .max(48, "Category must be 48 characters or fewer.")
    .default("general"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

export const cmsUpdateFaqSchema = cmsFaqSchema.extend({
  id: z.coerce.number().int().positive(),
});

const safeOptionalHttpUrl = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine(
    (v) => v === "" || isSafeHttpUrl(v),
    "Enter a valid http:// or https:// URL."
  );

export const cmsSiteProfileSchema = z.object({
  brandName: z
    .string()
    .trim()
    .min(1, "Brand name is required.")
    .max(80, "Brand name must be 80 characters or fewer."),
  tagline: z
    .string()
    .trim()
    .min(2, "Tagline must be at least 2 characters.")
    .max(120),
  subline: z.string().trim().min(2).max(160),
  address: z
    .string()
    .trim()
    .min(4, "Address must be at least 4 characters.")
    .max(200),
  neighborhood: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(2).max(20),
  phone: z
    .string()
    .trim()
    .refine(isValidPhoneNumber, "Enter a valid phone number (7–15 digits)."),
  phoneHref: z
    .string()
    .trim()
    .refine(isSafeTelHref, "Phone link must use the tel:+... format."),
  email: z.string().trim().email("Enter a valid contact email address."),
  hoursWeekday: z.string().trim().min(3).max(120),
  hoursSunday: z.string().trim().min(3).max(120),
  rating: z.coerce
    .number()
    .min(1, "Rating must be between 1.0 and 5.0.")
    .max(5, "Rating must be between 1.0 and 5.0."),
  reviewCount: z.coerce
    .number()
    .int()
    .min(0, "Review count cannot be negative."),
  mapsUrl: z
    .string()
    .trim()
    .refine(isSafeHttpUrl, "Google Maps URL must start with https:// or http://."),
  coordinates: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
  }),
  priceRange: z.string().trim().min(1).max(10),
  logoUrl: safeOptionalRelativeOrHttpUrl.optional(),
  socialLinks: z
    .object({
      facebook: safeOptionalHttpUrl.optional(),
      instagram: safeOptionalHttpUrl.optional(),
    })
    .optional(),
  videoUrls: z
    .object({
      heroCinematic: safeRequiredRelativeOrHttpUrl,
      locationMapTour: safeRequiredRelativeOrHttpUrl,
      signatureCraft: safeRequiredRelativeOrHttpUrl,
    })
    .optional(),
});

export const cmsSecuritySettingsSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Current password is required to save security changes."),
  adminPath: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const check = validateAdminPath(val);
      if (!check.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: check.error,
        });
      }
    }),
  username: z
    .string()
    .trim()
    .min(2, "Username must be at least 2 characters.")
    .max(48, "Username must be 48 characters or fewer.")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username can only contain letters, numbers, dots, underscores, and hyphens."
    ),
  newPassword: z
    .string()
    .optional()
    .default("")
    .superRefine((val, ctx) => {
      const trimmed = val.trim();
      if (!trimmed) return;
      const strength = evaluatePasswordStrength(trimmed);
      if (!strength.isValid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "New password must be 10+ characters with uppercase, lowercase, number, and symbol.",
        });
      }
    }),
});
