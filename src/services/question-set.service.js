
const questionSetRepository = require('../repositories/question-set.repository');
const sessionRepository = require('../repositories/session.repository');
const { notFound, forbidden, conflict } = require('../errors/app-error');

const NOT_YOURS = 'This question set belongs to another host.';

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);

  if (!questionSet) {
    throw notFound(
      'QUESTION_SET_NOT_FOUND',
      `No question set has the id ${id}.`
    );
  }

  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_user_id === user.user_id || user.role === 'ADMIN';
}

async function ensureNotFrozen(id) {
  if (await sessionRepository.hasSessionsBySet(id)) {
    throw conflict(
      'QUESTION_SET_IN_USE',
      'This question set cannot be changed because it is already used by a game session.'
    );
  }
}

function list(user) {
  return user.role === 'ADMIN'
    ? questionSetRepository.findAll()
    : questionSetRepository.findAllByHost(user.user_id);
}

async function get(id, user, includeQuestions = false) {
  const questionSet = await questionSetRepository.findById(
    id,
    includeQuestions
  );

  if (!questionSet) {
    throw notFound(
      'QUESTION_SET_NOT_FOUND',
      `No question set has the id ${id}.`
    );
  }

  if (!isOwner(questionSet, user)) {
    throw forbidden(NOT_YOURS);
  }

  return questionSet;
}

function create(data, user) {
  return questionSetRepository.create({
    ...data,
    host_user_id: user.user_id,
  });
}

async function update(id, changes, user) {
  const questionSet = await findOrFail(id);

  if (!isOwner(questionSet, user)) {
    throw forbidden(NOT_YOURS);
  }

  await ensureNotFrozen(id);

  return questionSetRepository.update(questionSet, changes);
}

async function remove(id, user) {
  const questionSet = await findOrFail(id);

  if (!isOwner(questionSet, user)) {
    throw forbidden(NOT_YOURS);
  }

  await ensureNotFrozen(id);

  await questionSetRepository.remove(questionSet);
}

async function updateCover(id, coverImageUrl, user) {
  const questionSet = await findOrFail(id);

  if (!isOwner(questionSet, user)) {
    throw forbidden(NOT_YOURS);
  }

  await ensureNotFrozen(id);

  return questionSetRepository.update(questionSet, {
    cover_image_url: coverImageUrl,
  });
}

module.exports = {
  list,
  get,
  create,
  update,
  remove,
  updateCover,
};
