const { matchedData } = require('express-validator');
const gameplayService = require('../services/gameplay.service');

async function getCurrentQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const question = await gameplayService.getCurrentQuestion(code);

  res.status(200).json({ question });
}

async function submitAnswer(req, res) {
  const data = matchedData(req, {
    locations: ['params', 'body'],
  });

  const result = await gameplayService.submitAnswer(
    data.code,
    {
      question_id: data.question_id,
      choices_index: data.choices_index,
    },
    req.user
  );

  res.status(201).json({ result });
}

async function getLeaderboard(req, res) {
  const data = matchedData(req, {
    locations: ['params', 'query'],
  });

  const leaderboard = await gameplayService.getLeaderboard(
    data.code,
    data.limit || 10
  );

  res.status(200).json({ leaderboard });
}

module.exports = {
  getCurrentQuestion,
  submitAnswer,
  getLeaderboard,
};