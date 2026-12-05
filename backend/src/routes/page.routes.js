const express = require("express");

const pageController = require("../controllers/page.controller");
const validate = require("../middleware/validate.middleware");

const {
  createPageSchema,
  updatePageSchema,
  pageIdSchema,
  listPagesQuerySchema,
} = require("../validators/page.validator");

const router = express.Router();

// List pages with validated search, filters, sorting and pagination.
router.get(
  "/",
  validate(listPagesQuerySchema, "query"),
  pageController.getAllPages,
);

// Create a new page.
router.post("/", validate(createPageSchema, "body"), pageController.createPage);

// Validate the ID before fetching a page.
router.get(
  "/:id",
  validate(pageIdSchema, "params"),
  pageController.getPageById,
);

// Apply partial updates to an existing page.
router.patch(
  "/:id",
  validate(pageIdSchema, "params"),
  validate(updatePageSchema, "body"),
  pageController.updatePage,
);

// Permanently delete a page.
router.delete(
  "/:id",
  validate(pageIdSchema, "params"),
  pageController.deletePage,
);

module.exports = router;
