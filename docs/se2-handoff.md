# SE2 Handoff: Building the Race Up: Book Wars Frontend

This document provides the frontend team with the API connection details, documented endpoint mapping, integration requirements, and known limitations for Race Up: Book Wars.

## Connection

| Item | Value |
|---|---|
| Base URL (production) | `https://race-up-book-wars-api.onrender.com/api/v1` |
| Base URL (local) | `http://localhost:3001/api/v1` |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`; source contract at `src/docs/openapi.yaml` |
| CORS | Add the exact frontend origin (scheme, hostname, and port when applicable) to the Render `CORS_ORIGINS` environment variable. Update the setting when the frontend deployment origin changes. |
| Login | Send `POST /auth/login` with `school_id` and `password`. Store the returned JWT securely and send it in the `Authorization: Bearer <token>` header for protected requests. If a request returns 401 because the token is invalid or expired, log in again and retry after obtaining a new token. |
| First request | The Render free service may take time to wake after inactivity. The first request can be slower than subsequent requests. Use `GET /health` to check API and database availability before starting an integration test. |

### Authentication

- Registration is available through `POST /auth/register`. New accounts receive the `PLAYER` role.
- Login is available through `POST /auth/login`.
- The login response contains the token, token type, expiration information, and user details.
- Send the token using the Bearer authorization scheme for protected endpoints.
- Use `GET /auth/me` to retrieve the currently authenticated account.
- Host and Admin operations require the appropriate role. Do not rely on frontend role checks alone; the API enforces authorization.

### Hub Authentication

The Library Game Hub uses a separate API key, not a player JWT.

Send the configured key in the `X-Hub-Key` header when calling `GET /results`. Keep this key on the server side and never expose it in frontend browser code.

## Screens and the Endpoints They Use

The following mapping is based on operations currently documented in `src/docs/openapi.yaml`.

| Screen / Feature | Documented endpoints |
|---|---|
| Registration | `POST /auth/register` |
| Login | `POST /auth/login` |
| Account Profile | `GET /auth/me` |
| Join Game | `GET /sessions/{code}`; `POST /sessions/{code}/players` |
| Waiting Room | `GET /sessions/{code}/players` |
| Host Question Set Management | `GET /question-sets`; `POST /question-sets`; `GET /question-sets/{id}`; `PATCH /question-sets/{id}`; `DELETE /question-sets/{id}` |
| Host Session Management | `POST /sessions`; `PATCH /sessions/{code}` |
| Admin User Management | `GET /users`; `PATCH /users/{id}/role` |
| Library Game Hub | `GET /game-info`; `GET /results` |
| API Status | `GET /health` |

### Frontend Integration Notes

- The join endpoint requires a Bearer token in the current OpenAPI contract. A successful new join returns HTTP 201; rejoining an existing player returns HTTP 200.
- The session status endpoint supports `RUNNING` and `CLOSED`.
- Question-set creation requires `title`, `subject`, and `grade_level`.
- Session creation requires `set_id` and `time_limit_sec`.
- Use the documented response schemas and error codes when handling API responses.
- Check the live Swagger UI before implementing requests if the contract has changed.

## Known Limits and the SE2 Backlog

1. **Complete gameplay endpoint integration.** The current OpenAPI contract does not document dedicated operations for retrieving questions, submitting player answers, or retrieving detailed player progress. Confirm the available question-bank and gameplay routes, their request and response formats, and authentication requirements before implementing the corresponding frontend screens.
2. **Document question management operations.** The question-set endpoints are documented, but individual question creation, retrieval, updating, and deletion are not listed in the current OpenAPI paths. Align the implementation and API contract before frontend integration.
3. **Complete end-to-end frontend testing.** Verify registration, login, role-based access, joining and rejoining sessions, host session controls, and the Library Game Hub integration against the deployed API. Test CORS using the actual frontend origin and handle Render free-service wake-up delays.

### Important Integration Reminder

The frontend must treat the API as the source of truth for authentication, permissions, session status, answer validation, scoring, and game results. Do not assume an endpoint or response field exists unless it is documented or confirmed in the running API.