# Library Management System REST API

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Mongoose](https://img.shields.io/badge/Mongoose-9-880000)](https://mongoosejs.com/)

A backend REST API for librarians to manage books and library members. The service provides complete CRUD operations, database-level uniqueness, Mongoose validation, centralized error handling, and consistent JSON responses.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Reference](#api-reference)
- [Validation and Errors](#validation-and-errors)
- [Testing](#testing)
- [API Testing Evidence](#api-testing-evidence)
- [Security](#security)
- [Quality and Known Limitations](#quality-and-known-limitations)
- [Future Improvements](#future-improvements)
- [License](#license)

## Features

- Create, read, update, and delete books
- Create, read, update, and delete library members
- Unique ISBN and member-email indexes
- Case-insensitive email storage
- ISBN-10 and ISBN-13 validation
- Published-year and phone validation
- Invalid ObjectId, missing-record, duplicate, and malformed-JSON handling
- ES module architecture with a clean controller/model/route separation
- Helmet security headers and HTTP request logging
- MongoDB Atlas and local MongoDB support

## Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js 18 or newer |
| Web framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Configuration | dotenv |
| Security | Helmet |
| Logging | Morgan |
| Development | Nodemon |
| Testing | Node test runner, Newman |

## Project Structure

```text
library-management-api/
├── postman/
│   └── library-management-api.postman_collection.json
├── screenshots/
│   └── postman/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── app.js
├── tests/
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- MongoDB locally or a MongoDB Atlas account
- Postman or Newman for API testing

### Installation

```powershell
git clone <repository-url>
cd library-management-api
npm install
Copy-Item .env.example .env
```

Replace `<repository-url>` with the actual repository URL after publication.

## Environment Configuration

Create a `.env` file from `.env.example`:

```dotenv
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/library-management
NODE_ENV=development
```

### Local MongoDB

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/library-management
```

Start MongoDB before starting the API.

### MongoDB Atlas

1. Create an Atlas cluster and database user.
2. Allow the application machine's IP address.
3. Copy the Atlas connection string.
4. Store it only in `.env` and keep the database credentials private.

```dotenv
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
```

Never commit `.env`, credential exports, or real connection strings.

## Running the Application

Development mode:

```powershell
npm run dev
```

Production-style mode:

```powershell
npm start
```

API base URL:

```text
http://localhost:3000
```

Health check:

```text
GET /health
```

## API Reference

### Books

| Method | Endpoint | Success | Description |
|---|---|---:|---|
| POST | `/api/books` | 201 | Create a book |
| GET | `/api/books` | 200 | Get all books |
| GET | `/api/books/:id` | 200 | Get a book by ID |
| PUT | `/api/books/:id` | 200 | Update a book |
| DELETE | `/api/books/:id` | 200 | Delete a book |

Create or update a book:

```json
{
  "title": "Introduction to Computer Science",
  "author": "John Smith",
  "isbn": "9781234567897",
  "publishedYear": 2024,
  "availability": true
}
```

### Members

| Method | Endpoint | Success | Description |
|---|---|---:|---|
| POST | `/api/members` | 201 | Create a member |
| GET | `/api/members` | 200 | Get all members |
| GET | `/api/members/:id` | 200 | Get a member by ID |
| PUT | `/api/members/:id` | 200 | Update a member |
| DELETE | `/api/members/:id` | 200 | Delete a member |

Create or update a member:

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "phone": "+1 555 123 4567"
}
```

### Success Response

```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "_id": "...",
    "title": "Introduction to Computer Science",
    "author": "John Smith",
    "isbn": "9781234567897",
    "publishedYear": 2024,
    "availability": true
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "A book with this ISBN already exists"
}
```

## Validation and Errors

| Status | Meaning |
|---:|---|
| 200 | Read, update, or delete succeeded |
| 201 | Resource created |
| 400 | Invalid input or duplicate value |
| 404 | Resource or endpoint not found |
| 500 | Unexpected server error |

Validation includes required fields, valid ISBN and email formats, reasonable publication years, Boolean availability, phone format, MongoDB ObjectIds, and database uniqueness.

The centralized error handler prevents invalid requests from crashing the server and hides internal stack traces from production responses.

## Testing

Run automated model tests:

```powershell
npm test
```

Run lint checks:

```powershell
npm run lint
```

Run a dependency audit:

```powershell
npm audit
```

Import `postman/library-management-api.postman_collection.json` into Postman. The collection defines `baseUrl`, `bookId`, and `memberId` variables and includes create, read, update, delete, duplicate, invalid-data, and missing-record requests.

## API Testing Evidence

MongoDB Atlas API testing and documentation evidence were verified on January 1, 2027.

The complete collection was executed against the MongoDB Atlas-backed API using Newman. The run completed with **16 requests, 16 assertions, and 0 failures**.

| Test area | HTTP status | Result |
|---|---:|---|
| Create/get/update/delete book | 201 / 200 / 200 / 200 | PASS |
| Create/get/update/delete member | 201 / 200 / 200 / 200 | PASS |
| Duplicate ISBN | 400 | PASS |
| Duplicate email | 400 | PASS |
| Invalid book data | 400 | PASS |
| Invalid member data | 400 | PASS |
| Missing book and member | 404 | PASS |

The execution report is available at [postman/newman-results.json](postman/newman-results.json).

### Books

**Create Book — 201 Created**

![Create Book](screenshots/postman/01-create-book.png)

**Get All Books — 200 OK**

![Get All Books](screenshots/postman/02-get-all-books.png)

**Get Book by ID — 200 OK**

![Get Book by ID](screenshots/postman/03-get-book-by-id.png)

**Update Book — 200 OK**

![Update Book](screenshots/postman/04-update-book.png)

**Delete Book — 200 OK**

![Delete Book](screenshots/postman/05-delete-book.png)

### Members

**Create Member — 201 Created**

![Create Member](screenshots/postman/06-create-member.png)

**Get All Members — 200 OK**

![Get All Members](screenshots/postman/07-get-all-members.png)

**Get Member by ID — 200 OK**

![Get Member by ID](screenshots/postman/08-get-member-by-id.png)

**Update Member — 200 OK**

![Update Member](screenshots/postman/09-update-member.png)

**Delete Member — 200 OK**

![Delete Member](screenshots/postman/10-delete-member.png)

### Validation and Error Testing

**Duplicate ISBN — 400 Bad Request**

![Duplicate ISBN](screenshots/postman/11-duplicate-isbn.png)

**Duplicate Email — 400 Bad Request**

![Duplicate Email](screenshots/postman/12-duplicate-email.png)

**Invalid Book Data — 400 Bad Request**

![Invalid Book Data](screenshots/postman/13-invalid-book-data.png)

**Invalid Member Data — 400 Bad Request**

![Invalid Member Data](screenshots/postman/14-invalid-member-data.png)

**Missing Record — 404 Not Found**

![Missing Record](screenshots/postman/15-missing-record.png)

## Security

- `.env` and credential export files are excluded by `.gitignore`
- Database credentials must not be committed or embedded in source code
- Mongoose performs server-side validation
- Database-level unique indexes prevent duplicate identifiers
- Production errors do not expose stack traces
- Helmet adds recommended HTTP security headers

## Quality and Known Limitations

Current quality checks:

| Check | Status |
|---|---|
| Automated model tests | PASS |
| ESLint | PASS |
| npm audit | PASS, 0 vulnerabilities |
| MongoDB Atlas CRUD and error testing | PASS |
| Authentication | Not implemented |
| Pagination/filtering | Not implemented |
| Automated database integration suite | Not configured |
| GitHub publication | Requires repository authentication |

## Future Improvements

- JWT authentication and librarian authorization
- Pagination, sorting, search, and filtering
- Loan and borrowing management
- MongoDB test-container integration suite
- API rate limiting
- Swagger/OpenAPI documentation
- Docker deployment
- Structured production logging

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
