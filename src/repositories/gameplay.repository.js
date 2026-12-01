const { Op } = require('sequelize');
const { GameSession, Player, Question, Answer } = require('../models');

function findQuestionAtPosition(setId, position, transaction) {
  return Question.findOne({
    where: { set_id: setId, position },
    transaction,
  });
}

function findQuestionById(questionId, transaction) {
  return Question.findByPk(questionId, { transaction });
}

function findPlayer(sessionId, userId, transaction) {
  return Player.findOne({
    where: { session_id: sessionId, user_id: userId },
    transaction,
  });
}

function findAnswer(playerId, questionId, transaction) {
  return Answer.findOne({
    where: { player_id: playerId, question_id: questionId },
    transaction,
  });
}

function createAnswer(data, transaction) {
  return Answer.create(data, { transaction });
}

function incrementPlayerScore(player, points, transaction) {
  return player.increment('score', {
    by: points,
    transaction,
  });
}

function findQuestionsBySet(setId, transaction) {
  return Question.findAll({
    where: { set_id: setId },
    attributes: ['question_id', 'position'],
    order: [['position', 'ASC']],
    transaction,
  });
}

function findLeaderboard(sessionId, limit) {
  return Player.findAll({
    where: { session_id: sessionId },
    attributes: ['player_id', 'nickname', 'score', 'finished_at'],
    order: [
      ['score', 'DESC'],
      ['finished_at', 'ASC'],
      ['player_id', 'ASC'],
    ],
    limit,
  });
}

function findAnswersForPlayer(playerId, questionIds, transaction) {
  return Answer.findAll({
    where: {
      player_id: playerId,
      question_id: { [Op.in]: questionIds },
    },
    transaction,
  });
}

module.exports = {
  findQuestionAtPosition,
  findQuestionById,
  findPlayer,
  findAnswer,
  createAnswer,
  incrementPlayerScore,
  findQuestionsBySet,
  findLeaderboard,
  findAnswersForPlayer,
};