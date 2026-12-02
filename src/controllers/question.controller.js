
const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');

function toJson(question) {
  return {
    question_id: question.question_id,
    set_id: question.set_id,
    position: question.position,
    text: question.text,
    type: question.type,
    choices: question.choices,
    correct_index: question.correct_index,
    time_limit_sec: question.time_limit_sec,
    difficulty: question.difficulty,
  };
}

async function listQuestions(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const query = matchedData(req, { locations: ['query'] });
  const result = await questionService.list(id, query, req.user);

  res.status(200).json({
    data: result.data.map(toJson),
    meta: result.meta,
  });
}

async function createQuestion(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.create(id, data, req.user);

  res.status(201).json({ question: toJson(question) });
}

async function updateQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const question = await questionService.update(
    id,
    questionId,
    changes,
    req.user
  );

  res.status(200).json({ question: toJson(question) });
}

async function deleteQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionService.remove(id, questionId, req.user);

  res.status(204).end();
}

module.exports = {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
