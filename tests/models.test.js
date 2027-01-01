import test from "node:test";
import assert from "node:assert/strict";
import Book from "../src/models/Book.js";
import Member from "../src/models/Member.js";

test("book schema accepts a valid ISBN-13", async () => {
  const book = new Book({
    title: "Introduction to Computer Science",
    author: "John Smith",
    isbn: "978-1-23456-789-7",
    publishedYear: 2024
  });
  await assert.doesNotReject(() => book.validate());
});

test("book schema rejects an invalid ISBN", async () => {
  const book = new Book({
    title: "Test",
    author: "Author",
    isbn: "123",
    publishedYear: 2024
  });
  await assert.rejects(() => book.validate());
});

test("member schema normalizes email to lowercase", () => {
  const member = new Member({
    name: "Jane Doe",
    email: "Jane.Doe@Example.com",
    phone: "+1 555 123 4567"
  });
  assert.equal(member.email, "jane.doe@example.com");
});

test("member schema rejects an invalid email", async () => {
  const member = new Member({
    name: "Jane Doe",
    email: "not-an-email",
    phone: "+1 555 123 4567"
  });
  await assert.rejects(() => member.validate());
});
