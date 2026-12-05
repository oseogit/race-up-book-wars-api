# User Guide: Race Up: Book Wars API

This guide explains how Players, Hosts, Admins, and the Library Game Hub use the Race Up: Book Wars API.

**Base URL:** `https://race-up-book-wars-api.onrender.com/api/v1`

**API Documentation:** `https://race-up-book-wars-api.onrender.com/api/v1/docs/`

The Swagger UI provides the available API operations, request parameters, authentication requirements, and response schemas.

## Players

Players use the API to create an account, join game sessions, submit answers, and track their game progress.

1. **Create an account.** Register using the required account information, including a unique school ID and password. Newly registered accounts receive the `PLAYER` role by default.
2. **Log in.** Use the login endpoint with your account credentials. Keep the returned JWT access token and include it in the `Authorization: Bearer <token>` header when accessing protected endpoints.
3. **Join a game session.** Use the session's join code to enter an available game. The API creates a player record and provides the information or player token required for gameplay. Follow the documented rejoin process if reconnecting to an existing session.
4. **Play the game.** View the available questions and choices, submit answers, and follow the server's response. The server validates answers and controls scoring, Mystery Book rewards, and game progress.
5. **Track progress and results.** Use the available session and results operations to retrieve the information permitted for the player.

A player's completion status is recorded by the server. The player record includes a `finished_at` field, while the game session has its own status and ending information. The frontend should use the API's returned game and player state rather than deciding completion independently.

## Hosts

Hosts prepare quiz content and manage game sessions.

1. **Prepare game content.** Log in with an account assigned the `HOST` role. Create a question set, provide its title and other required details, then add questions with their choices, correct answers, difficulty, and time limits where applicable.
2. **Create a game session.** Select an available question set and create a session. Share the generated join code with the players so they can enter the game.
3. **Manage the session.** Use the session operations to manage the game according to its current state. Monitor participating players and allow the game to proceed until it is completed.

Host-only operations require an authenticated account with the appropriate role. Refer to Swagger UI for the exact request fields and supported session actions.

## Admins

Admins manage user accounts and assign roles.

- Log in using an administrator account.
- Retrieve and review user accounts through the user-management operations.
- Change a user's role when authorized, such as promoting an account to `HOST`.
- Keep administrative access limited to authorized personnel.

New registrations receive the `PLAYER` role by default. An administrator can assign another role through the user role-management operation.

On a new deployment, the application runs `scripts/create-admin.js` as part of its Render startup command. The initial administrator credentials are supplied through the deployment environment variables. They should be configured securely by the deployment owner and must not be committed to the repository or shared publicly.

## The Library Game Hub

The Library Game Hub retrieves game results through the results endpoint.

**Request:** `GET /results`

The request requires the `X-Hub-Key` header containing the configured Hub API key. Requests without a valid key are rejected with `401 HUB_KEY_REQUIRED`.

The endpoint also supports the optional `since` query parameter for requesting results since a specified point in time. Refer to the Swagger documentation for its expected format and response details.

The response provides the available game result records for the Hub to consume. The Hub should use the returned data rather than assuming that every game session has results available.

Keep the Hub API key on the server side. Do not expose it in browser code, public repositories, or client-side application settings.

## When Something Goes Wrong

The API returns structured error responses. A typical error has this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Description of the error."
  }
}
```

The HTTP status code and error code help the client determine what happened.

Common errors include:

| HTTP Status | Error Code | Meaning |
|---|---|---|
| 401 | `UNAUTHORIZED` | Authentication is missing, invalid, or expired. |
| 401 | `HUB_KEY_REQUIRED` | The required Hub API key is missing or invalid. |
| 403 | `FORBIDDEN` | The account does not have permission for the requested operation. |
| 404 | `NOT_FOUND` | The requested resource does not exist. |
| 409 | `PLAYER_ALREADY_JOINED` | The player is already registered in the session. |
| 409 | `QUESTION_SET_IN_USE` | The question set is currently referenced by a game session and cannot be changed in that way. |
| 409 | `SCHOOL_ID_TAKEN` | The school ID is already registered. |
| 409 | `EMAIL_TAKEN` | The email address is already registered. |
| 500 | `INTERNAL_ERROR` | An unexpected server-side error occurred. |

**Troubleshooting tips:**

- If you receive `401`, log in again and use a valid access token.
- If you receive `403`, check the account's assigned role and permissions.
- If you receive `404`, verify the resource ID and request path.
- If you receive `409`, review the conflicting resource or account information before retrying.
- If you receive `500`, check the server logs and retry only after confirming that the issue has been resolved.

For exact endpoint requirements and response schemas, use the live Swagger UI documentation.