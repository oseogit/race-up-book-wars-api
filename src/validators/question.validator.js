
const { body, param, query } = require('express-validator');

const MAX_INT = 2147483647;

const setIdParam = param('id')
  .isInt({ min: 1, max: MAX_INT })
  .withMessage('id must be a positive whole number')
  .toInt();

const questionIdParam = param('questionId')
  .isInt({ min: 1, max: MAX_INT })
  .withMessage('questionId must be a positive whole number')
  .toInt();

const validChoices = (choices) =>
  Array.isArray(choices) &&
  choices.length >= 2 &&
  choices.every((choice) => typeof choice === 'string' && choice.trim());

const validCorrectIndex = (value) =>
  (typeof value === 'number' && Number.isInteger(value) && value >= 0) ||
  (typeof value === 'string' && /^\d+$/.test(value));

const questionFields = [
  body('text')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('text is required'),

  body('type')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('type is required')
    .isLength({ max: 30 }),

  body('choices')
    .custom(validChoices)
    .withMessage('choices must contain at least two non-empty strings'),

  body('correct_index')
    .custom(validCorrectIndex)
    .withMessage('correct_index must be a non-negative integer')
    .bail()
    .toInt()
    .custom((value, { req }) => {
      if (Array.isArray(req.body.choices) && value >= req.body.choices.length) {
        throw new Error('correct_index must point to an existing choice');
      }
      return true;
    }),

  body('time_limit_sec')
    .isInt({ min: 1, max: 3600 })
    .withMessage('time_limit_sec must be between 1 and 3600')
    .toInt(),

  body('difficulty')
    .optional()
    .isIn(['EASY', 'MEDIUM', 'HARD'])
    .withMessage('difficulty must be EASY, MEDIUM, or HARD'),
];

const createQuestionRules = [
  setIdParam,
  ...questionFields,
];

const updateQuestionRules = [
  setIdParam,
  questionIdParam,
  body('text').optional().isString().trim().notEmpty(),
  body('type').optional().isString().trim().notEmpty().isLength({ max: 30 }),
  body('choices')
    .optional()
    .custom(validChoices)
    .withMessage('choices must contain at least two non-empty strings'),
  body('correct_index')
    .optional()
    .custom(validCorrectIndex)
    .withMessage('correct_index must be a non-negative integer')
    .bail()
    .toInt()
    .custom((value, { req }) => {
      if (Array.isArray(req.body.choices) && value >= req.body.choices.length) {
        throw new Error('correct_index must point to an existing choice');
      }
      return true;
    }),
  body('time_limit_sec').optional().isInt({ min: 1, max: 3600 }).toInt(),
  body('difficulty').optional().isIn(['EASY', 'MEDIUM', 'HARD']),
];

const listQuestionRules = [
  setIdParam,
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('sort').optional().isIn(['position', 'text', 'difficulty']),
  query('order').optional().isIn(['ASC', 'DESC']),
  query('q').optional().isString().trim(),
];

module.exports = {
  createQuestionRules,
  updateQuestionRules,
  listQuestionRules,
  questionIdParam,
  setIdParam,
};
