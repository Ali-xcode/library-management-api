export function successResponse(res, statusCode, message, data) {
  return res.status(statusCode).json({ success: true, message, data });
}

export function errorResponse(res, statusCode, message, errors) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
}
