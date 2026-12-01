
const { Op } = require('sequelize');
const { Question, QuestionSet } = require('../models');

function findSetById(setId) {
  return QuestionSet.findByPk(setId);
}

function findQuestionsBySet(setId, options = {}) {
  const where = { set_id: setId };

  if (options.search) {
    where.text = {
      [Op.iLike]: `%${options.search}%`,
    };
  }

  const allowedSorts = ['position', 'text', 'difficulty'];
  const sort = allowedSorts.includes(options.sort)
    ? options.sort
    : 'position';

  const order = options.order === 'DESC' ? 'DESC' : 'ASC';

  return Question.findAndCountAll({
    where,
    limit: options.limit,
    offset: options.offset,
    order: [[sort, order]],
    transaction: options.transaction,
  });
}

function findQuestionById(questionId, setId) {
  return Question.findOne({
    where: {
      question_id: questionId,
      set_id: setId,
    },
  });
}

function createQuestion(data, options = {}) {
  return Question.create(data, options);
}

function updateQuestion(question, changes, options = {}) {
  return question.update(changes, options);
}

function deleteQuestion(question, options = {}) {
  return question.destroy(options);
}

function getLastPosition(setId, options = {}) {
  return Question.max('position', {
    where: { set_id: setId },
    transaction: options.transaction,
  });
}

module.exports = {
  findSetById,
  findQuestionsBySet,
  findQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getLastPosition,
};
