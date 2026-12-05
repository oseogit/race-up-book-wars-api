
const {
  sequelize,
  GameSession,
  Player,
  Question,
  Answer,
  PlayerQuestionProgress,
  RetryPool,
  BookEffect,
  MysteryBookChoice,
} = require('../models');

function createError(statusCode, code, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

async function getPlayerSession(code, user) {
  const session = await GameSession.findOne({
    where: { join_code: code },
  });

  if (!session) {
    throw createError(404, 'SESSION_NOT_FOUND', 'Session not found.');
  }

  if (session.status !== 'RUNNING') {
    throw createError(409, 'SESSION_NOT_RUNNING', 'Session is not running.');
  }

  const player = await Player.findOne({
    where: {
      session_id: session.session_id,
      user_id: user.user_id,
    },
  });

  if (!player) {
    throw createError(
      403,
      'PLAYER_NOT_FOUND',
      'You are not a player in this session.'
    );
  }

  return { session, player };
}

async function resolveNextQuestion(session, player, transaction) {
  const questions = await Question.findAll({
    where: { set_id: session.set_id },
    order: [
      ['position', 'ASC'],
      ['question_id', 'ASC'],
    ],
    attributes: [
      'question_id',
      'position',
      'text',
      'type',
      'choices',
      'time_limit_sec',
      'difficulty',
    ],
    transaction,
  });

  if (!questions.length) {
    throw createError(404, 'NO_QUESTIONS', 'This question set has no questions.');
  }

  const retryEntries = await RetryPool.findAll({
    where: { player_id: player.player_id },
    order: [['added_at', 'ASC']],
    transaction,
  });

  const retryIds = new Set(
    retryEntries.map((entry) => entry.question_id)
  );

  const completed = await PlayerQuestionProgress.findAll({
    where: {
      player_id: player.player_id,
      status: 'COMPLETED',
    },
    attributes: ['question_id'],
    transaction,
  });

  const completedIds = new Set(
    completed.map((entry) => entry.question_id)
  );

  const nextRegular = questions.find(
    (question) =>
      !completedIds.has(question.question_id) &&
      !retryIds.has(question.question_id)
  );

  if (nextRegular) {
    return { question: nextRegular, is_retry: false };
  }

  const nextRetry = retryEntries[0];

  if (nextRetry) {
    const question = questions.find(
      (item) => item.question_id === nextRetry.question_id
    );

    if (question) {
      return { question, is_retry: true };
    }
  }

  return { question: null, is_retry: false };
}

async function getNextQuestion(code, user) {
  const { session, player } = await getPlayerSession(code, user);
  const result = await resolveNextQuestion(session, player);

  if (!result.question && !player.finished_at) {
    await player.update({ finished_at: new Date() });
  }

  return result;
}

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

async function createMysteryBookChoices(answer, transaction) {
  const effects = await BookEffect.findAll({
  where: {
    effect_type: [
      'CLIMB_3_SHELVES',
      'CLIMB_2_SHELVES',
      'CLIMB_1_SHELF',
    ],
  },
  order: [['book_effects_id', 'ASC']],
  transaction,
});

  if (effects.length < 3) {
    throw createError(
      503,
      'MYSTERY_BOOK_EFFECTS_UNAVAILABLE',
      'At least three Mystery Book effects are required.'
    );
  }

  const selectedEffects = shuffle(effects).slice(0, 3);

  const choices = await MysteryBookChoice.bulkCreate(
    selectedEffects.map((effect, index) => ({
      answer_id: answer.answer_id,
      book_effects_id: effect.book_effects_id,
      display_order: index + 1,
      selected_at: null,
    })),
    { transaction, returning: true }
  );

  // Keep the effects hidden until the player selects a book.
  return choices.map((choice) => ({
    choice_id: choice.choice_id,
    display_order: choice.display_order,
  }));
}

async function submitAnswer(code, data, user) {
  const { session, player } = await getPlayerSession(code, user);

  if (!Number.isInteger(data.choices_index) || data.choices_index < 0) {
    throw createError(
      400,
      'INVALID_ANSWER',
      'A valid choices_index is required.'
    );
  }

  return sequelize.transaction(async (transaction) => {
    const question = await Question.findOne({
      where: {
        question_id: data.question_id,
        set_id: session.set_id,
      },
      transaction,
    });

    if (!question) {
      throw createError(
        404,
        'QUESTION_NOT_FOUND',
        'Question not found in this session.'
      );
    }

    if (
      !Array.isArray(question.choices) ||
      data.choices_index >= question.choices.length
    ) {
      throw createError(
        400,
        'INVALID_ANSWER',
        'The selected choice does not exist.'
      );
    }

    const existingProgress = await PlayerQuestionProgress.findOne({
      where: {
        player_id: player.player_id,
        question_id: question.question_id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const retryEntry = await RetryPool.findOne({
      where: {
        player_id: player.player_id,
        question_id: question.question_id,
      },
      transaction,
    });

    if (existingProgress?.status === 'COMPLETED') {
      throw createError(
        409,
        'QUESTION_COMPLETED',
        'This question is already completed.'
      );
    }

    const next = await resolveNextQuestion(session, player, transaction);

    if (
      !next.question ||
      next.question.question_id !== question.question_id
    ) {
      throw createError(
        409,
        'QUESTION_NOT_CURRENT',
        'This is not your current question.'
      );
    }

    const isCorrect = data.choices_index === question.correct_index;

    const answer = await Answer.create(
      {
        player_id: player.player_id,
        question_id: question.question_id,
        choices_index: data.choices_index,
        is_correct: isCorrect,
      },
      { transaction }
    );

    const attempts = (existingProgress?.attempts || 0) + 1;

    if (existingProgress) {
      await existingProgress.update(
        {
          attempts,
          status: isCorrect ? 'COMPLETED' : 'RETRY',
          completed_at: isCorrect ? new Date() : null,
        },
        { transaction }
      );
    } else {
      await PlayerQuestionProgress.create(
        {
          player_id: player.player_id,
          question_id: question.question_id,
          attempts,
          status: isCorrect ? 'COMPLETED' : 'RETRY',
          completed_at: isCorrect ? new Date() : null,
        },
        { transaction }
      );
    }

    if (isCorrect && retryEntry) {
      await retryEntry.destroy({ transaction });
    } else if (!isCorrect && !retryEntry) {
      await RetryPool.create(
        {
          player_id: player.player_id,
          question_id: question.question_id,
        },
        { transaction }
      );
    }

    let mysteryBookChoices = [];

    if (isCorrect) {
      mysteryBookChoices = await createMysteryBookChoices(
        answer,
        transaction
      );
    }

    return {
      question_id: question.question_id,
      is_correct: isCorrect,
      attempts,
      added_to_retry_pool: !isCorrect && !retryEntry,
      mystery_book_choices: mysteryBookChoices,
    };
  });
}


async function selectBookEffect(code, data, user) {
  const { session, player } = await getPlayerSession(code, user);

  return sequelize.transaction(async (transaction) => {
    const choice = await MysteryBookChoice.findOne({
      where: { choice_id: data.choice_id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!choice) {
      throw createError(404, 'BOOK_CHOICE_NOT_FOUND', 'Mystery Book choice not found.');
    }

    if (choice.selected_at) {
      throw createError(409, 'BOOK_ALREADY_SELECTED', 'This Mystery Book has already been selected.');
    }

    const answer = await Answer.findOne({
      where: {
        answer_id: choice.answer_id,
        player_id: player.player_id,
        is_correct: true,
      },
      transaction,
    });

    if (!answer) {
      throw createError(403, 'BOOK_CHOICE_NOT_OWNED', 'This choice does not belong to your correct answer.');
    }

    const effect = await BookEffect.findOne({
      where: { book_effects_id: choice.book_effects_id },
      transaction,
    });

    if (!effect) {
      throw createError(404, 'BOOK_EFFECT_NOT_FOUND', 'Book effect not found.');
    }

    if (![
      'CLIMB_3_SHELVES',
      'CLIMB_2_SHELVES',
      'CLIMB_1_SHELF',
    ].includes(effect.effect_type)) {
      throw createError(400, 'UNSUPPORTED_BOOK_EFFECT', 'This book effect is not supported yet.');
    }

    const amount = Number(effect.effect_value);

    if (!Number.isInteger(amount) || amount < 1) {
      throw createError(409, 'INVALID_BOOK_EFFECT', 'Book effect value is invalid.');
    }

    await choice.update(
      { selected_at: new Date() },
      { transaction }
    );

    const newPosition = player.shelf_position + amount;

    await player.update(
      { shelf_position: newPosition },
      { transaction }
    );

    return {
      choice_id: choice.choice_id,
      effect_type: effect.effect_type,
      shelves_climbed: amount,
      shelf_position: newPosition,
      session_id: session.session_id,
    };
  });
}

module.exports = {
  getNextQuestion,
  submitAnswer,
  selectBookEffect,
};
