const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

// Load models
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

// User and QuestionSet
User.hasMany(QuestionSet, {
  foreignKey: 'host_user_id',
  as: 'questionSets',
});
QuestionSet.belongsTo(User, {
  foreignKey: 'host_user_id',
  as: 'host',
});

// User and GameSession
User.hasMany(GameSession, {
  foreignKey: 'host_user_id',
  as: 'hostedSessions',
});
GameSession.belongsTo(User, {
  foreignKey: 'host_user_id',
  as: 'host',
});

// QuestionSet and GameSession
QuestionSet.hasMany(GameSession, {
  foreignKey: 'set_id',
  as: 'sessions',
});
GameSession.belongsTo(QuestionSet, {
  foreignKey: 'set_id',
  as: 'questionSet',
});

// QuestionSet and Question
QuestionSet.hasMany(Question, {
  foreignKey: 'set_id',
  as: 'questions',
});
Question.belongsTo(QuestionSet, {
  foreignKey: 'set_id',
  as: 'questionSet',
});

// GameSession and Player
GameSession.hasMany(Player, {
  foreignKey: 'session_id',
  as: 'players',
});
Player.belongsTo(GameSession, {
  foreignKey: 'session_id',
  as: 'session',
});

// User and Player
User.hasMany(Player, {
  foreignKey: 'user_id',
  as: 'playerEntries',
});
Player.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// Player and Answer
Player.hasMany(Answer, {
  foreignKey: 'player_id',
  as: 'answers',
});
Answer.belongsTo(Player, {
  foreignKey: 'player_id',
  as: 'player',
});

// Question and Answer
Question.hasMany(Answer, {
  foreignKey: 'question_id',
  as: 'answers',
});
Answer.belongsTo(Question, {
  foreignKey: 'question_id',
  as: 'question',
});

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  GameSession,
  Player,
  Question,
  Answer,
};