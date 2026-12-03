// WORD RAIN — random.js
// One job: deterministic randomness. Every run of the game that names a
// seed draws the same letters in the same order, so the Daily Storm is the
// same rain for every player and screenshots are reproducible.

/** mulberry32: a small, fast, seedable PRNG. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one key from a {key: weight} table, using the given rng. */
export function weightedPick(rng, weights) {
  let total = 0;
  for (const k of Object.keys(weights)) total += weights[k];
  let roll = rng() * total;
  for (const k of Object.keys(weights)) {
    roll -= weights[k];
    if (roll <= 0) return k;
  }
  return 'E';
}

/** A daily seed from a calendar date: YYYYMMDD as an integer. */
export function dailySeed(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return Number(`${y}${m}${d}`);
}

/** Shuffle a copy of an array with the given rng (Fisher-Yates). */
export function shuffled(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
