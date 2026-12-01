
'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        'book_effects',
        {},
        { transaction }
      );

      await queryInterface.bulkInsert(
        'book_effects',
        [
          { effect_type: 'CLIMB_3_SHELVES', effect_value: 3 },
          { effect_type: 'CLIMB_2_SHELVES', effect_value: 2 },
          { effect_type: 'CLIMB_1_SHELF', effect_value: 1 },
          { effect_type: 'PULL_PLAYER', effect_value: 2 },
          { effect_type: 'THROW_BOOK', effect_value: 1 },
        ],
        { transaction }
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete('book_effects', {}, { transaction });

      await queryInterface.bulkInsert(
        'book_effects',
        [
          { effect_type: 'EXTRA_POINTS', effect_value: 10 },
          { effect_type: 'SKIP_SHELF', effect_value: 1 },
        ],
        { transaction }
      );
    });
  },
};
