
const { body, param } = require('express-validator');

const MAX_INT = 2147483647;

const joinCodeParam = param('code')
  .isString().withMessage('code must be text')
  .bail()
  .trim()
  .matches(/^[1-9][0-9]{5}$/)
  .withMessage('code must be exactly 6 numeric digits and cannot start with 0');

const setId = () => body('set_id')
  .exists().withMessage('set_id is required')
  .bail()
  .isInt({ min: 1, max: MAX_INT })
  .withMessage('set_id must be a positive whole number')
  .toInt();

const timeLimit = () => body('time_limit_sec')
  .exists().withMessage('time_limit_sec is required')
  .bail()
  .isInt({ min: 1, max: 3600 })
  .withMessage('time_limit_sec must be between 1 and 3600 seconds')
  .toInt();

const status = () => body('status')
  .optional()
  .isIn(['RUNNING', 'CLOSED'])
  .withMessage('status must be RUNNING or CLOSED');

const currentPosition = () => body('current_position')
  .optional()
  .isInt({ min: 1, max: MAX_INT })
  .withMessage('current_position must be a positive whole number')
  .toInt();

const requireSessionUpdate = (req, res, next) => {
  if (
    req.body.status === undefined &&
    req.body.current_position === undefined
  ) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Provide status or current_position.',
      },
    });
  }

  next();
};

const createSessionRules = [setId(), timeLimit()];

const nickname = () => body('nickname')
  .exists().withMessage('nickname is required')
  .bail()
  .isString().withMessage('nickname must be text')
  .bail()
  .trim()
  .isLength({ min: 2, max: 50 })
  .withMessage('nickname must be 2 to 50 characters');

const joinPlayerRules = [joinCodeParam, nickname()];

const updateSessionRules = [
  joinCodeParam,
  status(),
  currentPosition(),
  requireSessionUpdate,
];

const sessionCodeRules = [joinCodeParam];

module.exports = {
  createSessionRules,
  updateSessionRules,
  sessionCodeRules,
  joinPlayerRules,
};
