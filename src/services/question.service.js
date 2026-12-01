
const questionRepository = require('../repositories/question.repository');
const sessionRepository = require('../repositories/session.repository');
const { sequelize } = require('../models');
const {
  badRequest,
  forbidden,
  notFound,
  conflict,
} = require('../errors/app-error');

const NOT_YOURS = 'This question set belongs to another host.';
const ALLOWED_SORTS = ['position', 'text', 'difficulty'];

async function findSetOrFail(setId) {
  const set = await questionRepository.findSetById(setId);

  if (!set) {
    throw notFound(
      'QUESTION_SET_NOT_FOUND',
      `No question set has the id ${setId}.`
    );
  }

  return set;
}

function isOwner(set, user) {
  return set.host_user_id === user.user_id || user.role === 'ADMIN';
}

async function ensureNotFrozen(setId) {
  if (await sessionRepository.hasSessionsBySet(setId)) {
    throw conflict(
      'QUESTION_SET_IN_USE',
      'This question set cannot be changed because it is already used by a game session.'
    );
  }
}

async function list(setId, query, user) {
  const set = await findSetOrFail(setId);

  if (!isOwner(set, user)) {
    throw forbidden(NOT_YOURS);
  }

  const page = query.page || 1;
  const limit = query.limit || 10;
  const sort = query.sort || 'position';
  const order = query.order || 'ASC';

  if (!ALLOWED_SORTS.includes(sort)) {
    throw badRequest('INVALID_SORT', 'Unsupported question sort field.');
  }

  const result = await questionRepository.findQuestionsBySet(setId, {
    limit,
    offset: (page - 1) * limit,
    sort,
    order,
    search: query.q,
  });

  return {
    data: result.rows,
    meta: {
      page,
      limit,
      total: result.count,
      pages: Math.ceil(result.count / limit),
    },
  };
}

async function create(setId, data, user) {
  const set = await findSetOrFail(setId);

  if (!isOwner(set, user)) {
    throw forbidden(NOT_YOURS);
  }

  await ensureNotFrozen(setId);

  if (data.correct_index >= data.choices.length) {
    throw badRequest(
      'INVALID_CORRECT_INDEX',
      'correct_index must point to an existing choice.'
    );
  }

  return sequelize.transaction(async (transaction) => {
    const lastPosition = await questionRepository.getLastPosition(setId, {
      transaction,
    });

    return questionRepository.createQuestion(
      {
        ...data,
        set_id: setId,
        position: (lastPosition || 0) + 1,
      },
      { transaction }
    );
  });
}

async function update(setId, questionId, changes, user) {
  const set = await findSetOrFail(setId);

  if (!isOwner(set, user)) {
    throw forbidden(NOT_YOURS);
  }

  await ensureNotFrozen(setId);

  const question = await questionRepository.findQuestionById(
    questionId,
    setId
  );

  if (!question) {
    throw notFound(
      'QUESTION_NOT_FOUND',
      `No question has the id ${questionId} in this question set.`
    );
  }

  const choices = changes.choices || question.choices;
  const correctIndex =
    changes.correct_index !== undefined
      ? changes.correct_index
      : question.correct_index;

  if (correctIndex >= choices.length) {
    throw badRequest(
      'INVALID_CORRECT_INDEX',
      'correct_index must point to an existing choice.'
    );
  }

  return questionRepository.updateQuestion(question, changes);
}

async function remove(setId, questionId, user) {
  const set = await findSetOrFail(setId);

  if (!isOwner(set, user)) {
    throw forbidden(NOT_YOURS);
  }

  await ensureNotFrozen(setId);

  const question = await questionRepository.findQuestionById(
    questionId,
    setId
  );

  if (!question) {
    throw notFound(
      'QUESTION_NOT_FOUND',
      `No question has the id ${questionId} in this question set.`
    );
  }

  await sequelize.transaction(async (transaction) => {
    await questionRepository.deleteQuestion(question, { transaction });

    const remaining = await questionRepository.findQuestionsBySet(setId, {
      sort: 'position',
      order: 'ASC',
      transaction,
    });

    for (let index = 0; index < remaining.rows.length; index += 1) {
      await remaining.rows[index].update(
        { position: index + 1 },
        { transaction }
      );
    }
  });
}

module.exports = {
  list,
  create,
  update,
  remove,
};
