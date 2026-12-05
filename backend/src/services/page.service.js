const Page = require("../models/Page");
const ApiError = require("../utils/ApiError");

// Escape special regex characters so search input is treated as plain text.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAllPages = async (query) => {
  const { page, limit, q, status, category, priority, sortBy, sortOrder } =
    query;

  const filter = {};

  // Each supplied filter narrows the same query, so they work together.
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;

  if (q) {
    const searchRegex = new RegExp(escapeRegex(q), "i");

    filter.$or = [{ title: searchRegex }, { slug: searchRegex }];
  }

  // Use the ID as a tie-breaker when multiple pages share the same sort value.
  const sortDirection = sortOrder === "asc" ? 1 : -1;

  const sort = {
    [sortBy]: sortDirection,
    _id: sortDirection,
  };
  const skip = (page - 1) * limit;

  // Fetch the current page and total count together.
  const [pages, totalRecords] = await Promise.all([
    Page.find(filter).sort(sort).skip(skip).limit(limit).lean(),

    Page.countDocuments(filter),
  ]);

  return {
    pages,
    meta: {
      page,
      limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
    },
  };
};

const getPageById = async (id) => {
  const page = await Page.findById(id).lean();

  if (!page) {
    throw new ApiError(404, "This page no longer exists.");
  }

  return page;
};

const createPage = async (data) => {
  // The database's unique slug index protects against duplicate slugs.
  const page = await Page.create(data);

  return page;
};

const updatePage = async (id, data) => {
  const updateData = { ...data };
  const updateOperation = {};

  // An empty description means the existing value should be removed.
  if (updateData.description === "") {
    delete updateData.description;
    updateOperation.$unset = { description: 1 };
  }

  if (Object.keys(updateData).length > 0) {
    updateOperation.$set = updateData;
  }

  const page = await Page.findByIdAndUpdate(id, updateOperation, {
    new: true,
    runValidators: true,
  });

  if (!page) {
    throw new ApiError(404, "This page no longer exists.");
  }

  return page;
};

const deletePage = async (id) => {
  const page = await Page.findByIdAndDelete(id);

  if (!page) {
    throw new ApiError(404, "This page no longer exists.");
  }

  return page;
};

module.exports = {
  getAllPages,
  getPageById,
  createPage,
  updatePage,
  deletePage,
};
