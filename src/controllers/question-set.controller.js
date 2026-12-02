
const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');

function toJson(questionSet) {
  const result = {
    set_id: questionSet.set_id,
    host_user_id: questionSet.host_user_id,
    title: questionSet.title,
    description: questionSet.description,
    subject: questionSet.subject,
    grade_level: questionSet.grade_level,
    cover_image_url: questionSet.cover_image_url,
  };

  if (questionSet.questions) {
    result.questions = questionSet.questions
      .sort((a, b) => a.position - b.position)
      .map((question) => ({
        question_id: question.question_id,
        set_id: question.set_id,
        position: question.position,
        text: question.text,
        type: question.type,
        choices: question.choices,
        correct_index: question.correct_index,
        time_limit_sec: question.time_limit_sec,
        difficulty: question.difficulty,
      }));
  }

  return result;
}

async function createQuestionSet(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json({ question_set: toJson(questionSet) });
}

async function getQuestionSets(req, res) {
  const questionSets = await questionSetService.list(req.user);
  res.status(200).json({ question_sets: questionSets.map(toJson) });
}

async function getQuestionSet(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const includeQuestions = req.query.include === 'questions';

  const questionSet = await questionSetService.get(
    id,
    req.user,
    includeQuestions
  );

  res.status(200).json({ question_set: toJson(questionSet) });
}

async function updateQuestionSet(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json({ question_set: toJson(questionSet) });
}

async function deleteQuestionSet(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

async function uploadQuestionSetCover(req, res) {
  const { id } = req.params;

  if (!req.file) {
    return res.status(400).json({
      error: {
        code: 'FILE_REQUIRED',
        message: 'Upload an image using the cover field.',
      },
    });
  }

  const coverImageUrl = `/uploads/${req.file.filename}`;

  const questionSet = await questionSetService.updateCover(
    Number(id),
    coverImageUrl,
    req.user
  );

  res.status(200).json({
    question_set: toJson(questionSet),
  });
}

module.exports = {
  createQuestionSet,
  getQuestionSets,
  getQuestionSet,
  updateQuestionSet,
  deleteQuestionSet,
  uploadQuestionSetCover,
};
