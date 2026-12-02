# Express Authentication Boilerplate

An Express 5 API using JavaScript modules, MongoDB/Mongoose, bcrypt password hashing, and JWT bearer authentication.

## Requirements

- Node.js 20 or later
- MongoDB running locally or a MongoDB connection URI

## Setup

```sh
npm install
cp .env.example .env
```

Set `MONGO_URI` and replace `JWT_SECRET` in `.env` with a random secret of at least 32 bytes. Start the API:

```sh
npm run dev
```

The server listens on `PORT` (default `3000`) and connects to MongoDB before accepting requests.

## Endpoints

### `GET /health`

Returns `{ "status": "ok" }`.

### `POST /api/auth/register`

Request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "correct-horse-battery"
}
```

Creates an account and returns its public profile and a signed JWT. Passwords must contain at least 8 characters and fit bcrypt's 72-byte limit.

### `POST /api/auth/login`

Request:

```json
{
  "email": "ada@example.com",
  "password": "correct-horse-battery"
}
```

Returns the public profile and a signed JWT. The token lifetime is configured by `JWT_EXPIRES_IN` (default `1d`).

### `GET /api/auth/me`

Requires `Authorization: Bearer <token>`. Returns the authenticated user's public profile.

## Errors

Errors are returned as JSON with a `message`. Invalid input returns `400`, invalid credentials or bearer tokens return `401`, and duplicate email returns `409`.
