
const { Router } = require('express');
const sessionController = require('../controllers/session.controller');
const playerController = require('../controllers/player.controller');
const gameplayController = require('../controllers/gameplay.controller');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');

const {
  createSessionRules,
  updateSessionRules,
  sessionCodeRules,
  joinPlayerRules,
} = require('../validators/session.validator');

const {
  getNextQuestionRules,
  submitAnswerRules,
  selectBookEffectRules,
} = require('../validators/gameplay.validator');

const router = Router();

// Create session
router.post(
  '/',
  requireUser('HOST', 'ADMIN'),
  createSessionRules,
  validate,
  sessionController.createSession
);

// Get session details
router.get(
  '/:code',
  sessionCodeRules,
  validate,
  sessionController.getSession
);

// Update session
router.patch(
  '/:code',
  requireUser('HOST', 'ADMIN'),
  updateSessionRules,
  validate,
  sessionController.updateSession
);

// Join or rejoin session
router.post(
  '/:code/players',
  requireUser(),
  joinPlayerRules,
  validate,
  playerController.joinPlayer
);

// List session players
router.get(
  '/:code/players',
  sessionCodeRules,
  validate,
  playerController.listPlayers
);

// Get next question
router.get(
  '/:code/questions/next',
  requireUser(),
  getNextQuestionRules,
  validate,
  gameplayController.getNextQuestion
);

// Submit answer
router.post(
  '/:code/answers',
  requireUser(),
  submitAnswerRules,
  validate,
  gameplayController.submitAnswer
);

// Select Mystery Book and apply effect
router.post(
  '/:code/book-effects',
  requireUser(),
  selectBookEffectRules,
  validate,
  gameplayController.selectBookEffect
);

module.exports = router;
