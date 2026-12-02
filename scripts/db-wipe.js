// Empties only the dedicated test database or the explicitly configured CI database.
const isGitHubActions = process.env.GITHUB_ACTIONS === 'true';

if (!isGitHubActions) {
  process.env.NODE_ENV = 'test';
}

const { sequelize } = require('../src/models');
const env = require('../src/config/env');

async function main() {
  const expectedDatabase = isGitHubActions
    ? env.db.name
    : `${env.db.name}_test`;

  const expectedEnvironment = isGitHubActions ? 'development' : 'test';

  if (env.nodeEnv !== expectedEnvironment) {
    throw new Error(
      `DB wipe blocked. Expected NODE_ENV=${expectedEnvironment}, got ${env.nodeEnv}.`
    );
  }

  const [rows] = await sequelize.query(
    'SELECT current_database() AS database'
  );

  const actualDatabase = rows[0]?.database;

  if (!expectedDatabase || actualDatabase !== expectedDatabase) {
    throw new Error(
      `DB wipe blocked. Expected "${expectedDatabase}", connected to "${actualDatabase}".`
    );
  }

  await sequelize.query('DROP SCHEMA public CASCADE');
  await sequelize.query('CREATE SCHEMA public');

  console.log(`Database ${actualDatabase} is empty.`);
}

main()
  .catch((error) => {
    console.error('DB WIPE FAILED:', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());