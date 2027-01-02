import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import Book from "../src/models/Book.js";
import Member from "../src/models/Member.js";
import User from "../src/models/User.js";

process.env.JWT_SECRET = "test-secret-that-is-at-least-thirty-two-characters";
process.env.JWT_EXPIRES_IN = "1h";

const secret = process.env.JWT_SECRET;
const originalUserFindOne = User.findOne;
const originalUserCreate = User.create;
const originalBookFind = Book.find;
const originalMemberFind = Member.find;

function createUser(overrides = {}) {
  return new User({
    _id: new mongoose.Types.ObjectId(),
    name: "Avery Reader",
    email: "avery@example.com",
    passwordHash: "$2b$12$invalid-hash-for-unmatched-user",
    ...overrides
  });
}

test("registration validates input and returns a password hash-free user", async () => {
  let savedUser;
  User.findOne = async () => null;
  User.create = async (attributes) => {
    savedUser = new User({ _id: new mongoose.Types.ObjectId(), ...attributes });
    return savedUser;
  };

  try {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: " Avery Reader ", email: "AVERY@example.com", password: "correct-horse" });

    assert.equal(response.status, 201);
    assert.equal(savedUser.email, "avery@example.com");
    assert.notEqual(savedUser.passwordHash, "correct-horse");
    assert.equal(await bcrypt.compare("correct-horse", savedUser.passwordHash), true);
    assert.equal("passwordHash" in response.body.data, false);
    assert.equal("password" in response.body.data, false);
    assert.equal(response.body.data.name, "Avery Reader");
  } finally {
    User.findOne = originalUserFindOne;
    User.create = originalUserCreate;
  }
});

test("registration rejects invalid fields and duplicate email addresses", async () => {
  const invalidResponse = await request(app)
    .post("/api/auth/register")
    .send({ name: "", email: "not-an-email", password: "short" });
  assert.equal(invalidResponse.status, 400);

  User.findOne = async () => createUser();
  try {
    const duplicateResponse = await request(app)
      .post("/api/auth/register")
      .send({ name: "Avery Reader", email: "avery@example.com", password: "correct-horse" });
    assert.equal(duplicateResponse.status, 409);
    assert.match(duplicateResponse.body.message, /already exists/);
  } finally {
    User.findOne = originalUserFindOne;
  }
});

test("login returns a signed token and safe user data for valid credentials", async () => {
  const passwordHash = await bcrypt.hash("correct-horse", 4);
  const user = createUser({ passwordHash });
  User.findOne = () => ({ select: async () => user });

  try {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "AVERY@example.com", password: "correct-horse" });

    assert.equal(response.status, 200);
    assert.equal(jwt.verify(response.body.data.token, secret).sub, String(user._id));
    assert.equal(response.body.data.user.email, "avery@example.com");
    assert.equal("passwordHash" in response.body.data.user, false);
  } finally {
    User.findOne = originalUserFindOne;
  }
});

test("login uses the same unauthorized response for unknown users and wrong passwords", async () => {
  User.findOne = () => ({ select: async () => null });
  try {
    const unknownUser = await request(app)
      .post("/api/auth/login")
      .send({ email: "unknown@example.com", password: "correct-horse" });
    assert.equal(unknownUser.status, 401);
    assert.equal(unknownUser.body.message, "Invalid email or password");

    const wrongPassword = createUser();
    User.findOne = () => ({ select: async () => wrongPassword });
    const invalidPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: "avery@example.com", password: "wrong-password" });
    assert.equal(invalidPassword.status, 401);
    assert.equal(invalidPassword.body.message, unknownUser.body.message);
  } finally {
    User.findOne = originalUserFindOne;
  }
});

test("Book and Member CRUD routes require a valid, unexpired bearer token", async () => {
  Book.find = () => ({ sort: async () => [] });
  Member.find = () => ({ sort: async () => [] });
  const protectedRequests = [
    request(app).get("/api/books"),
    request(app).get("/api/books/64b000000000000000000000"),
    request(app).post("/api/books"),
    request(app).put("/api/books/64b000000000000000000000"),
    request(app).delete("/api/books/64b000000000000000000000"),
    request(app).get("/api/members"),
    request(app).get("/api/members/64b000000000000000000000"),
    request(app).post("/api/members"),
    request(app).put("/api/members/64b000000000000000000000"),
    request(app).delete("/api/members/64b000000000000000000000")
  ];

  try {
    const missingTokens = await Promise.all(protectedRequests);
    assert.ok(missingTokens.every((response) => response.status === 401));

    const books = await request(app)
      .get("/api/books")
      .set("Authorization", `Bearer ${jwt.sign({ sub: "test-user" }, secret)}`);
    const members = await request(app)
      .get("/api/members")
      .set("Authorization", `Bearer ${jwt.sign({ sub: "test-user" }, secret)}`);
    assert.equal(books.status, 200);
    assert.equal(members.status, 200);

    const invalid = await request(app)
      .get("/api/books")
      .set("Authorization", "Bearer not-a-valid-token");
    const expired = await request(app)
      .get("/api/members")
      .set("Authorization", `Bearer ${jwt.sign({ sub: "test-user" }, secret, { expiresIn: "-1s" })}`);
    assert.equal(invalid.status, 401);
    assert.equal(expired.status, 401);
  } finally {
    Book.find = originalBookFind;
    Member.find = originalMemberFind;
  }
});
