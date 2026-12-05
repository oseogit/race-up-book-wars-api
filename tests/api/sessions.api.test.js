const supertest = require('supertest');

const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

describe('Sessions API', () => {
  test('health endpoint responds through Supertest', async () => {
    const res = await supertest(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
  let adminToken;
  let playerToken;
  let createdCode;

  beforeAll(async () => {
    adminToken = await bearer('2099-0100');
    playerToken = await bearer('2099-0006');
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test('ADMIN can create a session using an existing question set', async () => {
    const res = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', adminToken)
      .send({ set_id: 1, time_limit_sec: 30 });

    expect(res.status).toBe(201);
    expect(res.body.session).toBeDefined();
    expect(res.body.session.join_code).toMatch(/^[1-9]\d{5}$/);

    createdCode = res.body.session.join_code;
  });

  test('a player can join a newly created session', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${createdCode}/players`)
      .set('Authorization', playerToken)
      .send({ nickname: 'CoveragePlayer' });

    expect(res.status).toBe(201);
    expect(res.body.player.nickname).toBe('CoveragePlayer');
    expect(res.body.rejoined).toBe(false);
  });

  test('the same player can rejoin without creating a duplicate', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${createdCode}/players`)
      .set('Authorization', playerToken)
      .send({ nickname: 'CoveragePlayer' });

    expect(res.status).toBe(200);
    expect(res.body.rejoined).toBe(true);
  });

  test('a session lists its joined players', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${createdCode}/players`);

    expect(res.status).toBe(200);
    expect(res.body.players).toHaveLength(1);
    expect(res.body.players[0].nickname).toBe('CoveragePlayer');
  });

  test('a new player cannot join a closed session', async () => {
    const res = await request(app)
      .post('/api/v1/sessions/483920/players')
      .set('Authorization', playerToken)
      .send({ nickname: 'NewCoveragePlayer' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SESSION_NOT_JOINABLE');
  });

  test('an invalid session code is rejected', async () => {
    const res = await request(app)
      .get('/api/v1/sessions/123/players');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('a session can be retrieved by its join code', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${createdCode}`);

    expect(res.status).toBe(200);
    expect(res.body.session.join_code).toBe(createdCode);
  });

  test('ADMIN can start a waiting session', async () => {
    const res = await request(app)
      .patch(`/api/v1/sessions/${createdCode}`)
      .set('Authorization', adminToken)
      .send({ status: 'RUNNING' });

    expect(res.status).toBe(200);
    expect(res.body.session.status).toBe('RUNNING');
  });
});
