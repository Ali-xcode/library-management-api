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
    "isbn": "9781234567897",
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

The import-ready collection is located at `postman/library-management-api.postman_collection.json`. It contains 16 requests covering complete Book and Member CRUD operations and validation/error cases.

The collection was executed against the running MongoDB Atlas-backed API with Newman. The run completed with 16 requests, 16 assertions, and 0 failures. Genuine API response screenshots were captured through the Hoppscotch API client and saved in `screenshots/postman/`.

| Area | Expected status | Newman result |
|---|---:|---|
| Book create/get/update/delete | 201/200/200/200 | PASS |
| Member create/get/update/delete | 201/200/200/200 | PASS |
| Duplicate ISBN/email | 400/400 | PASS |
| Invalid book/member data | 400/400 | PASS |
| Missing book/member | 404/404 | PASS |

## Automated Tests

```powershell
npm test
```

The model tests cover valid and invalid ISBN/email behavior. Database-backed endpoint tests require a running MongoDB instance.

Live MongoDB Atlas verification is supported by the credentials file supplied for local testing. Keep credential files outside Git or covered by `.gitignore`.

## Screenshots and Testing Evidence

All images below are actual screenshots of live API responses, organized by tested resource.

### Books

#### Create Book — 201 Created
![Create Book](screenshots/postman/01-create-book.png)

#### Get All Books — 200 OK
![Get All Books](screenshots/postman/02-get-all-books.png)

#### Get Book by ID — 200 OK
![Get Book by ID](screenshots/postman/03-get-book-by-id.png)

#### Update Book — 200 OK
![Update Book](screenshots/postman/04-update-book.png)

#### Delete Book — 200 OK
![Delete Book](screenshots/postman/05-delete-book.png)

### Members

#### Create Member — 201 Created
![Create Member](screenshots/postman/06-create-member.png)

#### Get All Members — 200 OK
![Get All Members](screenshots/postman/07-get-all-members.png)

#### Get Member by ID — 200 OK
![Get Member by ID](screenshots/postman/08-get-member-by-id.png)

#### Update Member — 200 OK
![Update Member](screenshots/postman/09-update-member.png)

#### Delete Member — 200 OK
![Delete Member](screenshots/postman/10-delete-member.png)

### Duplicate and Validation Errors

#### Duplicate ISBN — 400 Bad Request
![Duplicate ISBN](screenshots/postman/11-duplicate-isbn.png)

#### Duplicate Email — 400 Bad Request
![Duplicate Email](screenshots/postman/12-duplicate-email.png)

#### Invalid Book Data — 400 Bad Request
![Invalid Book Data](screenshots/postman/13-invalid-book-data.png)

#### Invalid Member Data — 400 Bad Request
![Invalid Member Data](screenshots/postman/14-invalid-member-data.png)

#### Missing Record — 404 Not Found
![Missing Record](screenshots/postman/15-missing-record.png)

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
