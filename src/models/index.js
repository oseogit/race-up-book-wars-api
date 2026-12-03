
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const { use_env_variable, ...sequelizeOptions } = dbConfig;

const sequelize = use_env_variable
  ? new Sequelize(process.env[use_env_variable], sequelizeOptions)
  : new Sequelize(
      dbConfig.database,
      dbConfig.username,
      dbConfig.password,
      sequelizeOptions
    );

// Load models
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);
const PlayerQuestionProgress = require('./player-question-progress')(sequelize, DataTypes);
const RetryPool = require('./retry-pool')(sequelize, DataTypes);
const BookEffect = require('./book-effect')(sequelize, DataTypes);
const MysteryBookChoice = require('./mystery-book-choice')(sequelize, DataTypes);

// Relationships
User.hasMany(QuestionSet, {
  foreignKey: 'host_user_id',
  as: 'questionSets',
});
QuestionSet.belongsTo(User, {
  foreignKey: 'host_user_id',
  as: 'host',
});
QuestionSet.hasMany(Question, {
  foreignKey: 'set_id',
  as: 'questions',
});

Question.belongsTo(QuestionSet, {
  foreignKey: 'set_id',
  as: 'questionSet',
});

User.hasMany(GameSession, {
  foreignKey: 'host_user_id',
  as: 'hostedSessions',
});
GameSession.belongsTo(User, {
  foreignKey: 'host_user_id',
  as: 'host',
});

QuestionSet.hasMany(GameSession, {
  foreignKey: 'set_id',
  as: 'sessions',
});
GameSession.belongsTo(QuestionSet, {
  foreignKey: 'set_id',
  as: 'questionSet',
});

GameSession.hasMany(Player, {
  foreignKey: 'session_id',
  as: 'players',
});
Player.belongsTo(GameSession, {
  foreignKey: 'session_id',
  as: 'session',
});

// Gameplay associations
Answer.hasMany(MysteryBookChoice, {
  foreignKey: 'answer_id',
});
MysteryBookChoice.belongsTo(Answer, {
  foreignKey: 'answer_id',
});

BookEffect.hasMany(MysteryBookChoice, {
  foreignKey: 'book_effects_id',
});
MysteryBookChoice.belongsTo(BookEffect, {
  foreignKey: 'book_effects_id',
});
Player.hasMany(Answer, { foreignKey: 'player_id' });
Answer.belongsTo(Player, { foreignKey: 'player_id' });

Question.hasMany(Answer, { foreignKey: 'question_id' });
Answer.belongsTo(Question, { foreignKey: 'question_id' });

Player.hasMany(PlayerQuestionProgress, { foreignKey: 'player_id' });
PlayerQuestionProgress.belongsTo(Player, { foreignKey: 'player_id' });

Question.hasMany(PlayerQuestionProgress, { foreignKey: 'question_id' });
PlayerQuestionProgress.belongsTo(Question, { foreignKey: 'question_id' });

Player.hasMany(RetryPool, { foreignKey: 'player_id' });
RetryPool.belongsTo(Player, { foreignKey: 'player_id' });

Question.hasMany(RetryPool, { foreignKey: 'question_id' });
RetryPool.belongsTo(Question, { foreignKey: 'question_id' });

User.hasMany(Player, {
  foreignKey: 'user_id',
  as: 'playerEntries',
});
Player.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  Question,
  GameSession,
  Player,
  Answer,
  PlayerQuestionProgress,
  RetryPool,
  BookEffect,
  MysteryBookChoice,
};
