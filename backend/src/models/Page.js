const mongoose = require("mongoose");

const PAGE_CATEGORIES = [
  "general",
  "marketing",
  "hr",
  "legal",
  "product",
  "support",
];

const PAGE_STATUSES = ["draft", "in_review", "published", "archived"];

const PAGE_PRIORITIES = ["low", "medium", "high"];

const pageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Page title is required"],
      trim: true,
      minlength: [1, "Title cannot be empty"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },

    slug: {
      type: String,
      required: [true, "Page slug is required"],
      trim: true,
      lowercase: true,
      maxlength: [140, "Slug cannot exceed 140 characters"],
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must contain lowercase letters, numbers and hyphens only",
      ],
    },

    category: {
      type: String,
      required: [true, "Page category is required"],
      enum: {
        values: PAGE_CATEGORIES,
        message: "Invalid page category",
      },
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      set: (value) =>
        typeof value === "string" && value.trim() ? value.trim() : undefined,
    },

    status: {
      type: String,
      required: [true, "Page status is required"],
      enum: {
        values: PAGE_STATUSES,
        message: "Invalid page status",
      },
    },

    priority: {
      type: String,
      required: [true, "Page priority is required"],
      enum: {
        values: PAGE_PRIORITIES,
        message: "Invalid page priority",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "pages",
  },
);

pageSchema.index({ slug: 1 }, { unique: true });
pageSchema.index({ status: 1 });
pageSchema.index({ category: 1 });
pageSchema.index({ priority: 1 });
pageSchema.index({ createdAt: -1 });
pageSchema.index({ updatedAt: -1 });

const Page = mongoose.model("Page", pageSchema);

module.exports = Page;
module.exports.PAGE_CATEGORIES = PAGE_CATEGORIES;
module.exports.PAGE_STATUSES = PAGE_STATUSES;
module.exports.PAGE_PRIORITIES = PAGE_PRIORITIES;
