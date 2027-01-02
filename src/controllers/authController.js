import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtExpiresIn, getJwtSecret } from "../config/jwt.js";
import { errorResponse, successResponse } from "../utils/response.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bcryptRounds = 12;
const maxPasswordBytes = 72;

function safeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email
  };
}

function isDuplicateEmail(error) {
  return error?.code === 11000 &&
    Object.prototype.hasOwnProperty.call(error.keyPattern || {}, "email");
}

export async function register(req, res, next) {
  const { name, email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const errors = [];

  if (typeof name !== "string" || !name.trim()) {
    errors.push({ field: "name", message: "Name is required" });
  }
  if (!emailPattern.test(normalizedEmail)) {
    errors.push({ field: "email", message: "A valid email is required" });
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.push({ field: "password", message: "Password must be at least 8 characters" });
  } else if (Buffer.byteLength(password, "utf8") > maxPasswordBytes) {
    errors.push({ field: "password", message: "Password must not exceed 72 UTF-8 bytes" });
  }

  if (errors.length) {
    return errorResponse(res, 400, "Invalid registration data", errors);
  }

  try {
    if (await User.findOne({ email: normalizedEmail })) {
      return errorResponse(res, 409, "An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(password, bcryptRounds);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash
    });
    return successResponse(res, 201, "User registered successfully", safeUser(user));
  } catch (error) {
    if (isDuplicateEmail(error)) {
      return errorResponse(res, 409, "An account with this email already exists");
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (
    !emailPattern.test(normalizedEmail) ||
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > maxPasswordBytes
  ) {
    return errorResponse(res, 401, "Invalid email or password");
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return errorResponse(res, 401, "Invalid email or password");
    }

    const token = jwt.sign(
      { sub: String(user._id) },
      getJwtSecret(),
      { expiresIn: getJwtExpiresIn() }
    );
    return successResponse(res, 200, "Login successful", {
      token,
      user: safeUser(user)
    });
  } catch (error) {
    return next(error);
  }
}
