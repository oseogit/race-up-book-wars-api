# API reference: Race Up: Book Wars API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Check API and database health | nothing | 200, 503 |
| GET | `/game-info` | Get game information for the Library Game Hub | nothing | 200 |
| GET | `/results` | Get finished games, player rankings, and podium results | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Register a new PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | Log in using school ID and password | nothing | 200, 400, 401 |
| GET | `/auth/me` | Get the currently authenticated account | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List registered users | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change a user's role | login | 200, 400, 401, 403, 404, 409 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets | login | 200, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Get a question set by ID | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update a question set | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 401, 403, 404, 409 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a game session | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}` | Get a session using its join code | nothing | 200, 400, 404 |
| PATCH | `/sessions/{code}` | Update a session status | login | 200, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/players` | List players in a session | nothing | 200, 400, 404 |
| POST | `/sessions/{code}/players` | Join a session as a player | login | 200, 201, 400, 401, 404, 409 |
