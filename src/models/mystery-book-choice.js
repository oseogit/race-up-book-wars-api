
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'MysteryBookChoice',
    {
      choice_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      answer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      book_effects_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      selected_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'mystery_book_choices',
      timestamps: false,
    }
  );
