
// HTTP tests using Supertest against the dedicated TEST database.
const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('GET /health answers 200 with the database up', async () => {
  const res = await request(app).get('/api/v1/health');
  expect(res.status).toBe(200);
  expect(res.body.database).toBe('up');
});

test('an unknown address answers 404 in the error format', async () => {
  const res = await request(app).get('/api/v1/nowhere');
  expect(res.status).toBe(404);
  expect(res.body.error).toEqual({
    code: expect.any(String),
    message: expect.any(String),
  });
});

test('GET /results needs the Hub key', async () => {
  const unauthorized = await request(app).get('/api/v1/results');
  expect(unauthorized.status).toBe(401);

  const [dbCheck] = await sequelize.query(`
    SELECT
      current_database() AS database,
      (SELECT COUNT(*) FROM game_sessions
       WHERE status = 'CLOSED' AND ended_at IS NOT NULL) AS finished_sessions,
      (SELECT COUNT(*)
       FROM game_sessions s
       JOIN players p ON p.session_id = s.session_id
       WHERE s.status = 'CLOSED' AND s.ended_at IS NOT NULL) AS joined_players
  `);

  console.log('JEST DATABASE CHECK:', dbCheck);

  const res = await request(app)
    .get('/api/v1/results')
    .set('X-Hub-Key', process.env.HUB_API_KEY);

  console.log('JEST RESULTS RESPONSE:', res.body);

  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.results)).toBe(true);
  expect(res.body.results.length).toBeGreaterThan(0);
  expect(res.body.results[0].podium.length).toBeGreaterThanOrEqual(3);
});

describe('CORS', () => {
  const allowed = process.env.CORS_ORIGINS.split(',')[0].trim();

  test('a listed origin is allowed', async () => {
    const res = await request(app)
      .options('/api/v1/health')
      .set('Origin', allowed)
      .set('Access-Control-Request-Method', 'GET');

    expect(res.headers['access-control-allow-origin']).toBe(allowed);
  });

  test('any other origin gets no permission', async () => {
    const res = await request(app)
      .options('/api/v1/health')
      .set('Origin', 'http://evil.test')
      .set('Access-Control-Request-Method', 'GET');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
