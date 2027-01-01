import mongoose from "mongoose";

function isValidIsbn(value) {
  const isbn = value.replace(/[-\s]/g, "");
  if (/^\d{13}$/.test(isbn)) {
    const sum = [...isbn].reduce((total, digit, index) =>
      total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
    return sum % 10 === 0;
  }
  if (/^\d{9}[\dXx]$/.test(isbn)) {
    const sum = [...isbn].reduce((total, digit, index) => {
      const valueAtIndex = digit.toUpperCase() === "X" ? 10 : Number(digit);
      return total + valueAtIndex * (10 - index);
    }, 0);
    return sum % 11 === 0;
  }
  return false;
}

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    minlength: [1, "Title must not be empty"]
  },
  author: {
    type: String,
    required: [true, "Author is required"],
    trim: true,
    minlength: [1, "Author must not be empty"]
  },
  isbn: {
    type: String,
    required: [true, "ISBN is required"],
    trim: true,
    set: (value) => typeof value === "string" ? value.replace(/[-\s]/g, "") : value,
    validate: {
      validator: isValidIsbn,
      message: "ISBN must be a valid ISBN-10 or ISBN-13"
    }
  },
  publishedYear: {
    type: Number,
    required: [true, "Published year is required"],
    min: [1000, "Published year is not reasonable"],
    max: [new Date().getFullYear() + 1, "Published year is not reasonable"]
  },
  availability: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

bookSchema.index({ isbn: 1 }, { unique: true });

export default mongoose.model("Book", bookSchema);
