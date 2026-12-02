// Runs once before all tests. All database commands explicitly target test.
const { execSync } = require('child_process');

module.exports = async () => {
  const run = (command) =>
    execSync(command, {
      stdio: 'pipe',
      env: { ...process.env, NODE_ENV: 'test' },
    });

  try {
    run('npx sequelize-cli db:create --env test');
  } catch (error) {
    const output = `${error.stdout || ''}\n${error.stderr || ''}\n${error.message || ''}`;

    if (!/already exists/i.test(output)) {
      throw error;
    }
  }

  run('node scripts/db-wipe.js');
  run('npx sequelize-cli db:migrate --env test');
  run('npx sequelize-cli db:seed:all --env test');
};