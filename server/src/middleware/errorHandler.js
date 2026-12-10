export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => (e.name === "CastError" ? `Invalid value for ${e.path}` : e.message))
      .join(", ");
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.type === "entity.parse.failed") {
    message = "Request body is not valid JSON";
  } else if (err.code === 11000) {
    status = 409;
    message = "This record already exists";
  }

  if (status >= 500) {
    console.error(err);
    message = "Something went wrong";
  }

  res.status(status).json({ message });
}