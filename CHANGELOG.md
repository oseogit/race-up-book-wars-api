# Changelog

All notable changes to Race Up: Book Wars API, newest first.

## [1.0.0] - SE1 Final Release

### Added
- Established the Express 5 API and PostgreSQL database using Sequelize.
- Implemented user registration, JWT authentication, and role-based access for PLAYER, HOST, and ADMIN accounts.
- Added question-set and question management, multiplayer sessions, and gameplay functionality.
- Implemented Mystery Book choices, player progress tracking, and completed-game results for the Library Game Hub.
- Added database migrations, seed data, and integrity constraints.
- Added Jest unit and HTTP tests using jest.mock and Supertest.
- Added Postman collection testing and automated CS 313 checks.
- Added OpenAPI documentation and Swagger UI.
- Deployed the API and PostgreSQL database to Render.

### Documentation
- Added the technical specification, data dictionary, API reference, user guide, and SE2 handoff.
- Added six exported system and database diagrams.
- Added documentation generation scripts for the API reference and data dictionary.
- Linked the SE1 portfolio documents from the README.

### Verification
- CS 313 automatic check: 54 passed, 0 failed.
- Jest: 33 tests passed across 6 test suites.
- Postman: 56 requests and 73 assertions passed.
