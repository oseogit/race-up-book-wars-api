
'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'Aklat-Demo-2026';
const ADMIN_SCHOOL_ID = '2099-0100';
const PLACEHOLDER = 'demo_hash_not_for_login';

module.exports = {
  async up(queryInterface) {
    if (DEMO_PASSWORD === 'CHANGE-ME') {
      throw new Error(
        'Set DEMO_PASSWORD in 20261122090100-demo-passwords.js first.'
      );
    }

    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

    // Set passwords only for accounts without a usable password.
    // Keep existing valid password hashes unchanged.
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      { password_hash: null }
    );

    // Legacy Week 10/11 demo accounts may use this known placeholder.
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      { password_hash: PLACEHOLDER }
    );

    // Create the demo ADMIN only if it does not already exist.
    const existing = await queryInterface.rawSelect(
      'users',
      { where: { school_id: ADMIN_SCHOOL_ID } },
      ['user_id']
    );

    if (!existing) {
      const now = new Date();

      await queryInterface.bulkInsert('users', [{
        nickname: 'admin_demo',
        password_hash: hash,
        school_id: ADMIN_SCHOOL_ID,
        full_name: 'Demo Admin',
        email: 'admin@demo.test',
        role: 'ADMIN',
        created_at: now,
        updated_at: now,
      }]);
    }
  },

  // Intentionally non-destructive: do not delete an existing ADMIN
  // or overwrite passwords belonging to existing accounts.
  async down() {},
};
