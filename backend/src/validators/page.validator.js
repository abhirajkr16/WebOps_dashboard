const { z } = require("zod");

const {
  PAGE_CATEGORIES,
  PAGE_STATUSES,
  PAGE_PRIORITIES,
} = require("../models/Page");

// Shared field definitions keep create and update validation consistent.
const pageFields = {
  title: z
    .string()
    .trim()
    .min(1, "Page title is required")
    .max(120, "Title cannot exceed 120 characters"),

  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Page slug is required")
    .max(140, "Slug cannot exceed 140 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain lowercase letters, numbers and hyphens only",
    ),

  category: z.enum(PAGE_CATEGORIES, {
    error: "Invalid page category",
  }),

  // Keep an empty string so the update service can explicitly clear this field.
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

  status: z.enum(PAGE_STATUSES, {
    error: "Invalid page status",
  }),

  priority: z.enum(PAGE_PRIORITIES, {
    error: "Invalid page priority",
  }),
};

// All required fields must be provided when creating a page.
const createPageSchema = z.object(pageFields).strict();

// PATCH accepts one or more recognized fields, but rejects an empty object.
const updatePageSchema = z
  .object(pageFields)
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one valid field is required for update",
  );

const pageIdSchema = z
  .object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid page ID"),
  })
  .strict();

const listPagesQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),

    q: z
      .string()
      .trim()
      .max(100, "Search cannot exceed 100 characters")
      .transform((value) => value || undefined)
      .optional(),

    status: z.enum(PAGE_STATUSES).optional(),
    category: z.enum(PAGE_CATEGORIES).optional(),
    priority: z.enum(PAGE_PRIORITIES).optional(),

    sortBy: z.enum(["title", "createdAt", "updatedAt"]).default("updatedAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

module.exports = {
  createPageSchema,
  updatePageSchema,
  pageIdSchema,
  listPagesQuerySchema,
};
