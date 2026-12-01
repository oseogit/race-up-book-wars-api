module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Leaderboard',
    {
      entry_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      player_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      score: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      rank_position: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      achieved_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'leaderboard',
      timestamps: false,
    }
  );