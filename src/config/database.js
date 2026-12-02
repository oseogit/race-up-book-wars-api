// Database settings for BOTH the running API and sequelize-cli.
const env = require('./env');

function buildSettings(databaseName, useDatabaseUrl = true) {
  const common = {
    dialect: 'postgres',
    logging: false,
    seederStorage: 'sequelize',
    pool: { max: 10, min: 0, idle: 10000 },
    dialectOptions: env.db.ssl
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
  };

  if (useDatabaseUrl && env.db.url) {
    return {
      ...common,
      use_env_variable: 'DATABASE_URL',
    };
  }

  return {
    ...common,
    username: env.db.user,
    password: env.db.password,
    database: databaseName,
    host: env.db.host,
    port: env.db.port,
  };
}

module.exports = {
  development: buildSettings(env.db.name),
  test: buildSettings(`${env.db.name}_test`, false),
  production: buildSettings(env.db.name),
};