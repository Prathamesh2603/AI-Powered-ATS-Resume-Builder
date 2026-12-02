export const pageNotFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route Not Found: ${req.originalUrl}`
  });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === "production"
      ? "Something went wrong."
      : err.message
  });
};