// WORD RAIN — rain.js
// One job: the falling letters. Spawning, falling, catching, landing.
// A letter is a tile in one of the lanes; catching it takes the lowest
// matching tile out of the sky and into the word tray. A tile that reaches
// the water floods the field.

import { CONFIG, LETTER_WEIGHTS } from './config.js';
import { makeRng, weightedPick } from './random.js';

export function makeRain(seed, level) {
  const rng = makeRng(seed);
  const laneWidth = (CONFIG.FIELD_RIGHT - CONFIG.FIELD_LEFT) / CONFIG.LANES;
  const letters = []; // {letter, lane, y, speed, golden, id, wobble}
  let nextId = 1;
  let spawnIn = 400; // ms until the first letter
  let spawned = 0;

  function laneX(lane) {
    return CONFIG.FIELD_LEFT + lane * laneWidth + laneWidth / 2;
  }

  function fallSpeed() {
    const base = CONFIG.BASE_FALL_SPEED + (level - 1) * CONFIG.FALL_SPEED_PER_LEVEL;
    return base * (1 + (rng() - 0.5) * 2 * CONFIG.FALL_JITTER);
  }

  function spawnLetter() {
    const letter = weightedPick(rng, LETTER_WEIGHTS);
    const golden = rng() < CONFIG.GOLDEN_CHANCE;
    const lane = Math.floor(rng() * CONFIG.LANES);
    letters.push({
      letter,
      lane,
      y: CONFIG.FIELD_TOP - 30,
      speed: fallSpeed(),
      golden,
      id: nextId++,
      wobble: rng() * Math.PI * 2,
    });
    spawned++;
  }

  return {
    get letters() { return letters; },
    get spawned() { return spawned; },
    laneX,

    /** Advance the rain by dtMs. Returns the letters that hit the water. */
    update(dtMs, currentLevel) {
      level = currentLevel;
      spawnIn -= dtMs;
      const interval = Math.max(
        CONFIG.BASE_SPAWN_MS - (level - 1) * CONFIG.SPAWN_MS_PER_LEVEL,
        CONFIG.MIN_SPAWN_MS,
      );
      while (spawnIn <= 0) {
        if (letters.length < CONFIG.MAX_FALLING) spawnLetter();
        spawnIn += interval;
      }
      const landed = [];
      for (const l of letters) l.y += (l.speed * dtMs) / 1000;
      for (let i = letters.length - 1; i >= 0; i--) {
        if (letters[i].y >= CONFIG.FIELD_BOTTOM) {
          landed.push(letters[i]);
          letters.splice(i, 1);
        }
      }
      return landed;
    },

    /**
     * Catch the lowest falling tile showing `ch`. Returns the tile, or null
     * when no such tile is falling.
     */
    catchLetter(ch) {
      let best = null;
      for (const l of letters) {
        if (l.letter !== ch) continue;
        if (!best || l.y > best.y) best = l;
      }
      if (!best) return null;
      letters.splice(letters.indexOf(best), 1);
      return best;
    },

    /** The letters currently falling, as plain characters (for the hint). */
    fallingLetters() { return letters.map((l) => l.letter); },

    /** Remove tiles by id (used when a word is scored). */
    removeByIds(ids) {
      for (let i = letters.length - 1; i >= 0; i--) {
        if (ids.includes(letters[i].id)) letters.splice(i, 1);
      }
    },

    clear() { letters.length = 0; spawnIn = 400; },
  };
}
