# Library Management API

A REST API for managing library books and members. Authentication uses email/password registration, bcrypt password hashing, and signed JWT bearer tokens. All Book and Member CRUD endpoints require a valid token.

## Technologies

- Node.js 18+
- Express.js
- MongoDB and Mongoose
- bcrypt
- JSON Web Tokens (`jsonwebtoken`)
- Helmet, CORS, Morgan, and dotenv
- Node.js test runner, Supertest, and ESLint

## Installation and setup

Prerequisites: Node.js 18+, npm, and a local MongoDB instance or MongoDB Atlas database.

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` with your own database URI and a randomly generated JWT secret. Do not commit `.env` or share its contents.

```powershell
npm run dev
```

Use `npm start` to run without Nodemon. The default API URL is `http://localhost:3000`; `GET /health` is a public health check.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP port; defaults to `3000` |
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes for token creation/verification | Secret of at least 32 characters; generate a unique random value |
| `JWT_EXPIRES_IN` | No | JWT lifetime accepted by `jsonwebtoken`, for example `1h`; defaults to `1h` |
| `NODE_ENV` | No | Set to `production` for production error responses |

Example template (replace the JWT placeholder before running):

```dotenv
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/library-management
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters
JWT_EXPIRES_IN=1h
NODE_ENV=development
```

For Atlas, put the Atlas URI in `MONGODB_URI` in your local `.env`; keep the username, password, and complete URI private. `.env` and credential export files are ignored by Git.

## Authentication

### Register

`POST /api/auth/register`

Request:

```json
{
  "name": "Avery Reader",
  "email": "avery@example.com",
  "password": "a-unique-password"
}
```

Success (`201 Created`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "665000000000000000000001",
    "name": "Avery Reader",
    "email": "avery@example.com"
  }
}
```

Email is normalized to lowercase. Passwords must contain at least 8 characters and at most 72 UTF-8 bytes (bcrypt's input limit). Passwords are hashed with bcrypt before storage. Registration returns `409 Conflict` for an already registered email and `400 Bad Request` for invalid input. Neither a plaintext password nor its hash is returned.

### Login

`POST /api/auth/login`

Request:

```json
{
  "email": "avery@example.com",
  "password": "a-unique-password"
}
```

Success (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT>",
    "user": {
      "id": "665000000000000000000001",
      "name": "Avery Reader",
      "email": "avery@example.com"
    }
  }
}
```

Unknown email and incorrect password receive the same `401 Unauthorized` response: `Invalid email or password`.

### Using JWT authentication

Send the token from login on every protected request:

```http
Authorization: Bearer <JWT>
```

The middleware verifies the signature with `JWT_SECRET`, enforces the token expiry, and exposes the authenticated subject as `req.user.id`. Missing, malformed, invalid, and expired tokens return `401 Unauthorized`. Tokens are signed with the configured `JWT_EXPIRES_IN`; do not place secrets in source code or commit them.

## API endpoints

### Authentication (public)

| Method | Endpoint | Success | Description |
|---|---|---:|---|
| POST | `/api/auth/register` | 201 | Create an account |
| POST | `/api/auth/login` | 200 | Verify credentials and issue a JWT |

### Books (JWT required)

| Method | Endpoint | Success | Description |
|---|---|---:|---|
| GET | `/api/books` | 200 | List books |
| GET | `/api/books/:id` | 200 | Get a book |
| POST | `/api/books` | 201 | Create a book |
| PUT | `/api/books/:id` | 200 | Update a book |
| DELETE | `/api/books/:id` | 200 | Delete a book |

### Members (JWT required)

| Method | Endpoint | Success | Description |
|---|---|---:|---|
| GET | `/api/members` | 200 | List members |
| GET | `/api/members/:id` | 200 | Get a member |
| POST | `/api/members` | 201 | Create a member |
| PUT | `/api/members/:id` | 200 | Update a member |
| DELETE | `/api/members/:id` | 200 | Delete a member |

Book create/update fields:

```json
{
  "title": "Introduction to Computer Science",
  "author": "John Smith",
  "isbn": "9781234567897",
  "publishedYear": 2024,
  "availability": true
}
```

