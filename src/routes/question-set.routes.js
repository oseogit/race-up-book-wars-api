
const { Router } = require('express');
const questionSetController = require('../controllers/question-set.controller');
const questionController = require('../controllers/question.controller');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const uploadCover = require('../middlewares/upload-cover');

const {
  createQuestionSetRules,
  updateQuestionSetRules,
  questionSetIdRules,
} = require('../validators/question-set.validator');

const {
  createQuestionRules,
  updateQuestionRules,
  listQuestionRules,
  questionIdParam,
  setIdParam,
} = require('../validators/question.validator');

const router = Router();

router.use(requireUser('HOST', 'ADMIN'));

// Question set CRUD
router.post(
  '/',
  createQuestionSetRules,
  validate,
  questionSetController.createQuestionSet
);

router.get('/', questionSetController.getQuestionSets);

// Cover image upload
router.put(
  '/:id/cover',
  questionSetIdRules,
  validate,
  uploadCover,
  questionSetController.uploadQuestionSetCover
);

// Nested question endpoints
router.get(
  '/:id/questions',
  listQuestionRules,
  validate,
  questionController.listQuestions
);

router.post(
  '/:id/questions',
  createQuestionRules,
  validate,
  questionController.createQuestion
);

router.patch(
  '/:id/questions/:questionId',
  updateQuestionRules,
  validate,
  questionController.updateQuestion
);

router.delete(
  '/:id/questions/:questionId',
  [setIdParam, questionIdParam],
  validate,
  questionController.deleteQuestion
);

// Single question set endpoints
router.get(
  '/:id',
  questionSetIdRules,
  validate,
  questionSetController.getQuestionSet
);

router.patch(
  '/:id',
  updateQuestionSetRules,
  validate,
  questionSetController.updateQuestionSet
);

router.delete(
  '/:id',
  questionSetIdRules,
  validate,
  questionSetController.deleteQuestionSet
);

module.exports = router;
