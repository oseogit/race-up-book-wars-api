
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
  answerRules,
  leaderboardRules,
} = require('../validators/gameplay.validator');

const router = Router();

router.post(
  '/',
  requireUser('HOST', 'ADMIN'),
  createSessionRules,
  validate,
  sessionController.createSession
);

router.get(
  '/:code',
  requireUser(),
  sessionCodeRules,
  validate,
  sessionController.getSession
);

router.get(
  '/:code/question',
  requireUser(),
  sessionCodeRules,
  validate,
  gameplayController.getCurrentQuestion
);

router.post(
  '/:code/answers',
  requireUser(),
  answerRules,
  validate,
  gameplayController.submitAnswer
);

router.get(
  '/:code/leaderboard',
  requireUser(),
  leaderboardRules,
  validate,
  gameplayController.getLeaderboard
);

router.patch(
  '/:code',
  requireUser('HOST', 'ADMIN'),
  updateSessionRules,
  validate,
  sessionController.updateSession
);

router.post(
  '/:code/players',
  requireUser(),
  joinPlayerRules,
  validate,
  playerController.joinPlayer
);

router.get(
  '/:code/players',
  requireUser('HOST', 'ADMIN'),
  sessionCodeRules,
  validate,
  playerController.listPlayers
);

module.exports = router;