Member create/update fields:

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "phone": "+1 555 123 4567"
}
```

For example, an authorized `GET /api/books` returns the existing success envelope:

```json
{
  "success": true,
  "message": "Books retrieved successfully",
  "data": []
}
```

Errors use a consistent envelope:

```json
{
  "success": false,
  "message": "Invalid or expired authentication token"
}
```

## HTTP status codes

| Status | Meaning |
|---:|---|
| 200 | Request succeeded |
| 201 | Account or resource created |
| 400 | Invalid request data, Mongoose validation failure, or invalid ObjectId |
| 401 | Missing/invalid/expired JWT or invalid login credentials |
| 404 | API route or database record not found |
| 409 | Duplicate account email |
| 413 | Request body exceeds the configured JSON size limit |
| 500 | Unexpected server/configuration error; internal details are not returned |

Book/member duplicate-key errors continue to use `400` to preserve the existing API behavior. Their existing model validation and CRUD response formats are unchanged.

## Postman

Import [the Postman collection](postman/library-management-api.postman_collection.json) into Postman and set its `baseUrl` variable if the server is not at `http://localhost:3000`. Run the **Authentication** folder in order: registration creates a fresh test email (or accepts a supplied `testEmail` environment variable), the next request verifies duplicate registration, and **Login Successfully** stores the returned JWT in the collection variable `token`.

The Books and Members folders inherit Bearer authentication from that collection variable, so run Authentication first before protected CRUD calls. The collection creates unique ISBN and member-email fixtures per run; `testIsbn` and `memberEmail` can also be supplied as environment variables. The **Protected Route Checks** folder tests a missing and an invalid token. A practical expired-token test is included in the automated suite; the collection does not synthesize an expired signature.

The collection also contains book/member CRUD, validation, duplicate, and missing-record requests. Existing screenshots under [screenshots/postman/](screenshots/postman/) document earlier CRUD tests; no authentication screenshots have been captured.

## Latest Integration Verification

On January 2, 2027, `npm start` connected to the configured MongoDB Atlas cluster and served the API health check. A live integration run registered a unique user, queried the user back from Atlas, verified its bcrypt hash, logged in, verified the JWT, exercised missing/invalid/expired/valid-token requests, and completed the full Books and Members CRUD lifecycle. The temporary integration user was removed; the test Book and Member were deleted by their API requests.

The Postman collection was executed with **Newman 6.2.3**, not the Postman GUI: **22 requests, 24 assertions, 0 failures**. The run covered registration, duplicate registration, successful/failed login, Books and Members CRUD, validation, duplicate values, missing records, and missing/invalid tokens. Temporary Newman records were cleaned up. The Postman GUI did not provide a usable window, so no GUI screenshots were captured and no Newman output is represented as a screenshot.

The local `.env` did not define `JWT_SECRET` or `JWT_EXPIRES_IN`. For the live verification only, the server process received a random, temporary JWT secret and a `1h` expiry; these values were not written to disk or included in the collection or report. Configure both variables in your local `.env` before normal use.

## Automated checks

```powershell
npm test
npm run lint
npm audit
```

The auth tests exercise registration, bcrypt hashing, duplicate and invalid registration, successful/failed login, JWT validation/expiry, and access controls for every Book and Member CRUD method. These automated tests stub database operations; the live Atlas integration verification is reported separately above.

## Security notes

- bcrypt hashes passwords before they are saved; password hashes are excluded from user serialization and responses.
- User email is uniquely indexed; duplicate-write races are handled as conflicts.
- JWT secrets are read from the environment, checked for a minimum length, and never hardcoded.
- Authentication uses the standard `Authorization: Bearer` header and checks token expiry.
- Helmet, request-size limits, Mongoose validation, and centralized error responses are enabled.
- Avoid logging or sharing credentials, JWTs, or password data. The request logger records request metadata, not JSON request bodies.

## Project structure

```text
src/
  config/       database and JWT configuration
  controllers/  auth, book, and member request handlers
  middleware/  authentication and error handling
  models/      User, Book, and Member schemas
  routes/       API route definitions
  utils/        shared JSON response helpers
tests/          Node.js automated tests
postman/        Postman collection and prior Newman report
screenshots/    existing CRUD testing screenshots
```

## License

MIT. See [LICENSE](LICENSE).
