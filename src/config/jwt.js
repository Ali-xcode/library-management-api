export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== "string" || secret.length < 32) {
    const error = new Error("JWT_SECRET must be configured with at least 32 characters");
    error.statusCode = 500;
    throw error;
  }
  return secret;
}

export function getJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN || "1h";
}
