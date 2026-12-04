
'use strict';

const EFFECTS = [
  { effect_type: 'CLIMB_3_SHELVES', effect_value: 3 },
  { effect_type: 'CLIMB_2_SHELVES', effect_value: 2 },
  { effect_type: 'CLIMB_1_SHELF', effect_value: 1 },
];

module.exports = {
  async up(queryInterface) {
    for (const effect of EFFECTS) {
      const [existing] = await queryInterface.sequelize.query(
        'SELECT book_effects_id FROM book_effects WHERE effect_type = :effectType LIMIT 1',
        {
          replacements: { effectType: effect.effect_type },
        }
      );

      if (existing.length === 0) {
        await queryInterface.bulkInsert('book_effects', [effect]);
      }
    }
  },

  // Intentionally leave existing effect records untouched on rollback.
  async down() {},
};
