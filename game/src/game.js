// WORD RAIN — game.js
// One job: the rules and the run. What a word is worth, when the level
// rises, when the flood ends a run, what the hint costs. Rendering and
// input live elsewhere; this file only decides.

import { CONFIG } from './config.js';
import { dailySeed, makeRng } from './random.js';
import { findHintWord, isValidWord, wordBaseScore } from './words.js';
import { makeRain } from './rain.js';

function loadBest(key) {
  try {
    return Number(window.localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage unavailable (private mode, sandbox): bests just don't persist.
  }
}

export function makeGame(audio) {
  const game = {
    state: 'menu', // menu | playing | paused | over
    mode: 'classic', // classic | daily
    seed: 0,
    dateLabel: '',
    level: 1,
    score: 0,
    combo: 0,
    comboExpiresAt: 0,
    now: 0,
    wordsFound: [],
    usedWords: new Set(),
    bestWord: null, // {word, score}
    bestCombo: 0,
    flood: 0,
    tray: [], // {letter, golden, id}
    rain: null,
    particles: [],
    floaters: [],
    message: null, // {text, kind, until}
    hint: null, // {word, until}
    hintCooldownUntil: 0,
    timeLeftMs: 0,
    overReason: '',
    newBest: false,
    bestClassic: loadBest('wordrain.best.classic'),
    bestDaily: loadBest('wordrain.best.daily'),
    trayShakeUntil: 0,
    lastTickSecond: -1,
    menuMode: 'classic', // which mode card the menu highlights

    // ---- starting and ending a run ----

    start(mode, seed) {
      this.mode = mode;
      this.seed = seed ?? (mode === 'daily'
        ? dailySeed()
        : Math.floor(makeRng((Date.now() % 2147483647) + 7)() * 2147483647));
      this.dateLabel = mode === 'daily'
        ? new Date().toISOString().slice(0, 10)
        : '';
      this.level = 1;
      this.score = 0;
      this.combo = 0;
      this.comboExpiresAt = 0;
      this.now = 0;
      this.wordsFound = [];
      this.usedWords = new Set();
      this.bestWord = null;
      this.bestCombo = 0;
      this.flood = 0;
      this.tray = [];
      this.particles = [];
      this.floaters = [];
      this.message = null;
      this.hint = null;
      this.hintCooldownUntil = 0;
      this.timeLeftMs = mode === 'daily' ? CONFIG.DAILY_SECONDS * 1000 : 0;
      this.overReason = '';
      this.newBest = false;
      this.trayShakeUntil = 0;
      this.lastTickSecond = -1;
      this.rain = makeRain(this.seed, 1);
      this.state = 'playing';
      this.setMessage(mode === 'daily'
        ? `DAILY STORM — ${this.dateLabel} — 120 seconds, same rain for everyone`
        : 'Catch falling letters — type to spell a word, ENTER to score it', 'info', 3200);
    },

    endRun(reason) {
      if (this.state !== 'playing') return;
      this.state = 'over';
      this.overReason = reason;
      this.tray = [];
      const bestKey = this.mode === 'daily' ? 'wordrain.best.daily' : 'wordrain.best.classic';
      const prevBest = this.mode === 'daily' ? this.bestDaily : this.bestClassic;
      if (this.score > prevBest) {
        this.newBest = true;
        saveBest(bestKey, this.score);
        if (this.mode === 'daily') this.bestDaily = this.score;
        else this.bestClassic = this.score;
      }
      audio.gameOver();
    },

    // ---- typing ----

    typeLetter(ch) {
      if (this.state !== 'playing') return false;
      if (this.tray.length >= CONFIG.MAX_WORD_LEN) return false;
      const tile = this.rain.catchLetter(ch);
      if (!tile) return false;
      this.tray.push({ letter: tile.letter, golden: tile.golden, id: tile.id });
      audio.catchLetter(this.tray.length);
      this.burst(this.rain.laneX(tile.lane), tile.y, tile.golden ? '#ffd54a' : '#7ee7ff', 6);
      return true;
    },

    backspace() {
      if (this.state !== 'playing') return;
      const last = this.tray.pop();
      if (last) audio.dropLetter();
    },

    clearTray() {
      if (this.state !== 'playing') return;
      if (this.tray.length > 0) audio.dropLetter();
      this.tray = [];
    },

    submitWord() {
      if (this.state !== 'playing') return;
      const word = this.tray.map((t) => t.letter).join('');
      if (word.length < CONFIG.MIN_WORD_LEN) {
        this.setMessage(`TOO SHORT — words need ${CONFIG.MIN_WORD_LEN} letters or more`, 'bad', 1400);
        this.shakeTray();
        audio.invalidWord();
        return;
      }
      if (!isValidWord(word)) {
        this.setMessage(`${word} — NOT A WORD`, 'bad', 1600);
        this.shakeTray();
        this.combo = 0;
        audio.invalidWord();
        return;
      }
      if (this.usedWords.has(word)) {
        this.setMessage(`${word} — ALREADY FOUND THIS RUN`, 'bad', 1600);
        this.shakeTray();
        audio.invalidWord();
        return;
      }
      const goldenCount = this.tray.filter((t) => t.golden).length;
      // Combo: a word within the window chains the multiplier.
      this.combo = this.now <= this.comboExpiresAt
        ? Math.min(this.combo + 1, CONFIG.COMBO_MAX)
        : 1;
      this.comboExpiresAt = this.now + CONFIG.COMBO_WINDOW_MS;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const points = wordBaseScore(word, goldenCount) * this.combo;
      this.score += points;
      this.usedWords.add(word);
      this.wordsFound.push({ word, points, combo: this.combo });
      if (!this.bestWord || points > this.bestWord.score) {
        this.bestWord = { word, score: points };
      }
      if (goldenCount > 0) {
        this.flood = Math.max(0, this.flood - CONFIG.GOLDEN_DRAIN * goldenCount);
        audio.golden();
      }
      this.burst(640, 690, '#7dff9e', 14 + word.length * 2);
      this.addFloater(640, 600, `+${points}`, '#7dff9e', 34);
      if (this.combo >= 2) {
        this.addFloater(640, 560, `COMBO x${this.combo}`, '#ffd54a', 24);
        audio.combo(this.combo);
      }
      audio.validWord(word.length);
      this.tray = [];
      this.setMessage(`${word} — +${points}${this.combo > 1 ? `  (x${this.combo} combo)` : ''}`, 'good', 1500);
      // Level up every WORDS_PER_LEVEL words: faster rain, flood drains.
      if (this.wordsFound.length % CONFIG.WORDS_PER_LEVEL === 0) {
        this.level++;
        this.flood = Math.max(0, this.flood - CONFIG.LEVEL_UP_DRAIN);
        this.addFloater(640, 300, `LEVEL ${this.level} — the rain falls faster`, '#7ee7ff', 30);
        audio.levelUp();
      }
    },

    useHint() {
      if (this.state !== 'playing') return;
      if (this.now < this.hintCooldownUntil) {
        this.setMessage('HINT RECHARGING…', 'bad', 1200);
        return;
      }
      const letters = this.rain.fallingLetters();
      const word = findHintWord(letters);
      if (!word) {
        this.setMessage('NO WORD TO FIND IN THE SKY RIGHT NOW', 'bad', 1600);
        this.hintCooldownUntil = this.now + 2000;
        return;
      }
      this.score = Math.max(0, this.score - CONFIG.HINT_COST);
      this.hint = { word, until: this.now + 6000 };
      this.hintCooldownUntil = this.now + CONFIG.HINT_COOLDOWN_MS;
      this.setMessage(`HINT: ${word}  (−${CONFIG.HINT_COST})`, 'info', 3000);
      audio.hint();
    },

    // ---- the clock ----

    update(dtMs) {
      if (this.state !== 'playing') return;
      this.now += dtMs;
      const landed = this.rain.update(dtMs, this.level);
      for (const tile of landed) {
        this.flood += tile.golden ? CONFIG.GOLDEN_FLOOD : 1;
        this.burst(this.rain.laneX(tile.lane), CONFIG.FIELD_BOTTOM, '#4db2ff', 10);
        audio.splash();
      }
      if (this.combo > 0 && this.now > this.comboExpiresAt) this.combo = 0;
      if (this.hint && this.now > this.hint.until) this.hint = null;
      if (this.mode === 'daily') {
        this.timeLeftMs -= dtMs;
        const seconds = Math.ceil(this.timeLeftMs / 1000);
        if (seconds <= 10 && seconds > 0 && seconds !== this.lastTickSecond) {
          this.lastTickSecond = seconds;
          audio.tick();
        }
        if (this.timeLeftMs <= 0) {
          this.timeLeftMs = 0;
          this.endRun('time');
          return;
        }
      }
      if (this.flood >= CONFIG.FLOOD_MAX) {
        this.flood = CONFIG.FLOOD_MAX;
        this.endRun('flood');
        return;
      }
      this.updateFx(dtMs);
    },

    updateFx(dtMs) {
      const dt = dtMs / 1000;
      for (const p of this.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dtMs;
      }
      this.particles = this.particles.filter((p) => p.life > 0);
      for (const f of this.floaters) {
        f.y -= 42 * dt;
        f.life -= dtMs;
      }
      this.floaters = this.floaters.filter((f) => f.life > 0);
    },

    // ---- small helpers ----

    setMessage(text, kind, ms) {
      this.message = { text, kind, until: this.now + ms };
    },

    shakeTray() { this.trayShakeUntil = this.now + 350; },

    burst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 160;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          life: 500 + Math.random() * 400,
          color,
          size: 2 + Math.random() * 4,
        });
      }
    },

    addFloater(x, y, text, color, size) {
      this.floaters.push({ x, y, text, color, size, life: 1400 });
    },

    comboFraction() {
      if (this.combo <= 0) return 0;
      return Math.max(0, (this.comboExpiresAt - this.now) / CONFIG.COMBO_WINDOW_MS);
    },

    floodFraction() { return this.flood / CONFIG.FLOOD_MAX; },

    timeLeftSeconds() { return Math.max(0, Math.ceil(this.timeLeftMs / 1000)); },
  };
  return game;
}
