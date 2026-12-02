
// Database settings for BOTH the running API and sequelize-cli.
const env = require('./env');

function buildSettings(databaseName) {
  return env.db.url
    ? {
        use_env_variable: 'DATABASE_URL',
        dialect: 'postgres',
        logging: false,
        seederStorage: 'sequelize',
        pool: { max: 10, min: 0, idle: 10000 },
        dialectOptions: env.db.ssl
          ? { ssl: { require: true, rejectUnauthorized: false } }
          : {},
      }
    : {
        username: env.db.user,
        password: env.db.password,
        database: databaseName,
        host: env.db.host,
        port: env.db.port,
        dialect: 'postgres',
        logging: false,
        seederStorage: 'sequelize',
        pool: { max: 10, min: 0, idle: 10000 },
        dialectOptions: env.db.ssl
          ? { ssl: { require: true, rejectUnauthorized: false } }
          : {},
      };
}

module.exports = {
  development: buildSettings(env.db.name),
  test: buildSettings(env.db.name),
  production: buildSettings(env.db.name),
};
