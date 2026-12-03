// WORD RAIN — shots.js
// One job: the staged states for the screenshots. ?shot=menu|play|daily|end
// (with &seed=N) renders a real game state through the game's own code, so
// every screenshot is a true render of the app — never edited or composited.
// Shot states freeze the clock, so the same seed always draws the same frame.

import { CONFIG } from './config.js';
import { makeRng, weightedPick } from './random.js';
import { LETTER_WEIGHTS } from './config.js';

function placeLetters(game, rng, specs) {
  // specs: [letter, lane, y, golden?]. Positions are fixed, so the frame is
  // identical every time a shot is taken.
  game.rain.clear();
  for (const [letter, lane, y, golden] of specs) {
    game.rain.letters.push({
      letter, lane, y,
      speed: 50, golden: !!golden,
      id: 1000 + game.rain.letters.length,
      wobble: 0,
    });
  }
  void rng;
}

export function stageShot(game, kind, seed) {
  const rng = makeRng(seed);
  game.todayLabel = '2026-12-03';
  if (kind === 'menu') {
    game.state = 'menu';
    game.menuMode = 'classic';
    game.bestClassic = 4860;
    game.bestDaily = 2340;
    return;
  }
  if (kind === 'play') {
    game.start('classic', seed);
    game.score = 1250;
    game.level = 3;
    game.combo = 3;
    game.now = 4000;
    game.comboExpiresAt = game.now + 5200;
    game.flood = 4;
    game.wordsFound = [
      { word: 'RAIN', points: 120, combo: 1 },
      { word: 'CLOUD', points: 210, combo: 2 },
      { word: 'STORM', points: 260, combo: 2 },
      { word: 'WATER', points: 180, combo: 3 },
      { word: 'LIGHT', points: 240, combo: 3 },
      { word: 'BIRD', points: 140, combo: 1 },
    ];
    game.usedWords = new Set(game.wordsFound.map((w) => w.word));
    game.bestWord = { word: 'STORM', score: 260 };
    game.bestCombo = 3;
    game.bestClassic = 4860;
    game.tray = [
      { letter: 'C', golden: false, id: 1 },
      { letter: 'L', golden: false, id: 2 },
      { letter: 'O', golden: false, id: 3 },
      { letter: 'U', golden: true, id: 4 },
      { letter: 'D', golden: false, id: 5 },
    ];
    placeLetters(game, rng, [
      ['R', 0, 150, false], ['A', 1, 240, false], ['I', 2, 120, false],
      ['N', 3, 300, false], ['S', 4, 180, false], ['T', 5, 260, false],
      ['E', 6, 140, true], ['W', 7, 210, false], ['O', 1, 420, false],
      ['L', 4, 380, false], ['B', 6, 460, false], ['M', 0, 480, false],
      ['G', 7, 380, false], ['D', 2, 520, false], ['P', 5, 520, false],
    ]);
    game.addFloater(640, 600, '+180', '#7dff9e', 34);
    game.setMessage('CLOUD — +180  (x3 combo)', 'good', 100000);
    game.now = 4000;
    game.message.until = game.now + 100000;
    return;
  }
  if (kind === 'daily') {
    game.start('daily', seed);
    game.dateLabel = '2026-12-03';
    game.todayLabel = '2026-12-03';
    game.score = 2340;
    game.level = 4;
    game.combo = 4;
    game.now = 5000;
    game.comboExpiresAt = game.now + 6100;
    game.flood = 7;
    game.timeLeftMs = 62000;
    game.wordsFound = [
      { word: 'GOLD', points: 220, combo: 1 },
      { word: 'LIGHT', points: 310, combo: 2 },
      { word: 'STORM', points: 290, combo: 3 },
      { word: 'BRAIN', points: 260, combo: 3 },
      { word: 'WATER', points: 300, combo: 4 },
      { word: 'CLOUD', points: 280, combo: 4 },
      { word: 'GREEN', points: 240, combo: 2 },
      { word: 'QUICK', points: 340, combo: 4 },
    ];
    game.usedWords = new Set(game.wordsFound.map((w) => w.word));
    game.bestWord = { word: 'QUICK', score: 340 };
    game.bestCombo = 4;
    game.bestDaily = 2340;
    game.tray = [
      { letter: 'S', golden: false, id: 1 },
      { letter: 'T', golden: false, id: 2 },
      { letter: 'A', golden: false, id: 3 },
      { letter: 'R', golden: true, id: 4 },
    ];
    game.hint = { word: 'STORM', until: game.now + 6000 };
    placeLetters(game, rng, [
      ['S', 0, 160, false], ['T', 1, 230, false], ['O', 2, 130, false],
      ['R', 3, 290, false], ['M', 4, 190, false], ['G', 5, 250, false],
      ['Q', 6, 150, true], ['U', 7, 220, false], ['I', 1, 430, false],
      ['C', 4, 400, false], ['K', 6, 470, false], ['E', 0, 500, false],
      ['B', 7, 390, false], ['N', 2, 530, false], ['L', 5, 530, false],
    ]);
    game.setMessage('HINT: STORM  (−25)', 'info', 100000);
    game.message.until = game.now + 100000;
    return;
  }
  if (kind === 'end') {
    game.start('classic', seed);
    game.score = 4860;
    game.level = 6;
    game.flood = CONFIG.FLOOD_MAX;
    game.wordsFound = [
      { word: 'RAIN', points: 120, combo: 1 },
      { word: 'CLOUD', points: 210, combo: 2 },
      { word: 'STORM', points: 260, combo: 2 },
      { word: 'WATER', points: 180, combo: 3 },
      { word: 'LIGHT', points: 240, combo: 3 },
      { word: 'BIRD', points: 140, combo: 1 },
      { word: 'GOLD', points: 220, combo: 2 },
      { word: 'GREEN', points: 260, combo: 3 },
      { word: 'QUICK', points: 340, combo: 4 },
      { word: 'BRAIN', points: 290, combo: 4 },
      { word: 'SHINE', points: 310, combo: 3 },
      { word: 'WORLD', points: 280, combo: 2 },
    ];
    game.usedWords = new Set(game.wordsFound.map((w) => w.word));
    game.bestWord = { word: 'QUICK', score: 340 };
    game.bestCombo = 4;
    game.bestClassic = 4860;
    game.newBest = true;
    game.endRun('flood');
    // The start-of-run tip would otherwise sit frozen behind the title.
    game.message = null;
    return;
  }
  // Unknown shot: the menu.
  game.state = 'menu';
  game.menuMode = 'classic';
}

export { weightedPick, LETTER_WEIGHTS };
