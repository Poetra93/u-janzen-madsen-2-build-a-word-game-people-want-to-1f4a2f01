// WORD RAIN — audio.js
// One job: every sound the game makes, synthesized live with WebAudio.
// No audio files, no network: short oscillator envelopes only.

export function makeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    unlock() { ensure(); },
    // A letter is caught into the tray: short rising blip, pitch by tray size.
    catchLetter(n) { tone(520 + n * 40, 0.09, 'triangle', 0.10); },
    // A letter is dropped back with Backspace: soft low tick.
    dropLetter() { tone(220, 0.07, 'sine', 0.07, 0, 160); },
    // A valid word: a little arpeggio, more notes for longer words.
    validWord(len) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      const count = Math.min(2 + Math.floor(len / 2), 5);
      for (let i = 0; i < count; i++) tone(notes[i], 0.16, 'triangle', 0.11, i * 0.055);
    },
    // An invalid word: a dull buzz.
    invalidWord() { tone(140, 0.22, 'sawtooth', 0.08, 0, 90); },
    // A letter hit the water: a low splash (pitch drops).
    splash() { tone(320, 0.25, 'sine', 0.10, 0, 70); },
    // A golden letter is used: a bright sparkle.
    golden() {
      tone(1568, 0.12, 'sine', 0.09);
      tone(2093, 0.18, 'sine', 0.08, 0.06);
    },
    // Level up: rising fanfare.
    levelUp() {
      [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.18, 'triangle', 0.11, i * 0.07));
    },
    // Combo reached x3 or higher: a quick chime.
    combo(combo) {
      if (combo >= 3) tone(880 + combo * 60, 0.12, 'sine', 0.09);
    },
    // The hint is used: a soft shimmer.
    hint() { tone(1200, 0.15, 'sine', 0.07, 0, 900); },
    // Daily Storm last ten seconds: a tick each second.
    tick() { tone(1000, 0.05, 'square', 0.05); },
    // Game over: a slow descending line.
    gameOver() {
      [392, 329.63, 261.63, 196].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, i * 0.16));
    },
  };
}
