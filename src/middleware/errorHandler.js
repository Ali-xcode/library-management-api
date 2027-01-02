import { errorResponse } from "../utils/response.js";

export function errorHandler(error, req, res, next) {
  void next;

  if (error?.statusCode === 409) {
    return errorResponse(res, 409, error.message);
  }

  if (error instanceof SyntaxError && "body" in error) {
    return errorResponse(res, 400, "Invalid JSON request body");
  }

  if (error?.type === "entity.too.large") {
    return errorResponse(res, 413, "Request body is too large");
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

  const candidateStatus = error.statusCode || error.status;
  const statusCode = Number.isInteger(candidateStatus) &&
    candidateStatus >= 400 && candidateStatus < 600
    ? candidateStatus
    : 500;
  const message = statusCode === 500
    ? "An unexpected server error occurred"
    : error.message;

  return errorResponse(res, statusCode, message);
}
