require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Page = require("../models/Page");

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(10, 0, 0, 0);
  return date;
};

const pages = [
  {
    title: "Homepage",
    slug: "home",
    category: "general",
    description: "Main landing page of the website",
    status: "published",
    priority: "high",
    createdAt: daysAgo(0),
  },
  {
    title: "About Us",
    slug: "about-us",
    category: "general",
    description: "Company background and mission",
    status: "published",
    priority: "medium",
    createdAt: daysAgo(1),
  },
  {
    title: "Careers",
    slug: "careers",
    category: "hr",
    description: "Career opportunities and job openings",
    status: "draft",
    priority: "high",
    createdAt: daysAgo(0),
  },
  {
    title: "Privacy Policy",
    slug: "privacy-policy",
    category: "legal",
    description: "Privacy and personal data policies",
    status: "published",
    priority: "high",
    createdAt: daysAgo(3),
  },
  {
    title: "Terms and Conditions",
    slug: "terms-and-conditions",
    category: "legal",
    description: "Website terms and conditions",
    status: "in_review",
    priority: "medium",
    createdAt: daysAgo(2),
  },
  {
    title: "Our Services",
    slug: "services",
    category: "marketing",
    description: "Overview of company services",
    status: "published",
    priority: "high",
    createdAt: daysAgo(4),
  },
  {
    title: "Contact Us",
    slug: "contact-us",
    category: "support",
    description: "Contact information and support channels",
    status: "published",
    priority: "medium",
    createdAt: daysAgo(1),
  },
  {
    title: "Product Overview",
    slug: "product-overview",
    category: "product",
    description: "Introduction to our products",
    status: "in_review",
    priority: "high",
    createdAt: daysAgo(5),
  },
  {
    title: "Frequently Asked Questions",
    slug: "faq",
    category: "support",
    description: "Common customer questions",
    status: "draft",
    priority: "low",
    createdAt: daysAgo(2),
  },
  {
    title: "Our Team",
    slug: "our-team",
    category: "hr",
    description: "Meet the people behind the company",
    status: "published",
    priority: "low",
    createdAt: daysAgo(6),
  },
  {
    title: "Customer Success Stories",
    slug: "customer-success",
    category: "marketing",
    description: "Customer experiences and case studies",
    status: "draft",
    priority: "medium",
    createdAt: daysAgo(3),
  },
  {
    title: "Product Documentation",
    slug: "product-documentation",
    category: "product",
    description: "Guides and product documentation",
    status: "archived",
    priority: "low",
    createdAt: daysAgo(6),
  },
  {
    title: "Cookie Policy",
    slug: "cookie-policy",
    category: "legal",
    description: "Cookie usage and tracking information",
    status: "in_review",
    priority: "medium",
    createdAt: daysAgo(4),
  },
  {
    title: "Support Center",
    slug: "support-center",
    category: "support",
    description: "Customer support resources",
    status: "draft",
    priority: "high",
    createdAt: daysAgo(5),
  },
  {
    title: "Company News",
    slug: "company-news",
    category: "marketing",
    description: "Company announcements and updates",
    status: "archived",
    priority: "low",
    createdAt: daysAgo(1),
  },
];

const seedPages = async () => {
  try {
    await connectDB();

    const existingCount = await Page.countDocuments();

    if (existingCount > 0) {
      console.log(`Seed skipped: ${existingCount} page records already exist.`);
      return;
    }

    await Page.insertMany(pages);

    console.log(`Successfully seeded ${pages.length} pages.`);

    const summary = await Page.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    console.log("Status distribution:", summary);
  } finally {
    await mongoose.disconnect();
  }
};

seedPages().catch((error) => {
  console.error("Database seeding failed:", error.message);
  process.exitCode = 1;
});
