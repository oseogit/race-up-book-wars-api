// Empties only the dedicated test database.
process.env.NODE_ENV = 'test';

const { sequelize } = require('../src/models');
const env = require('../src/config/env');

async function main() {
  if (env.nodeEnv !== 'test') {
    throw new Error('DB wipe is allowed only in NODE_ENV=test.');
  }

  const [rows] = await sequelize.query(
    'SELECT current_database() AS database'
  );

  const actualDatabase = rows[0]?.database;

  if (!actualDatabase || !actualDatabase.endsWith('_test')) {
    throw new Error(
      `DB wipe blocked. Actual database "${actualDatabase}" does not end in _test.`
    );
  }

  await sequelize.query('DROP SCHEMA public CASCADE');
  await sequelize.query('CREATE SCHEMA public');

  console.log(`Test database ${actualDatabase} is empty.`);
}

main()
  .catch((error) => {
    console.error('DB WIPE FAILED:', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());