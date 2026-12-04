
const { body, param } = require('express-validator');

const MAX_INT = 2147483647;

const joinCodeParam = param('code')
  .isString()
  .withMessage('code must be text')
  .bail()
  .trim()
  .matches(/^[1-9][0-9]{5}$/)
  .withMessage('code must be exactly 6 numeric digits and cannot start with 0');

const questionId = body('question_id')
  .exists()
  .withMessage('question_id is required')
  .bail()
  .isInt({ min: 1, max: MAX_INT })
  .withMessage('question_id must be a positive whole number')
  .toInt();

const choicesIndex = body('choices_index')
  .exists()
  .withMessage('choices_index is required')
  .bail()
  .isInt({ min: 0, max: MAX_INT })
  .withMessage('choices_index must be a non-negative whole number')
  .toInt();

const choiceId = body('choice_id')
  .exists()
  .withMessage('choice_id is required')
  .bail()
  .isInt({ min: 1, max: MAX_INT })
  .withMessage('choice_id must be a positive whole number')
  .toInt();

const getNextQuestionRules = [joinCodeParam];

const submitAnswerRules = [
  joinCodeParam,
  questionId,
  choicesIndex,
];

const selectBookEffectRules = [
  joinCodeParam,
  choiceId,
];

module.exports = {
  getNextQuestionRules,
  submitAnswerRules,
  selectBookEffectRules,
};
