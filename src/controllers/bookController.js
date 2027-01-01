import mongoose from "mongoose";
import Book from "../models/Book.js";
import { successResponse } from "../utils/response.js";

function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid book ID");
    error.statusCode = 400;
    throw error;
  }
}

async function findBookOrThrow(id) {
  assertValidObjectId(id);
  const book = await Book.findById(id);
  if (!book) {
    const error = new Error("Book not found");
    error.statusCode = 404;
    throw error;
  }
  return book;
}

export async function createBook(req, res, next) {
  try {
    const book = await Book.create(req.body);
    return successResponse(res, 201, "Book created successfully", book);
  } catch (error) {
    next(error);
  }
}

export async function getBooks(req, res, next) {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    return successResponse(res, 200, "Books retrieved successfully", books);
  } catch (error) {
    next(error);
  }
}

export async function getBookById(req, res, next) {
  try {
    const book = await findBookOrThrow(req.params.id);
    return successResponse(res, 200, "Book retrieved successfully", book);
  } catch (error) {
    next(error);
  }
}

export async function updateBook(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!book) {
      const error = new Error("Book not found");
      error.statusCode = 404;
      throw error;
    }
    return successResponse(res, 200, "Book updated successfully", book);
  } catch (error) {
    next(error);
  }
}

export async function deleteBook(req, res, next) {
  try {
    const book = await findBookOrThrow(req.params.id);
    await book.deleteOne();
    return successResponse(res, 200, "Book deleted successfully", book);
  } catch (error) {
    next(error);
  }
}
