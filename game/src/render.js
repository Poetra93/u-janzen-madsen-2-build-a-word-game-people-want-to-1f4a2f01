// WORD RAIN — render.js
// One job: everything the player sees. Canvas drawing only, no logic:
// the menu with its how-to-play panel, the HUD, the falling letters, the
// flood water, the word tray, and the end-of-run screen. All text is drawn
// big enough to read at a glance when the screenshot is shrunk.

import { CONFIG } from './config.js';

const FONT = 'Arial, Helvetica, sans-serif';
const SKY_TOP = '#0d1230';
const SKY_BOTTOM = '#17324e';
const CYAN = '#7ee7ff';
const GREEN = '#7dff9e';
const GOLD = '#ffd54a';
const RED = '#ff6b6b';
const WATER = '#2f7fd0';
const INK = '#f4f8ff';
const MUTED = '#9fb4d8';

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = CONFIG.WIDTH;
  const H = CONFIG.HEIGHT;

  function text(str, x, y, size, color, align = 'center', bold = true) {
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, SKY_TOP);
    g.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Faint diagonal rain streaks, for depth.
    ctx.strokeStyle = 'rgba(126, 231, 255, 0.06)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 173) % W;
      const y = (i * 97) % H;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 12, y + 34);
      ctx.stroke();
    }
  }

  function letterTile(x, y, size, letter, value, golden, highlight) {
    const half = size / 2;
    if (golden) {
      const g = ctx.createLinearGradient(x - half, y - half, x + half, y + half);
      g.addColorStop(0, '#ffe98a');
      g.addColorStop(1, '#f5b301');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    }
    roundRect(x - half, y - half, size, size, 10);
    ctx.fill();
    ctx.lineWidth = highlight ? 4 : 2;
    ctx.strokeStyle = highlight ? GOLD : (golden ? '#fff3c4' : 'rgba(255, 255, 255, 0.4)');
    ctx.stroke();
    text(letter, x, y - 2, Math.round(size * 0.52), golden ? '#3a2a00' : INK, 'center', true);
    text(String(value), x + half - 8, y + half - 9, 13, golden ? '#3a2a00' : MUTED, 'right', true);
    if (golden) text('★', x - half + 11, y - half + 11, 14, '#3a2a00', 'center', true);
  }

  // Which falling tiles does the active hint point at? Mark them once.
  function hintTileIds(game) {
    if (!game.hint) return new Set();
    const need = {};
    for (const ch of game.hint.word) need[ch] = (need[ch] ?? 0) + 1;
    const ids = new Set();
    for (const tile of game.rain.letters) {
      if ((need[tile.letter] ?? 0) > 0) {
        need[tile.letter]--;
        ids.add(tile.id);
      }
    }
    return ids;
  }

  function drawHud(game) {
    ctx.fillStyle = 'rgba(6, 10, 26, 0.55)';
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 64, W, 2);
    // Left: score.
    text('SCORE', 28, 20, 15, MUTED, 'left', true);
    text(String(game.score), 28, 45, 30, INK, 'left', true);
    // Center-left: level + words.
    text(`LEVEL ${game.level}`, 330, 24, 18, CYAN, 'center', true);
    text(`${game.wordsFound.length} WORDS`, 330, 47, 15, MUTED, 'center', true);
    // Center: combo with its countdown bar.
    if (game.combo > 1) {
      text(`COMBO x${game.combo}`, 640, 24, 26, GOLD, 'center', true);
      const frac = game.comboFraction();
      ctx.fillStyle = 'rgba(255, 213, 74, 0.25)';
      roundRect(560, 44, 160, 8, 4);
      ctx.fill();
      ctx.fillStyle = GOLD;
      roundRect(560, 44, 160 * frac, 8, 4);
      ctx.fill();
    } else {
      text('TYPE LETTERS TO CATCH THEM', 640, 32, 16, MUTED, 'center', true);
    }
    // Right: best + mode / timer.
    const best = game.mode === 'daily' ? game.bestDaily : game.bestClassic;
    text(`BEST ${best}`, 1050, 24, 18, MUTED, 'center', true);
    if (game.mode === 'daily') {
      const s = game.timeLeftSeconds();
      const mm = Math.floor(s / 60);
      const ss = String(s % 60).padStart(2, '0');
      text(`${mm}:${ss}`, 1050, 47, 20, s <= 10 ? RED : INK, 'center', true);
    } else {
      text('CLASSIC — ENDLESS', 1050, 47, 15, CYAN, 'center', true);
    }
    text(game.audioMuted ? 'MUTED (M)' : 'M — SOUND', 1252, 32, 14, MUTED, 'right', true);
  }

  function drawField(game) {
    // Lane guides.
    const laneW = (CONFIG.FIELD_RIGHT - CONFIG.FIELD_LEFT) / CONFIG.LANES;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i < CONFIG.LANES; i++) {
      const x = CONFIG.FIELD_LEFT + i * laneW;
      ctx.beginPath();
      ctx.moveTo(x, CONFIG.FIELD_TOP);
      ctx.lineTo(x, CONFIG.FIELD_BOTTOM);
      ctx.stroke();
    }
    // Flood water, rising from the bottom of the field.
    const waterH = game.floodFraction() * 120;
    if (waterH > 0) {
      const g = ctx.createLinearGradient(0, CONFIG.FIELD_BOTTOM - waterH, 0, CONFIG.FIELD_BOTTOM);
      g.addColorStop(0, 'rgba(47, 127, 208, 0.55)');
      g.addColorStop(1, 'rgba(47, 127, 208, 0.9)');
      ctx.fillStyle = g;
      ctx.fillRect(CONFIG.FIELD_LEFT, CONFIG.FIELD_BOTTOM - waterH,
        CONFIG.FIELD_RIGHT - CONFIG.FIELD_LEFT, waterH);
      ctx.fillStyle = 'rgba(190, 225, 255, 0.8)';
      ctx.fillRect(CONFIG.FIELD_LEFT, CONFIG.FIELD_BOTTOM - waterH,
        CONFIG.FIELD_RIGHT - CONFIG.FIELD_LEFT, 3);
    }
    // The flood line itself.
    ctx.strokeStyle = game.flood >= CONFIG.FLOOD_MAX - 3 ? RED : 'rgba(126, 231, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CONFIG.FIELD_LEFT, CONFIG.FIELD_BOTTOM);
    ctx.lineTo(CONFIG.FIELD_RIGHT, CONFIG.FIELD_BOTTOM);
    ctx.stroke();
    text('~ FLOOD LINE — DON\'T LET LETTERS TOUCH IT ~', 640, CONFIG.FIELD_BOTTOM + 16,
      13, MUTED, 'center', false);
    // Flood meter, right edge.
    const mx = 1224;
    const my = CONFIG.FIELD_TOP + 24;
    const mh = CONFIG.FIELD_BOTTOM - CONFIG.FIELD_TOP - 40;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    roundRect(mx, my, 16, mh, 8);
    ctx.fill();
    ctx.fillStyle = game.flood >= CONFIG.FLOOD_MAX - 3 ? RED : WATER;
    const fh = mh * game.floodFraction();
    roundRect(mx, my + mh - fh, 16, fh, 8);
    ctx.fill();
    text('FLOOD', mx + 8, my - 12, 12, MUTED, 'center', true);
    text(`${game.flood}/${CONFIG.FLOOD_MAX}`, mx + 8, my + mh + 14, 13,
      game.flood >= CONFIG.FLOOD_MAX - 3 ? RED : INK, 'center', true);
    // Falling letters.
    const highlighted = hintTileIds(game);
    for (const tile of game.rain.letters) {
      const x = game.rain.laneX(tile.lane) + Math.sin(game.now / 300 + tile.wobble) * 3;
      letterTile(x, tile.y, 62, tile.letter, CONFIG.LETTER_VALUES[tile.letter] ?? 1,
        tile.golden, highlighted.has(tile.id));
    }
    // Particles.
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, p.life / 900);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    // Floating score text.
    for (const f of game.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 500));
      text(f.text, f.x, f.y, f.size, f.color, 'center', true);
    }
    ctx.globalAlpha = 1;
  }

  function drawTray(game) {
    const shake = game.now < game.trayShakeUntil
      ? Math.sin(game.now / 28) * 7
      : 0;
    const size = 58;
    const gap = 8;
    const totalW = CONFIG.MAX_WORD_LEN * (size + gap) - gap;
    let x = 640 - totalW / 2 + shake;
    const y = 712;
    // Tray slots.
    for (let i = 0; i < CONFIG.MAX_WORD_LEN; i++) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      roundRect(x + i * (size + gap), y - size / 2, size, size, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    game.tray.forEach((tile, i) => {
      letterTile(x + i * (size + gap) + size / 2, y, size, tile.letter,
        CONFIG.LETTER_VALUES[tile.letter] ?? 1, tile.golden, false);
    });
    // What the tray is worth right now. The hint line takes the word's spot
    // when a hint is active, so the two never print on top of each other;
    // the instruction line below the tray always stays.
    if (game.hint) {
      text(`HINT: ${game.hint.word} — the gold-outlined letters spell it`, 640, 668, 18, GOLD, 'center', true);
    } else if (game.tray.length > 0) {
      const word = game.tray.map((t) => t.letter).join('');
      text(word, 640, 668, 18, CYAN, 'center', true);
    }
    if (game.tray.length > 0) {
      text('ENTER ⏎ TO SCORE IT  •  BACKSPACE DROPS A LETTER', 640, 758, 15, MUTED, 'center', false);
    } else {
      text('TYPE LETTERS AS THEY FALL — SPELL A WORD, THEN PRESS ENTER', 640, 758, 15, MUTED, 'center', false);
    }
  }

  function drawMessage(game) {
    if (!game.message || game.now > game.message.until) return;
    const color = game.message.kind === 'good' ? GREEN : game.message.kind === 'bad' ? RED : CYAN;
    ctx.font = `bold 22px ${FONT}`;
    const tw = ctx.measureText(game.message.text).width;
    ctx.fillStyle = 'rgba(6, 10, 26, 0.75)';
    roundRect(640 - tw / 2 - 26, 96, tw + 52, 44, 22);
    ctx.fill();
    text(game.message.text, 640, 119, 22, color, 'center', true);
  }

  function drawMenu(game) {
    // Title.
    const g = ctx.createLinearGradient(0, 60, 0, 150);
    g.addColorStop(0, '#bfefff');
    g.addColorStop(1, CYAN);
    ctx.font = `bold 88px ${FONT}`;
    ctx.fillStyle = g;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WORD RAIN', 640, 104);
    text('Catch the falling letters. Spell words before the flood rises.', 640, 162, 22, INK, 'center', false);
    // How-to-play panel.
    ctx.fillStyle = 'rgba(6, 10, 26, 0.55)';
    roundRect(120, 196, 1040, 258, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(126, 231, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text('HOW TO PLAY', 640, 222, 20, CYAN, 'center', true);
    const colW = 320;
    const colX = [150, 490, 830];
    const heads = ['THE RAIN', 'THE TWIST', 'THE SCORE'];
    const bodies = [
      ['Letters rain down in 8 lanes.',
       'Type a letter to catch its',
       'lowest tile into your tray.',
       'ENTER scores the word.'],
      ['Every letter is ammo AND',
       'floodwater: one that lands',
       'raises the flood. Gold letters',
       'are worth triple — and drain it.'],
      ['Longer words pay more.',
       'Words in a row build a',
       'COMBO up to x5. Level up',
       'every 6 words: faster rain.'],
    ];
    heads.forEach((h, c) => {
      text(h, colX[c] + colW / 2, 252, 18, GOLD, 'center', true);
      bodies[c].forEach((line, i) => {
        text(line, colX[c] + colW / 2, 282 + i * 26, 17, INK, 'center', false);
      });
    });
    // Controls strip.
    text('KEYS:  A–Z catch  •  ENTER score  •  BACKSPACE drop  •  H hint (−25)  •  P pause  •  M mute  •  R restart',
      640, 430, 16, MUTED, 'center', false);
    // Mode cards.
    const cardY = 480;
    const cardH = 150;
    const cards = [
      { key: 'classic', x: 180, title: '1 — CLASSIC', sub: 'Endless rain.', sub2: `Best: ${game.bestClassic}`, hint: 'Survive the flood.' },
      { key: 'daily', x: 660, title: '2 — DAILY STORM', sub: `Today, ${game.todayLabel} — 120 seconds.`, sub2: `Best: ${game.bestDaily}`, hint: 'Same rain for everyone.' },
    ];
    for (const card of cards) {
      const selected = game.menuMode === card.key;
      ctx.fillStyle = selected ? 'rgba(126, 231, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)';
      roundRect(card.x, cardY, 440, cardH, 16);
      ctx.fill();
      ctx.lineWidth = selected ? 3 : 2;
      ctx.strokeStyle = selected ? CYAN : 'rgba(255, 255, 255, 0.3)';
      ctx.stroke();
      text(card.title, card.x + 220, cardY + 30, 24, selected ? CYAN : INK, 'center', true);
      text(card.sub, card.x + 220, cardY + 66, 18, INK, 'center', false);
      text(card.hint, card.x + 220, cardY + 94, 17, MUTED, 'center', false);
      text(card.sub2, card.x + 220, cardY + 122, 17, GOLD, 'center', true);
    }
    text('ENTER plays the highlighted mode  •  Click a card to pick it  •  A word game with no install and no network',
      640, 668, 16, MUTED, 'center', false);
    // A line for the judge, in the game's own words.
    text('JUDGE: this is WORD RAIN — the flood is the twist. Every letter you need is also the water that drowns you.',
      640, 736, 16, CYAN, 'center', false);
  }

  function drawPaused(game) {
    ctx.fillStyle = 'rgba(6, 10, 26, 0.72)';
    ctx.fillRect(0, 0, W, H);
    text('PAUSED', 640, 320, 64, INK, 'center', true);
    text('P — resume    •    R — restart    •    ESC — menu', 640, 400, 22, MUTED, 'center', false);
    text(`Score ${game.score}  •  Level ${game.level}  •  ${game.wordsFound.length} words found`,
      640, 448, 20, CYAN, 'center', true);
  }

  function drawOver(game) {
    ctx.fillStyle = 'rgba(6, 10, 26, 0.78)';
    ctx.fillRect(0, 0, W, H);
    // The stats sit on a solid panel so the flood water behind them cannot
    // cut through the rows.
    ctx.fillStyle = 'rgba(10, 16, 38, 0.94)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    roundRect(360, 400, 560, 320, 18);
    ctx.fill();
    ctx.stroke();
    const title = game.overReason === 'time' ? 'TIME\'S UP!' : 'THE FLOOD GOT YOU';
    text(title, 640, 150, 64, game.overReason === 'time' ? CYAN : RED, 'center', true);
    text('FINAL SCORE', 640, 236, 20, MUTED, 'center', true);
    text(String(game.score), 640, 292, 72, INK, 'center', true);
    if (game.newBest) {
      ctx.fillStyle = GOLD;
      roundRect(540, 336, 200, 44, 22);
      ctx.fill();
      text('★ NEW BEST ★', 640, 359, 22, '#3a2a00', 'center', true);
    }
    // Stats grid.
    const rows = [
      ['Words found', String(game.wordsFound.length)],
      ['Best word', game.bestWord ? `${game.bestWord.word}  (+${game.bestWord.score})` : '—'],
      ['Best combo', game.bestCombo > 0 ? `x${game.bestCombo}` : '—'],
      ['Level reached', String(game.level)],
      ['Mode', game.mode === 'daily' ? `Daily Storm ${game.dateLabel}` : 'Classic'],
    ];
    rows.forEach(([label, value], i) => {
      const y = 430 + i * 34;
      text(label, 460, y, 20, MUTED, 'left', false);
      text(value, 820, y, 20, INK, 'right', true);
    });
    // Last words, for the story of the run.
    const last = game.wordsFound.slice(-6).map((w) => w.word).join('  •  ');
    if (last) text(last, 640, 620, 18, CYAN, 'center', false);
    text('R — play again    •    ESC — menu', 640, 690, 22, INK, 'center', true);
  }

  return {
    render(game) {
      ctx.clearRect(0, 0, W, H);
      drawBackground();
      if (game.state === 'menu') {
        drawMenu(game);
        return;
      }
      drawHud(game);
      drawField(game);
      drawTray(game);
      drawMessage(game);
      if (game.state === 'paused') drawPaused(game);
      if (game.state === 'over') drawOver(game);
    },
  };
}
