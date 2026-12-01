
// The only file that queries question_sets.
const { QuestionSet, Question } = require('../models');

function findAll() {
  return QuestionSet.findAll({ order: [['set_id', 'ASC']] });
}

function findAllByHost(hostUserId) {
  return QuestionSet.findAll({
    where: { host_user_id: hostUserId },
    order: [['set_id', 'ASC']],
  });
}

function findById(setId, includeQuestions = false) {
  return QuestionSet.findByPk(setId, {
    include: includeQuestions
      ? [
          {
            model: Question,
            as: 'questions',
            attributes: [
              'question_id',
              'set_id',
              'position',
              'text',
              'type',
              'choices',
              'correct_index',
              'time_limit_sec',
              'difficulty',
            ],
          },
        ]
      : [],
  });
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = {
  findAll,
  findAllByHost,
  findById,
  create,
  update,
  remove,
};
