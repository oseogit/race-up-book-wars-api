# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-04, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | ; PK | Unique identifier for each submitted player answer. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the player who submitted the answer. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the question being answered. |
| `choices_index` | integer | no |  |  | Zero-based index of the selected answer choice. |
| `is_correct` | boolean | no |  |  | Indicates whether the submitted answer is correct. |
| `answered_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the player submitted the answer. |

### `book_effects`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `book_effects_id` | integer | no | auto number | ; PK | Unique identifier for each Mystery Book effect. |
| `effect_type` | character varying(50) | no |  |  | Category or type of effect associated with the Mystery Book. |
| `effect_value` | integer | no |  |  | Numeric value used by the associated book effect. |

### `game_sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | ; PK | Unique identifier for each game session. |
| `host_user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | Identifies the user hosting the game session. |
| `set_id` | integer | no |  | ; FK REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE RESTRICT | Identifies the question set used in the session. |
| `join_code` | character varying(6) | no |  | ; UNIQUE (game_sessions_join_code_key) | Unique code that players use to join the session. |
| `status` | character varying(20) | no | `'WAITING'` |  | Current state of the game session. |
| `created_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the session was created. |
| `started_at` | timestamp with time zone | yes |  |  | Date and time when the session started. |
| `ended_at` | timestamp with time zone | yes |  |  | Date and time when the session ended. |
| `time_limit_sec` | integer | no |  |  | Time limit, in seconds, configured for the session. |

### `leaderboard`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `entry_id` | integer | no | auto number | ; PK | Unique identifier for each leaderboard entry. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the player associated with the leaderboard entry. |
| `score` | integer | no | `0` |  | Player's recorded score for the leaderboard entry. |
| `rank_position` | integer | no |  |  | Player's ranking position on the leaderboard. |
| `achieved_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the leaderboard result was recorded. |

### `mystery_book_choices`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choice_id` | integer | no | auto number | ; PK | Unique identifier for each Mystery Book choice record. |
| `answer_id` | integer | no |  | ; FK REFERENCES answers(answer_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (mystery_book_choices_answer_effect_unique); UNIQUE (mystery_book_choices_answer_order_unique) | Identifies the answer associated with the Mystery Book choice. |
| `book_effects_id` | integer | no |  | ; FK REFERENCES book_effects(book_effects_id) ON UPDATE CASCADE ON DELETE RESTRICT; UNIQUE (mystery_book_choices_answer_effect_unique) | Identifies the Mystery Book effect assigned to the choice. |
| `display_order` | integer | no |  | ; UNIQUE (mystery_book_choices_answer_order_unique) | Order in which the Mystery Book choice is presented. |
| `selected_at` | timestamp with time zone | yes |  |  | Date and time when the player selected the Mystery Book. |

### `player_question_progress`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `progress_id` | integer | no | auto number | ; PK | Unique identifier for each player question progress record. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the player whose progress is recorded. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the question associated with the progress record. |
| `status` | character varying(28) | no | `'NOT_STARTED'` |  | Current completion status of the player's question. |
| `attempts` | integer | no | `0` |  | Number of attempts the player has made for the question. |
| `completed_at` | timestamp with time zone | yes |  |  | Date and time when the player completed the question. |

### `players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | ; PK | Unique identifier for each player in a game session. |
| `session_id` | integer | no |  | ; FK REFERENCES game_sessions(session_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (players_session_id_user_id_unique) | Identifies the game session joined by the player. |
| `nickname` | character varying(50) | no |  |  | Display name used by the player during the game. |
| `player_token_hash` | character varying(255) | no |  |  | Hashed authentication token assigned to the player. |
| `token_expires_at` | timestamp with time zone | yes |  |  | Expiration date and time of the player's authentication token. |
| `shelf_position` | integer | no | `0` |  | Player's current position on the game shelf. |
| `joined_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the player joined the session. |
| `score` | integer | no | `0` |  | Player's current accumulated game score. |
| `finished_at` | timestamp with time zone | yes |  |  | Date and time when the player finished the game. |
| `user_id` | integer | yes |  | FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE SET NULL; UNIQUE (players_session_id_user_id_unique) | Links the player record to a registered user account, when available. |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `set_id` | integer | no | auto number | ; PK | Unique identifier for each question set. |
| `title` | character varying(150) | no |  |  | Title of the question set. |
| `description` | text | yes |  |  | Optional explanation or summary of the question set. |
| `subject` | character varying(100) | no |  |  | Subject or topic covered by the question set. |
| `grade_level` | character varying(50) | no |  |  | Intended grade level for the question set. |
| `host_user_id` | integer | no |  | FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;  | Identifies the host who owns or created the question set. |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | ; PK | Unique identifier for each question. |
| `set_id` | integer | no |  | ; FK REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the question set containing the question. |
| `text` | text | no |  |  | Main text or content of the question. |
| `type` | character varying(30) | no |  |  | Question format or type. |
| `choices` | jsonb | no |  |  | JSON array containing the available answer choices. |
| `correct_index` | integer | no |  |  | Zero-based index of the correct answer choice. |
| `time_limit_sec` | integer | no |  |  | Time allowed to answer the question, in seconds. |
| `difficulty` | character varying(20) | no | `'MEDIUM'` |  | Difficulty classification of the question. |
| `position` | integer | no | `1` |  | Order of the question within its question set. |

### `retry_pool`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `pool_id` | integer | no | auto number | ; PK | Unique identifier for each retry pool entry. |
| `player_id` | integer | no |  | ; FK REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the player associated with the retry entry. |
| `question_id` | integer | no |  | ; FK REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE | Identifies the question available for retry. |
| `added_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the question was added to the retry pool. |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | ; PK | Unique identifier for each registered user account. |
| `nickname` | character varying(50) | no |  | ; UNIQUE (users_nickname_key) | Unique nickname used to identify the account. |
| `password_hash` | character varying(60) | yes |  |  | Hashed password used for account authentication. |
| `role` | character varying(20) | no | `'PLAYER'` |  | User's assigned access role, such as PLAYER, HOST, or ADMIN. |
| `created_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the account was created. |
| `updated_at` | timestamp with time zone | no | `CURRENT_TIMESTAMP` |  | Date and time when the account was last updated. |
| `school_id` | character varying(100) | yes |  | UNIQUE (users_school_id_key) | Optional school identification number associated with the user. |
| `full_name` | character varying(150) | yes |  |  | Optional full name of the registered user. |
| `email` | character varying(255) | yes |  | UNIQUE (users_email_key) | Optional email address associated with the account. |
