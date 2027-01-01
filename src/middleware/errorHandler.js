import { errorResponse } from "../utils/response.js";

export function errorHandler(error, req, res, next) {
  void next;

  if (error instanceof SyntaxError && "body" in error) {
    return errorResponse(res, 400, "Invalid JSON request body");
  }

  if (error?.name === "CastError") {
    return errorResponse(res, 400, "Invalid MongoDB ObjectId");
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
    const resource = field === "isbn" ? "A book with this ISBN" : "A member with this email";
    return errorResponse(res, 400, `${resource} already exists`);
  }

  if (error?.name === "ValidationError") {
    const errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message
    }));
    return errorResponse(res, 400, "Invalid input", errors);
  }

  const statusCode = error.statusCode || error.status || 500;
  const message = statusCode === 500
    ? "An unexpected server error occurred"
    : error.message;

  return errorResponse(res, statusCode, message);
}
