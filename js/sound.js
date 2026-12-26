// Petits sons faits maison (Web Audio), sans aucun fichier : pas de droits d'auteur.
import { S } from "./store.js";

let ctx = null;
function ac() {
  if (!S.sound) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function unlock() { ac(); }

function tone(freq, start, dur, { type = "sine", vol = .2, slide = 0, attack = .005 } = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + start;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
}
function noise(start, dur, { vol = .3, freq = 1200, q = .8, type = "bandpass" } = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + start;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}

export const sfx = {
  tap() { tone(660, 0, .06, { type: "triangle", vol: .06 }); },
  // Cliquetis de projecteur
  projector(n = 12) { for (let i = 0; i < n; i++) noise(i * .07, .03, { vol: .18, freq: 2400 + Math.random() * 600, q: 3 }); },
  beep() { tone(1000, 0, .25, { type: "sine", vol: .15 }); },
  // Ding de caisse enregistreuse
  ding() { tone(1568, 0, .5, { vol: .12 }); tone(2093, .08, .7, { vol: .1 }); noise(0, .05, { vol: .1, freq: 5000 }); },
  good() { tone(784, 0, .14, { type: "triangle", vol: .14 }); tone(1047, .1, .25, { type: "triangle", vol: .14 }); },
  // Coup de revolver
  bang() { noise(0, .35, { vol: .7, freq: 900, q: .4, type: "lowpass" }); noise(0, .08, { vol: .5, freq: 3000, q: .5 }); tone(90, 0, .25, { vol: .3, slide: -50 }); },
  // Trombone triste
  fail() { tone(392, 0, .3, { type: "sawtooth", vol: .06, slide: -20 }); tone(370, .3, .3, { type: "sawtooth", vol: .06, slide: -20 }); tone(349, .6, .7, { type: "sawtooth", vol: .06, slide: -60 }); },
  // Piano de saloon
  fanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => { tone(f, i * .11, .35, { type: "triangle", vol: .13 }); tone(f / 2, i * .11, .3, { type: "square", vol: .025 }); });
  },
  whoosh() { noise(0, .35, { vol: .15, freq: 800, q: .5 }); },
  tick() { noise(0, .02, { vol: .12, freq: 3500, q: 4 }); },
  // Harmonica mystérieux (Frébugue)
  mystery() { [440, 466, 440, 392].forEach((f, i) => tone(f, i * .35, .5, { type: "sawtooth", vol: .04, attack: .08 })); },
};
