// Translates the NAME of a database constraint into the answer the client gets.
module.exports = {
  players_session_id_user_id_unique: {
    status: 409,
    code: 'PLAYER_ALREADY_JOINED',
    message: 'This player has already joined the session.',
  },

  game_sessions_set_id_fkey: {
    status: 409,
    code: 'QUESTION_SET_IN_USE',
    message: 'This question set was used in a game and cannot be deleted.',
  },

  users_school_id_key: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'An account with this school ID already exists.',
  },

  users_email_key: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'An account with this email already exists.',
  },
};
