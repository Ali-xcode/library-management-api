# Library Management System API

A production-oriented REST API for librarians to manage books and library members. It uses Node.js, Express.js, MongoDB, and Mongoose, with centralized validation and error handling.

## Features

- Complete Book and Member CRUD operations
- MongoDB/Mongoose persistence
- Database-level unique indexes for ISBN and email
- Case-insensitive member emails
- ISBN-10/ISBN-13, published-year, email, phone, and required-field validation
- Consistent JSON success and error responses
- Invalid ObjectId, duplicate, 404, invalid JSON, and database-error handling
- ES module architecture and environment-based configuration
- Import-ready Postman collection

## Technology Stack

- Node.js 18+
- Express.js
- MongoDB
- Mongoose
- dotenv
- Helmet and Morgan
- Nodemon
- Node.js test runner

## Project Structure

```text
library-management-api/
├── src/
│   ├── config/database.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── app.js
├── postman/library-management-api.postman_collection.json
├── screenshots/
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- Local MongoDB or a MongoDB Atlas account
- Postman for manual API testing

## Installation

```powershell
cd "C:\Users\hp\Desktop\folders\CSEC devBootcamp\Project\library-management-api"
npm install
Copy-Item .env.example .env
```

Do not commit `.env`.

## MongoDB Configuration

### Local MongoDB

Start MongoDB locally, then set `.env`:

```dotenv
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/library-management
NODE_ENV=development
```

### MongoDB Atlas

1. Create an Atlas project and database cluster.
2. Add a database user and allow your IP address.
3. Copy the connection string.
4. Set `MONGODB_URI` in `.env`, replacing the placeholder username and password.

Never include the real credentials in source control or in this README.

## Running the API

Development:

```powershell
npm run dev
```

Production-style start:

```powershell
npm start
```

The API is available at `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/books` | Create a book |
| GET | `/api/books` | Get all books |
| GET | `/api/books/:id` | Get a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |
| POST | `/api/members` | Create a member |
| GET | `/api/members` | Get all members |
| GET | `/api/members/:id` | Get a member |
| PUT | `/api/members/:id` | Update a member |
| DELETE | `/api/members/:id` | Delete a member |

## Request Examples

Create a book:

```json
{
  "title": "Introduction to Computer Science",
  "author": "John Smith",
  "isbn": "9781234567897",
  "publishedYear": 2024,
  "availability": true
}
```

Create a member:

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "phone": "+1 555 123 4567"
}
```

## Response Examples

Success:

```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "_id": "...",
    "title": "Introduction to Computer Science",
    "author": "John Smith",
    "isbn": "9781234567890",
    "publishedYear": 2024,
    "availability": true
  }
}
```

Duplicate error:

```json
{
  "success": false,
  "message": "A book with this ISBN already exists"
}
```

## HTTP Status Codes

- `200` Successful read, update, or delete
- `201` Successful creation
- `400` Invalid input, invalid ID, or duplicate value
- `404` Missing record or unknown endpoint
- `500` Unexpected server error

## Validation and Error Handling

The models validate required fields and data formats. Mongoose unique indexes protect ISBN and email values at the database level. Duplicate-key errors are translated into HTTP 400 responses. Invalid JSON, invalid ObjectIds, missing records, and unexpected server failures are handled centrally.

## Postman Testing

1. Open Postman.
2. Choose **Import**.
3. Import `postman/library-management-api.postman_collection.json`.
4. Set the `baseUrl` collection variable if needed.
5. Run the requests in order. Create requests save returned IDs into `bookId` and `memberId`.

The collection contains successful CRUD requests and negative tests for duplicates, invalid input, and missing records.

## Automated Tests

```powershell
npm test
```

The model tests cover valid and invalid ISBN/email behavior. Database-backed endpoint tests require a running MongoDB instance.

Live MongoDB Atlas verification is supported by the credentials file supplied for local testing. Keep credential files outside Git or covered by `.gitignore`.

## Screenshots and Testing Evidence

Place actual Postman screenshots in `screenshots/`. No screenshot evidence is included until it has been captured manually from the running application.

Recommended filenames:

- `01-book-create-201.png`
- `02-books-get-all-200.png`
- `03-book-get-by-id-200.png`
- `04-book-update-200.png`
- `05-book-delete-200.png`
- `06-member-create-201.png`
- `07-members-get-all-200.png`
- `08-member-get-by-id-200.png`
- `09-member-update-200.png`
- `10-member-delete-200.png`
- `11-duplicate-isbn-400.png`
- `12-duplicate-email-400.png`
- `13-not-found-404.png`
- `14-invalid-input-400.png`

## Quality Checks

```powershell
npm test
npm run lint
npm audit
```

Results must be recorded only after each command has been run.

## Known Limitations

- No authentication or authorization is implemented.
- No pagination or filtering is implemented.
- Actual Postman screenshots and MongoDB-backed CRUD evidence must be captured in a live environment.
- GitHub and Google Form publication require account access and the missing submission URL.

## Future Improvements

- Authentication and librarian roles
- Pagination and search
- Loan and borrowing management
- Automated integration tests using MongoDB Memory Server
- API rate limiting and request logging
- Docker deployment

## License

MIT
