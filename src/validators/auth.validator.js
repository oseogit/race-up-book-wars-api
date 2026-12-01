// Rules for the account endpoints. A rule that is not written here never reaches
// the service: the controller reads only matchedData(), so a "role" sent to
// POST /auth/register is simply dropped.
const { body, param } = require('express-validator');

const MAX_INT = 2147483647;
const ROLES = ['PLAYER', 'HOST', 'ADMIN'];

const registerRules = [
  body('school_id')
    .exists().withMessage('school_id is required')
    .bail()
    .isString().withMessage('school_id must be text')
    .bail()
    .trim()
    .matches(/^\d{4}-\d{4}$/).withMessage('school_id must look like 2026-0001'),

  body('full_name')
    .exists().withMessage('full_name is required')
    .bail()
    .isString().withMessage('full_name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('full_name must be 2 to 100 characters'),

  body('email')
    .exists().withMessage('email is required')
    .bail()
    .isString().withMessage('email must be text')
    .bail()
    .trim()
    .isEmail().withMessage('email must be a valid email address')
    .bail()
    .isLength({ max: 255 }).withMessage('email must be at most 255 characters')
    .toLowerCase(),

  // bcrypt reads only the first 72 BYTES, so a longer password would be silently cut.
  body('password')
    .exists().withMessage('password is required')
    .bail()
    .isString().withMessage('password must be text')
    .bail()
    .isLength({ min: 8, max: 72 }).withMessage('password must be 8 to 72 characters')
    .bail()
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('password must be at most 72 bytes')
    .bail()
    .matches(/[A-Za-z]/).withMessage('password needs at least one letter')
    .bail()
    .matches(/\d/).withMessage('password needs at least one number'),
];

// Login only checks that both fields exist and are text. It never says "too short":
// a wrong password and an unknown school ID must look the same.
const loginRules = [
  body('school_id')
    .exists().withMessage('school_id is required')
    .bail()
    .isString().withMessage('school_id must be text')
    .bail()
    .trim()
    .notEmpty().withMessage('school_id is required'),

  body('password')
    .exists().withMessage('password is required')
    .bail()
    .isString().withMessage('password must be text')
    .bail()
    .notEmpty().withMessage('password is required'),
];

const roleRules = [
  param('id')
    .isInt({ min: 1, max: MAX_INT }).withMessage('id must be a positive whole number')
    .toInt(),

  body('role')
    .exists().withMessage('role is required')
    .bail()
    .isIn(ROLES).withMessage(`role must be one of: ${ROLES.join(', ')}`),
];

module.exports = { registerRules, loginRules, roleRules };
