const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "The requested endpoint was not found",
  });
};

module.exports = notFound;
