import { errorResponse } from "../utils/response.js";

export function notFound(req, res) {
  return errorResponse(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}
