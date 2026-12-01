// The rules of accounts and login. A service says no by THROWING an AppError.
// It never touches req or res.
const userRepository = require('../repositories/user.repository');
const passwordHelper = require('../security/password');
const tokenHelper = require('../security/token');
const { unauthorized } = require('../errors/app-error');

// Rule: everyone who registers is a PLAYER. The role is not read from the request at all.
// A taken school ID or email is stopped by the database (UNIQUE) and becomes 409 in constraint-map.js.
async function register(data) {
  const password_hash = await passwordHelper.hash(data.password);
  return userRepository.create({
    school_id: data.school_id,
    full_name: data.full_name,
    email: data.email,
    role: 'PLAYER',
    password_hash,
  });
}

// Rule: a wrong password and an unknown school ID give the SAME error, and take the
// same time (password.matches compares against a dummy hash when there is no account).
async function login({ school_id, password }) {
  const user = await userRepository.findForLogin(school_id);
  const ok = await passwordHelper.matches(password, user ? user.password_hash : null);

  if (!ok) {
    throw unauthorized('School ID or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  const token = tokenHelper.issue(user);
  const { iat, exp } = tokenHelper.verify(token);

  return { token, token_type: 'Bearer', expires_in: exp - iat, user };
}

module.exports = { register, login };
