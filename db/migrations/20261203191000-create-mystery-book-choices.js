
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('mystery_book_choices', {
      choice_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      answer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'answers',
          key: 'answer_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      book_effects_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'book_effects',
          key: 'book_effects_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      display_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      selected_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addConstraint('mystery_book_choices', {
      fields: ['answer_id', 'book_effects_id'],
      type: 'unique',
      name: 'mystery_book_choices_answer_effect_unique',
    });

    await queryInterface.addConstraint('mystery_book_choices', {
      fields: ['answer_id', 'display_order'],
      type: 'unique',
      name: 'mystery_book_choices_answer_order_unique',
    });

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX mystery_book_choices_one_selected_per_answer
      ON mystery_book_choices (answer_id)
      WHERE selected_at IS NOT NULL
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('mystery_book_choices');
  },
};
