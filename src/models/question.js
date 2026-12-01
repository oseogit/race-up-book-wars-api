module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Question',
    {
      question_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      set_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      position: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      text: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      choices: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      correct_index: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      time_limit_sec: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      difficulty: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'MEDIUM',
      },
    },
    {
      tableName: 'questions',
      timestamps: false,
    }
  );