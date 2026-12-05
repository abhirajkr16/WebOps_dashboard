const pageService = require("../services/page.service");

// Return a filtered and paginated list of pages.
const getAllPages = async (req, res) => {
  const result = await pageService.getAllPages(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Pages retrieved successfully",
    data: result.pages,
    meta: result.meta,
  });
};

// Return one page by its MongoDB ID.
const getPageById = async (req, res) => {
  const page = await pageService.getPageById(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Page retrieved successfully",
    data: page,
  });
};

// Create a page using the validated request body.
const createPage = async (req, res) => {
  const page = await pageService.createPage(req.validated.body);

  res.status(201).json({
    success: true,
    message: "Page created successfully",
    data: page,
  });
};

// Update only the fields supplied by the client.
const updatePage = async (req, res) => {
  const page = await pageService.updatePage(
    req.validated.params.id,
    req.validated.body,
  );

  res.status(200).json({
    success: true,
    message: "Page updated successfully",
    data: page,
  });
};

// Permanently delete the selected page.
const deletePage = async (req, res) => {
  await pageService.deletePage(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Page deleted successfully",
  });
};

module.exports = {
  getAllPages,
  getPageById,
  createPage,
  updatePage,
  deletePage,
};
