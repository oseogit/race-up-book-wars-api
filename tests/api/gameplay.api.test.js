
const { app, request, bearer } = require('../setup/helpers');
const { sequelize, Player } = require('../../src/models');

describe('Gameplay API', () => {
  let adminToken;
  let playerToken;
  let sessionCode;
  let choiceId;

  beforeAll(async () => {
    adminToken = await bearer('2099-0100');
    playerToken = await bearer('2099-0006');

    const created = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', adminToken)
      .send({ set_id: 1, time_limit_sec: 60 });

    if (created.status !== 201) {
      throw new Error(`Session creation failed: ${created.status}`);
    }

    sessionCode = created.body.session.join_code;

    const joined = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/players`)
      .set('Authorization', playerToken)
      .send({ nickname: 'GameplayTester' });

    if (joined.status !== 201) {
      throw new Error(`Player join failed: ${joined.status}`);
    }

    const started = await request(app)
      .patch(`/api/v1/sessions/${sessionCode}`)
      .set('Authorization', adminToken)
      .send({ status: 'RUNNING' });

    if (started.status !== 200) {
      throw new Error(`Session start failed: ${started.status}`);
    }
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test('player can retrieve the first question without seeing the correct answer', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${sessionCode}/questions/next`)
      .set('Authorization', playerToken);

    expect(res.status).toBe(200);
    expect(res.body.question.question_id).toBe(1);
    expect(res.body.is_retry).toBe(false);
    expect(res.body.question).not.toHaveProperty('correct_index');
  });

  test('incorrect answer adds the question to retry pool without Mystery Book choices', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/answers`)
      .set('Authorization', playerToken)
      .send({ question_id: 1, choices_index: 1 });

    expect(res.status).toBe(201);
    expect(res.body.answer.is_correct).toBe(false);
    expect(res.body.answer.added_to_retry_pool).toBe(true);
    expect(res.body.answer.mystery_book_choices).toEqual([]);
  });

  test('player receives the next unanswered question', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${sessionCode}/questions/next`)
      .set('Authorization', playerToken);

    expect(res.status).toBe(200);
    expect(res.body.question.question_id).toBe(2);
    expect(res.body.is_retry).toBe(false);
  });

  test('correct answer generates three unique hidden Mystery Book choices', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/answers`)
      .set('Authorization', playerToken)
      .send({ question_id: 2, choices_index: 0 });

    expect(res.status).toBe(201);
    expect(res.body.answer.is_correct).toBe(true);

    const choices = res.body.answer.mystery_book_choices;
    choiceId = choices[0].choice_id;

    expect(choices).toHaveLength(3);
    expect(choices.map((choice) => choice.display_order)).toEqual([1, 2, 3]);
    expect(new Set(choices.map((choice) => choice.choice_id)).size).toBe(3);

    choices.forEach((choice) => {
      expect(choice).not.toHaveProperty('effect_type');
      expect(choice).not.toHaveProperty('effect_value');
      expect(choice).not.toHaveProperty('book_effects_id');
    });
  });

  test('player can select a Mystery Book and climb shelves', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/book-effects`)
      .set('Authorization', playerToken)
      .send({ choice_id: choiceId });

    expect(res.status).toBe(200);
    expect(res.body.book_effect.choice_id).toBe(choiceId);
    expect([
      'CLIMB_3_SHELVES',
      'CLIMB_2_SHELVES',
      'CLIMB_1_SHELF',
    ]).toContain(res.body.book_effect.effect_type);
    expect(res.body.book_effect.shelves_climbed).toBeGreaterThanOrEqual(1);
    expect(res.body.book_effect.shelves_climbed).toBeLessThanOrEqual(3);
    expect(res.body.book_effect.shelf_position).toBe(
      res.body.book_effect.shelves_climbed
    );
  });

  test('player cannot select the same Mystery Book twice', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/book-effects`)
      .set('Authorization', playerToken)
      .send({ choice_id: choiceId });

    expect(res.status).toBe(409);
  });

  test('player cannot select a Mystery Book choice that does not exist', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/book-effects`)
      .set('Authorization', playerToken)
      .send({ choice_id: 999999 });

    expect(res.status).toBe(404);
  });

  test('player proceeds to the third question', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${sessionCode}/questions/next`)
      .set('Authorization', playerToken);

    expect(res.status).toBe(200);
    expect(res.body.question.question_id).toBe(3);
  });

  test('correct third answer also generates three Mystery Book choices', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/answers`)
      .set('Authorization', playerToken)
      .send({ question_id: 3, choices_index: 0 });

    expect(res.status).toBe(201);
    expect(res.body.answer.is_correct).toBe(true);
    expect(res.body.answer.mystery_book_choices).toHaveLength(3);
  });

  test('missed question returns through the retry pool', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${sessionCode}/questions/next`)
      .set('Authorization', playerToken);

    expect(res.status).toBe(200);
    expect(res.body.question.question_id).toBe(1);
    expect(res.body.is_retry).toBe(true);
  });

  test('correct retry answer generates three choices and removes question from retry pool', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionCode}/answers`)
      .set('Authorization', playerToken)
      .send({ question_id: 1, choices_index: 0 });

    expect(res.status).toBe(201);
    expect(res.body.answer.is_correct).toBe(true);
    expect(res.body.answer.mystery_book_choices).toHaveLength(3);
  });

  test('no next question remains after all questions are completed', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions/${sessionCode}/questions/next`)
      .set('Authorization', playerToken);

    expect(res.status).toBe(200);
    expect(res.body.question).toBeNull();
    const session = await sequelize.models.GameSession.findOne({
  where: { join_code: sessionCode },
});

const player = await Player.findOne({
  where: { session_id: session.session_id },
});

expect(player).not.toBeNull();
expect(player.finished_at).toBeInstanceOf(Date);
  });
});
