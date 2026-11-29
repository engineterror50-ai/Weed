// Suoni sintetizzati (niente file) e una base lo-fi leggera.
'use strict';
let AC = null, master, sfxG, musG;
function audioInit() {
  if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = 0.8; master.connect(AC.destination);
  sfxG = AC.createGain(); sfxG.gain.value = 0.55; sfxG.connect(master); musG = AC.createGain(); musG.gain.value = S.music ? 0.22 : 0; musG.connect(master);
}
function tone(f, d, type = 'square', v = 0.2, slide = 0, when = 0, dest) {
  if (!AC) return; const t = AC.currentTime + when, o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(gn); gn.connect(dest || sfxG); o.start(t); o.stop(t + d + 0.05);
}
let noiseB = null;
function noise(d, v, f, when = 0, type = 'bandpass', dest) {
  if (!AC) return; if (!noiseB) { noiseB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = noiseB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + when, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = noiseB; fl.type = type; fl.frequency.value = f;
  gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(gn); gn.connect(dest || sfxG); s.start(t); s.stop(t + d + 0.05);
}
const SFX = {
  coin: () => { tone(988, 0.07, 'square', 0.1); tone(1319, 0.16, 'square', 0.1, 0, 0.07); },
  water: () => { noise(0.3, 0.25, 900); tone(520, 0.12, 'sine', 0.08, 1.8); },
  harvest: () => { tone(392, 0.1, 'triangle', 0.22, 2); tone(784, 0.18, 'triangle', 0.16, 1.5, 0.08); },
  plant: () => tone(300, 0.1, 'sine', 0.18, 1.6),
  squash: () => { noise(0.12, 0.5, 300, 0, 'lowpass'); tone(140, 0.1, 'square', 0.12, 0.5); },
  err: () => tone(170, 0.18, 'sawtooth', 0.1, 0.8),
  up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, 0, i * 0.07)),
  level: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'square', 0.09, 0, i * 0.08)),
  angry: () => tone(220, 0.3, 'sawtooth', 0.07, 0.6),
  tap: () => tone(660, 0.05, 'sine', 0.08),
  perfect: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, 'square', 0.08, 0, i * 0.05)),
  purr: () => { for (let i = 0; i < 6; i++) noise(0.16, 0.2, 120, i * 0.2, 'lowpass'); },
  bong: () => { for (let i = 0; i < 12; i++) tone(rnd(160, 330), 0.07, 'sine', 0.07, 1.7, 0.1 + i * 0.11); }
};
// base lo-fi: accordi morbidi, cassa e charleston, cambia accordo ogni battuta
let nextBeat = 0, beat = 0;
const CHORDS_D = [[[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2], [164.8, 207.7, 246.9, 329.6]], [[196, 246.9, 293.7], [261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6]], [[146.8, 174.6, 220, 261.6], [196, 246.9, 293.7, 349.2], [130.8, 164.8, 196, 246.9], [220, 277.2, 329.6, 392]], [[138.6, 164.8, 207.7, 246.9], [123.5, 155.6, 185, 233.1], [110, 138.6, 164.8, 207.7], [146.8, 185, 220, 277.2]]];
let CHORDS = CHORDS_D[0];
function music() {
  if (!AC || !S.music) return; const t = AC.currentTime; if (nextBeat < t) nextBeat = t + 0.05;
  while (nextBeat < t + 0.3) {
    const w = nextBeat - t, b = beat % 16;
    if (b % 4 === 0) { const ch = CHORDS[Math.floor(beat / 16) % 4]; if (b === 0) ch.forEach(f => tone(f, 2.6, 'triangle', 0.035, 0, w, musG)); tone(55, 0.25, 'sine', 0.5, 0.5, w, musG); }
    CHORDS = CHORDS_D[S.disco || 0];
    if (b % 4 === 2 || (combo.n >= 3 && b % 2 === 1)) noise(0.05, combo.n >= 3 ? 0.18 : 0.12, 7000, w, 'highpass', musG);
    if (b === 8 || b === 12) noise(0.12, 0.25, 1800, w, 'bandpass', musG);
    if (b % 2 === 0 && Math.random() < 0.18) { const ch = CHORDS[Math.floor(beat / 16) % 4]; tone(pick(ch) * 2, 0.4, 'sine', 0.04, 0, w, musG); }
    nextBeat += 0.3; beat++;
  }
}
