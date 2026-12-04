
const {
  Answer,
  PlayerQuestionProgress,
  RetryPool,
  Question,
} = require('../models');

function findQuestionById(questionId) {
  return Question.findByPk(questionId);
}

function findAnswerByPlayerAndQuestion(playerId, questionId) {
  return Answer.findOne({
    where: {
      player_id: playerId,
      question_id: questionId,
    },
  });
}

function createAnswer(data, options = {}) {
  return Answer.create(data, options);
}

function findProgress(playerId, questionId) {
  return PlayerQuestionProgress.findOne({
    where: {
      player_id: playerId,
      question_id: questionId,
    },
  });
}

function createProgress(data, options = {}) {
  return PlayerQuestionProgress.create(data, options);
}

function updateProgress(progress, changes, options = {}) {
  return progress.update(changes, options);
}

function findRetryQuestion(playerId, questionId) {
  return RetryPool.findOne({
    where: {
      player_id: playerId,
      question_id: questionId,
    },
  });
}

function addToRetryPool(data, options = {}) {
  return RetryPool.create(data, options);
}

function removeFromRetryPool(entry, options = {}) {
  return entry.destroy(options);
}

function listRetryPool(playerId, options = {}) {
  return RetryPool.findAll({
    where: { player_id: playerId },
    include: [
      {
        model: Question,
        attributes: [
          'question_id',
          'position',
          'text',
          'type',
          'choices',
          'time_limit_sec',
          'difficulty',
        ],
      },
    ],
    order: [['added_at', 'ASC']],
    ...options,
  });
}

module.exports = {
  findQuestionById,
  findAnswerByPlayerAndQuestion,
  createAnswer,
  findProgress,
  createProgress,
  updateProgress,
  findRetryQuestion,
  addToRetryPool,
  removeFromRetryPool,
  listRetryPool,
};
