'use strict';

// Week 6 gave every account a nickname. Real accounts (Week 12) are identified by
// school_id, and register does not ask for a nickname, so the column must accept NULL.
// The UNIQUE rule stays: PostgreSQL allows many NULLs under a UNIQUE constraint.
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query('ALTER TABLE users ALTER COLUMN nickname DROP NOT NULL');
  },

  async down(queryInterface) {
    // Give every empty nickname a value first, or SET NOT NULL would fail.
    await queryInterface.sequelize.query(
      "UPDATE users SET nickname = 'user_' || user_id WHERE nickname IS NULL"
    );
    await queryInterface.sequelize.query('ALTER TABLE users ALTER COLUMN nickname SET NOT NULL');
  },
};
