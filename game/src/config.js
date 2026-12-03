// WORD RAIN — config.js
// One job: every tunable number of the game, in one place, so balance
// changes never touch logic or rendering.

export const CONFIG = {
  // Canvas logical size (screenshots are 1280x800).
  WIDTH: 1280,
  HEIGHT: 800,

  // Play field: letters fall here; the flood line is its bottom edge.
  FIELD_TOP: 72,
  FIELD_BOTTOM: 628,
  FIELD_LEFT: 84,
  FIELD_RIGHT: 1196,
  LANES: 8,

  // Tray: the word being built, under the field.
  TRAY_TOP: 648,

  // Rain: how letters arrive. Speed and interval tighten with level.
  BASE_FALL_SPEED: 46, // px per second at level 1
  FALL_SPEED_PER_LEVEL: 7,
  FALL_JITTER: 0.35, // per-letter speed multiplier spread
  BASE_SPAWN_MS: 1150,
  SPAWN_MS_PER_LEVEL: 70,
  MIN_SPAWN_MS: 520,
  MAX_FALLING: 26,

  // Flood: letters that touch the water raise it. Full flood ends the run.
  FLOOD_MAX: 12,
  GOLDEN_FLOOD: 2, // a golden letter landing floods double
  GOLDEN_DRAIN: 2, // using a golden letter in a word drains this much flood
  LEVEL_UP_DRAIN: 2, // flood drained when a level is reached

  // Words: what counts, what it pays.
  MIN_WORD_LEN: 3,
  MAX_WORD_LEN: 7,
  WORDS_PER_LEVEL: 6,
  COMBO_WINDOW_MS: 8000,
  COMBO_MAX: 5,
  HINT_COST: 25,
  HINT_COOLDOWN_MS: 5000,

  // Daily Storm: a seeded 120-second score attack, same rain for everyone.
  DAILY_SECONDS: 120,

  // Letter values (Scrabble-style): rare letters pay more.
  LETTER_VALUES: {
    A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
    L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
    W: 4, X: 8, Y: 4, Z: 10,
  },

  // Length bonus: longer words pay a bigger multiplier.
  LENGTH_BONUS: { 3: 1, 4: 1.5, 5: 2, 6: 2.5, 7: 3 },

  // Golden letters: rare, triple value, drain flood when used.
  GOLDEN_CHANCE: 0.06,
};

// English letter frequency for the rain (percent-ish weights, vowels heavy
// so words are almost always makable). Q, J, X, Z stay rare.
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2,
  K: 8, L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91,
  U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};
