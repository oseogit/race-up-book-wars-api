module.exports = {
  testEnvironment: 'node',
  globalSetup: './tests/setup/global-setup.js',
  setupFiles: ['./tests/setup/set-test-env.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
  ],
};