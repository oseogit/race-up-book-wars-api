
const { sequelize } = require('../models');
const sessionService = require('./session.service');
const repository = require('../repositories/gameplay.repository');
const {
  badRequest,
  forbidden,
  conflict,
  notFound,
} = require('../errors/app-error');
const { constraintOf } = require('../errors/db-errors');

function pointsFor(question, isCorrect, elapsedMs) {
  const limitMs = question.time_limit_sec * 1000;

  if (!isCorrect || elapsedMs > limitMs) {
    return 0;
  }

  const base = 1000;

  return Math.max(
    0,
    Math.round(base * (1 - elapsedMs / (2 * limitMs)))
  );
}

async function getCurrentQuestion(code) {
  const session = await sessionService.findSession(code);

  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'The game is not running.');
  }

  const question = await repository.findQuestionAtPosition(
    session.set_id,
    session.current_position
  );

  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', 'Current question not found.');
  }

  return {
    question_id: question.question_id,
    position: question.position,
    text: question.text,
    type: question.type,
    choices: question.choices,
    time_limit_sec: question.time_limit_sec,
  };
}

async function submitAnswer(code, data, user) {
  const session = await sessionService.findSession(code);

  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'The game is not running.');
  }

  return sequelize.transaction(async (transaction) => {
    const player = await repository.findPlayer(
      session.session_id,
      user.user_id,
      transaction
    );

    if (!player) {
      throw forbidden('You must join this session before answering.');
    }

    const question = await repository.findQuestionAtPosition(
      session.set_id,
      session.current_position,
      transaction
    );

    if (!question || question.question_id !== data.question_id) {
      throw conflict(
        'NOT_CURRENT_QUESTION',
        'This is not the current question.'
      );
    }

    if (
      !Number.isInteger(data.choices_index) ||
      data.choices_index < 0 ||
      data.choices_index >= question.choices.length
    ) {
      throw badRequest(
        'INVALID_CHOICE',
        'choices_index must identify an existing choice.'
      );
    }

    const existing = await repository.findAnswer(
      player.player_id,
      question.question_id,
      transaction
    );

    if (existing) {
      throw conflict(
        'ANSWER_ALREADY_SUBMITTED',
        'You have already answered this question.'
      );
    }

    const elapsedMs = Math.max(
      0,
      Date.now() - new Date(session.question_started_at).getTime()
    );

    const isCorrect = data.choices_index === question.correct_index;
    const points = pointsFor(question, isCorrect, elapsedMs);

    await repository.createAnswer(
      {
        player_id: player.player_id,
        question_id: question.question_id,
        choices_index: data.choices_index,
        is_correct: isCorrect,
        answered_at: new Date(),
      },
      transaction
    );

    if (points > 0) {
      await repository.incrementPlayerScore(
        player,
        points,
        transaction
      );

      await player.reload({ transaction });
    }

    // Mark the player finished after answering every question.
    const questions = await repository.findQuestionsBySet(
      session.set_id,
      transaction
    );

    const questionIds = questions.map((item) => item.question_id);

    const answers = await repository.findAnswersForPlayer(
      player.player_id,
      questionIds,
      transaction
    );

    if (
      questionIds.length > 0 &&
      answers.length === questionIds.length
    ) {
      await player.update(
        { finished_at: new Date() },
        { transaction }
      );
    }

    return {
      question_id: question.question_id,
      is_correct: isCorrect,
      points_earned: points,
      total_score: player.score,
      finished: Boolean(player.finished_at),
    };
  }).catch((error) => {
    if (constraintOf(error) === 'answers_player_question_unique') {
      throw conflict(
        'ANSWER_ALREADY_SUBMITTED',
        'You have already answered this question.'
      );
    }

    throw error;
  });
}

async function getLeaderboard(code, limit = 10) {
  const session = await sessionService.findSession(code);
  const players = await repository.findLeaderboard(
    session.session_id,
    limit
  );

  let previousScore = null;
  let currentRank = 0;

  return players.map((player, index) => {
    if (player.score !== previousScore) {
      currentRank = index + 1;
      previousScore = player.score;
    }

    return {
      rank: currentRank,
      player_id: player.player_id,
      nickname: player.nickname,
      score: player.score,
      finished_at: player.finished_at,
    };
  });
}

module.exports = {
  pointsFor,
  getCurrentQuestion,
  submitAnswer,
  getLeaderboard,
};
