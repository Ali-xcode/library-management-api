import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/jwt.js";
import { errorResponse } from "../utils/response.js";

export function authenticate(req, res, next) {
  const authorization = req.get("Authorization");
  const match = typeof authorization === "string"
    ? authorization.match(/^Bearer\s+(\S+)$/i)
    : null;

  if (!match) {
    return errorResponse(res, 401, "Authentication token is required");
  }

  try {
    const payload = jwt.verify(match[1], getJwtSecret());
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return errorResponse(res, 401, "Invalid or expired authentication token");
    }
    req.user = { id: payload.sub };
    return next();
  } catch (error) {
    if (error.statusCode === 500) return next(error);
    return errorResponse(res, 401, "Invalid or expired authentication token");
  }
}
