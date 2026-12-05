# Technical specification: Race Up: Book Wars API

Version 1.0.0, SE1 final build. Developer: Ria Angela Oseo (oseogit), BSCS 3-2. Group: Team 9 (3-2).

## 1. Purpose and scope

Race Up: Book Wars is a multiplayer quiz game designed for a library game environment. Players join a game session, answer questions, earn Mystery Books, and compete to climb the shelves. Hosts manage question sets and game sessions, while administrators manage user accounts and roles. The Library Game Hub reads completed game results through a protected API endpoint.

SE1 covers the backend API, including authentication, question-set management, gameplay, session handling, database operations, and the results endpoint used by the Library Game Hub. SE2 will add the frontend interfaces for players, hosts, and administrators and integrate them with the backend API.

## 2. Architecture

![Architecture](diagrams/architecture.png)

A request enters the Express application in `src/app.js`. Helmet applies security headers, CORS checks the request origin, Morgan logs requests outside test mode, and Express parses JSON request bodies. Requests are then routed under `/api/v1`. Route handlers apply the appropriate validation and authentication or role checks, then pass work to controllers, services, repositories, and models. Unknown routes are handled by the not-found middleware, while application errors are handled by the error handler.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Maps API paths and HTTP methods to controllers and middleware. | Contain database queries or core game rules. |
| Validators | `src/validators` | Validates request parameters, query strings, and body fields. | Decide game outcomes or access the database directly. |
| Controllers | `src/controllers` | Handles HTTP requests, calls services, and sends responses. | Contain complex business rules or database queries. |
| Services | `src/services` | Implements application rules, authentication workflows, and gameplay operations. | Handle Express routing or directly format HTTP responses. |
| Repositories | `src/repositories` | Performs database reads and writes for application services. | Decide HTTP status codes or handle request validation. |
| Models | `src/models` | Defines Sequelize models, attributes, and database associations. | Handle HTTP requests or implement controller logic. |

The route index keeps the Hub Contract endpoints (`/health`, `/game-info`, `/results`, and documentation routes) before the `currentUser` middleware. The `/auth`, `/users`, `/question-sets`, and `/sessions` route groups are mounted after that middleware.

## 3. Data

The database contains 11 tables represented by Sequelize models. See the [Data Dictionary](data-dictionary.md) for the table and column descriptions.

![ERD](diagrams/erd.png)

The migrations define foreign-key relationships and unique constraints. Foreign keys use CASCADE, RESTRICT, or SET NULL deletion behavior depending on the relationship. Unique rules include user identifiers, session join codes, the player/session/user relationship, and Mystery Book choice combinations. The migrations inspected did not show explicit CHECK constraints.

The `src/errors/constraint-map.js` file translates selected database constraint names into consistent API errors:
- `players_session_id_user_id_unique` → `409 PLAYER_ALREADY_JOINED`
- `game_sessions_set_id_fkey` → `409 QUESTION_SET_IN_USE`
- `users_school_id_key` → `409 SCHOOL_ID_TAKEN`
- `users_email_key` → `409 EMAIL_TAKEN`

Not every database constraint has an entry in this map; unmapped database errors are handled by the general database error handler.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | Passwords are hashed using `bcryptjs`. The default cost factor is 10. Login compares the submitted password against the stored hash; plaintext passwords are not stored. |
| Login and tokens | The API issues JWTs signed with HS256. Tokens contain the user ID (`sub`) and role, and use a configurable expiration time (default: `1h`). Tokens are signed, not encrypted. |
| Roles | The `requireUser()` middleware checks that a user is authenticated and, when specified, has one of the allowed roles. |
| Input | Express Validator-based validators check incoming request data. The `validate` middleware processes validation results before controllers handle the request. |
| Game trust boundary | The server validates answers, applies gameplay rules, calculates results, and controls session state. The client must not be trusted to decide scores, correct answers, roles, or final results. |
| Browsers (CORS) | CORS permits requests without an Origin header and browser origins listed in `CORS_ORIGINS`. Helmet adds HTTP security headers. |
| The Hub | The results endpoint is protected by the `X-Hub-Key` header. The key is compared using a timing-safe comparison. Missing or invalid keys receive `401 HUB_KEY_REQUIRED`. Secrets are supplied through environment variables and are not committed as source-code values. |

## 5. Quality

## 5. Quality

The automated Jest test run completed successfully:
- Test suites: 6 passed.
- Total tests: 33 passed.
- Line coverage: 70.32%.

The test suite includes unit tests using jest.mock and HTTP/API tests using Supertest. It covers gameplay, sessions, the Library Game Hub results endpoint, and API documentation.

Postman collection run:
- Requests executed: 56.
- Test scripts executed: 56.
- Assertions: 73.
- Failed requests and tests: 0.

The complete CS 313 automatic check (A–O) completed successfully:
- Checks passed: 54.
- Checks failed: 0.
- Portfolio documentation and all six diagrams were verified.
- The live Render API and database health check passed.

The commit-message format check produced a warning: 37 of 59 commits followed the required type format. This warning did not cause the automatic check to fail.

## 6. Deployment

The API is deployed as a Render web service named `race-up-book-wars-api` in the Singapore region. Its PostgreSQL database is configured as `race-up-book-wars-db`.

- Live API base: `https://race-up-book-wars-api.onrender.com/api/v1`
- Health endpoint: `https://race-up-book-wars-api.onrender.com/api/v1/health`
- API documentation: `https://race-up-book-wars-api.onrender.com/api/v1/docs`
- OpenAPI JSON: `https://race-up-book-wars-api.onrender.com/api/v1/openapi.json`
- Build command: `npm ci`
- Start command: `npm run start:render`
- Health check path: `/api/v1/health`
- Runtime: Node.js
- Hosting plan: Render Free
- Database: PostgreSQL on Render Free

The Render start command runs database migrations, creates the configured administrator account, and starts the API server. Deployment secrets and environment-specific values are configured through Render environment variables rather than committed to the repository.

The free plan has limited resources and may affect service availability and response time. Confirm the current plan limits in the Render dashboard before publishing exact resource or usage figures.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken | Cost accepted |
|---|---|---|---|
| Express 5 with a layered architecture | Separates HTTP routing, validation, controllers, application rules, and database access to make the API easier to maintain and test. | Putting all application logic inside route handlers. | More folders and files to maintain, and additional effort when tracing a request across layers. |
| PostgreSQL with Sequelize | Provides relational data, foreign keys, unique constraints, migrations, and model associations for game sessions and player records. | Keeping game data in unstructured files or in-memory storage. | Requires database setup, migration management, and additional configuration for local and deployed environments. |
| JWT authentication with role checks | Allows authenticated API requests and role-based access for players, hosts, and administrators. | Using client-supplied role values without server verification. | Requires token signing, expiration handling, secure token storage by clients, and reauthentication when tokens expire. |
| Separate Library Game Hub key | Restricts access to the results endpoint to an authorized Hub integration. | Making completed game results publicly accessible. | Requires secure key distribution, environment configuration, and key rotation if the secret is exposed. |
| Render deployment with a managed PostgreSQL database | Provides a hosted API and database for deployment and integration testing without maintaining a separate server. | Requiring every evaluator to host the API and database locally. | The free plan has limited resources and may introduce cold starts, slower responses, and service availability constraints. |