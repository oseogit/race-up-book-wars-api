const { body, param, query } = require('express-validator');

const sessionCode = param('code')
  .isString()
  .trim()
  .matches(/^[1-9][0-9]{5}$/)
  .withMessage('code must be exactly 6 numeric digits and cannot start with 0');

const questionId = () => body('question_id')
  .exists()
  .withMessage('question_id is required')
  .bail()
  .isInt({ min: 1 })
  .withMessage('question_id must be a positive integer')
  .toInt();

const choicesIndex = () => body('choices_index')
  .exists()
  .withMessage('choices_index is required')
  .bail()
  .isInt({ min: 0 })
  .withMessage('choices_index must be a non-negative integer')
  .toInt();

const answerRules = [sessionCode, questionId(), choicesIndex()];

const leaderboardRules = [
  sessionCode,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100')
    .toInt(),
];

module.exports = {
  answerRules,
  leaderboardRules,
};