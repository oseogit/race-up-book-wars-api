
const { matchedData } = require('express-validator');
const gameplayService = require('../services/gameplay.service');

async function getNextQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });

  const result = await gameplayService.getNextQuestion(code, req.user);

  res.status(200).json(result);
}

async function submitAnswer(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });

  const result = await gameplayService.submitAnswer(
    code,
    data,
    req.user
  );

  res.status(201).json({ answer: result });
}

async function selectBookEffect(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });

  const result = await gameplayService.selectBookEffect(
    code,
    data,
    req.user
  );

  res.status(200).json({ book_effect: result });
}

module.exports = {
  getNextQuestion,
  submitAnswer,
  selectBookEffect,
};
