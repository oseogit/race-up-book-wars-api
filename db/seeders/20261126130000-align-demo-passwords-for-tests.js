'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'Aklat-Demo-2026';

const DEMO_SCHOOL_IDS = [
  '2099-0001',
  '2099-0002',
  '2099-0003',
  '2099-0004',
  '2099-0005',
  '2099-0006',
  '2099-0007',
  '2099-0008',
  '2099-0100',
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      {
        school_id: {
          [Sequelize.Op.in]: DEMO_SCHOOL_IDS,
        },
      }
    );
  },

  async down() {},
};