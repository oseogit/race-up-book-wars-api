
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'BookEffect',
    {
      book_effects_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      effect_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      effect_value: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'book_effects',
      timestamps: false,
    }
  );
