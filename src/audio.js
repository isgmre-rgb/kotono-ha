let ac, master, bg, fx, cur, next = 0, step = 0, timer;
const F = n => { const m = n.match(/([A-G])(#|b)?(\d)/), s = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * 2 ** ((s + (m[3] - 4) * 12 - 9) / 12); };
const seq = s => { const out = []; let t = 0; for (const k of s.trim().split(/\s+/)) { const [n, l] = k.split(':'); if (n !== '-') out.push([t, n, +l]); t += +l; } return [out, t]; };
// lengths in eighth notes; original tunes
const TR = {
  field: { bpm: 104, ch: ['G3 B3 D4', 'E3 G3 B3', 'C3 E3 G3', 'D3 F#3 A3', 'G3 B3 D4', 'C3 E3 G3', 'A3 C4 E4', 'D3 F#3 A3'], per: 1,
    mel: 'D5:2 B4:1 D5:1 G5:3 F#5:1 E5:2 B4:2 G4:3 A4:1 C5:2 E5:1 D5:1 C5:2 B4:2 A4:5 -:1 B4:1 C5:1 D5:2 G5:1 A5:1 B5:3 A5:1 G5:2 E5:2 C5:3 D5:1 E5:1 D5:1 C5:1 B4:1 A4:2 B4:1 C5:1 D5:6 -:2' },
  night: { bpm: 74, ch: ['C3 E3 B3', 'A3 C4 G4', 'F3 A3 E4', 'G3 B3 D4', 'E3 G3 D4', 'A3 C4 E4', 'D3 F3 C4', 'G3 B3 F4'], per: 0,
    mel: 'E5:4 G5:2 B4:2 C5:6 -:2 A4:3 B4:1 C5:4 D5:6 -:2 G5:4 F5:1 E5:1 D5:2 C5:5 -:1 E5:2 F5:3 E5:1 D5:2 C5:2 B4:6 -:2' },
  city: { bpm: 122, ch: ['C3 E3 G3', 'A3 C4 E4', 'F3 A3 C4', 'G3 B3 D4', 'E3 G3 B3', 'A3 C4 E4', 'D3 F3 A3', 'G3 B3 D4'], per: 1,
    mel: 'G5:1 E5:1 C5:2 D5:1 E5:1 G5:2 A5:2 G5:1 E5:1 C5:4 F5:1 E5:1 F5:1 A5:1 C6:2 A5:2 G5:3 F5:1 D5:4 B4:1 E5:1 G5:2 F#5:1 G5:1 B5:2 C6:2 B5:1 A5:1 E5:4 F5:2 D5:1 F5:1 A5:2 F5:2 G5:1 F5:1 D5:1 B4:1 G4:2 -:2' },
  open: { bpm: 112, ch: ['D3 F#3 A3', 'G3 B3 D4', 'A3 C#4 E4', 'D3 F#3 A3', 'B3 D4 F#4', 'G3 B3 D4', 'E3 G3 B3', 'A3 C#4 E4'], per: 1,
    mel: 'A4:2 D5:3 E5:1 F#5:2 G5:3 F#5:1 D5:4 E5:2 A5:3 G5:1 E5:2 F#5:6 -:2 B5:3 A5:1 F#5:2 D5:2 G5:3 F#5:1 E5:2 D5:2 B4:2 E5:2 G5:3 F#5:1 E5:3 C#5:1 A4:4' },
  isle: { bpm: 96, ch: ['F3 A3 C4', 'D3 F3 A3', 'Bb3 D4 F4', 'C3 E3 G3', 'F3 A3 C4', 'A3 C4 E4', 'Bb3 D4 F4', 'C3 E3 G3'], per: 1,
    mel: 'C5:1 F5:2 A5:1 G5:2 F5:2 D5:3 F5:1 C5:4 D5:1 F5:2 D5:1 Bb4:2 D5:2 C5:3 G4:1 C5:4 C5:1 F5:2 A5:1 C6:2 A5:2 G5:3 E5:1 C5:4 D5:1 F5:1 G5:1 A5:1 G5:2 F5:2 E5:1 D5:1 C5:6' },
  tsumu: { bpm: 100, ch: ['G3 B3 D4', 'D3 F#3 A3', 'E3 G3 B3', 'C3 E3 G3', 'G3 B3 D4', 'B3 D4 F#4', 'C3 E3 A3', 'D3 F#3 C4'], per: 1,
    mel: 'B4:1 D5:1 G5:2 F#5:1 G5:1 D5:2 A5:2 F#5:1 E5:1 D5:4 G5:1 F#5:1 E5:2 B4:2 E5:2 E5:1 D5:1 C5:2 E5:1 D5:1 -:2 B4:1 D5:1 G5:2 A5:1 B5:1 G5:2 F#5:2 D5:1 F#5:1 B5:4 C6:1 B5:1 A5:2 E5:1 G5:1 E5:2 D5:1 E5:1 F#5:1 A5:1 G5:4' },
  case: { bpm: 84, ch: ['A3 C4 E4', 'F3 A3 C4', 'D3 F3 A3', 'E3 G#3 B3', 'A3 C4 E4', 'D3 F3 C4', 'B3 D4 F4', 'E3 G#3 D4'], per: 0,
    mel: 'A4:1 -:1 C5:1 E5:3 D#5:1 E5:1 C5:3 A4:1 F4:2 -:2 D5:1 -:1 F5:1 A5:3 G#5:1 A5:1 B4:3 G#4:1 E4:2 -:2 E5:1 -:1 A5:1 G5:3 F5:1 E5:1 F5:2 E5:1 D5:1 A4:2 -:2 D5:1 F5:1 B5:2 A5:1 G#5:1 F5:2 E5:5 -:3' },
  battle: { bpm: 142, ch: ['A3 C4 E4', 'F3 A3 C4', 'G3 B3 D4', 'E3 G#3 B3', 'A3 C4 E4', 'D3 F3 A3', 'E3 G#3 B3', 'A3 C4 E4'], per: 2,
    mel: 'A4:1 E5:2 C5:1 D5:1 E5:3 F5:2 E5:1 C5:1 A4:4 G4:1 D5:2 B4:1 C5:1 D5:3 E5:3 D5:1 B4:2 G#4:2 A5:2 E5:1 C5:1 D5:1 E5:1 A4:2 F5:2 D5:1 A4:1 B4:1 D5:1 F5:2 E5:2 D5:1 B4:1 G#4:2 B4:2 A4:6 -:2' },
  boss: { bpm: 156, ch: ['D3 F3 A3', 'Bb3 D4 F4', 'C3 E3 G3', 'A3 C#4 E4', 'D3 F3 A3', 'G3 Bb3 D4', 'A3 C#4 E4', 'D3 F3 A3'], per: 2,
    mel: 'D5:1 D5:1 F5:1 A5:3 G5:1 F5:1 D5:2 Bb4:2 F5:3 E5:1 E5:1 C5:1 G5:2 E5:1 C5:1 D5:1 E5:1 C#5:3 A4:1 E5:4 A5:2 F5:1 D5:1 F5:1 G5:1 A5:2 Bb5:2 A5:1 G5:1 F5:1 G5:1 D5:2 E5:2 G5:1 F5:1 E5:2 C#5:2 D5:6 -:2' },
};
for (const k in TR) { [TR[k].m, TR[k].len] = seq(TR[k].mel); TR[k].len = TR[k].ch.length * 8; }
function note(t, f, d, type, v, out, a = .008, slide) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .03); }
let nb; function noise(t, d, f, v, out, q = 1, type = 'bandpass') { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(l).connect(g).connect(out); s.start(t, Math.random() * .5, d + .05); }
function tick() {
  if (!ac || !cur || ac.state !== 'running') return; const T = TR[cur], e = 30 / T.bpm;
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .28) {
    const s = step % T.len, bar = s >> 3, b = s & 7, c = T.ch[bar].split(' ').map(F);
    for (const [t, n, l] of T.m) if (t === s) { const f = F(n), d = Math.max(.35, l * e * 1.25); note(next, f, d, 'triangle', .17, bg, .012); note(next, f * 2, d * .5, 'sine', .035, bg); }
    if (T.per === 2) { note(next, c[0] / 2, e * .9, 'sawtooth', b % 2 ? .035 : .06, bg); if (b % 4 === 0) note(next, 120, .14, 'sine', .28, bg, .003, 45); if (b % 4 === 2) noise(next, .12, 1900, .09, bg); noise(next, .035, 8000, .03, bg); }
    else { note(next, c[[0, 1, 2, 1, 0, 1, 2, 1][b]] * (b > 3 ? 2 : 1), e * 2.4, 'sine', .07, bg, .01); if (b === 0) { note(next, c[0] / 2, e * 7, 'sine', .15, bg, .03); if (!T.per) c.forEach(f => note(next, f, e * 8, 'triangle', .028, bg, .5)); } if (T.per && b % 4 === 2) noise(next, .05, 6500, .022, bg); if (T.per && b === 4) note(next, c[2] / 2, e * 3, 'sine', .1, bg, .02); }
    next += e; step++;
  }
}
export const audio = {
  init() { if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createDynamicsCompressor(); master.connect(ac.destination); bg = ac.createGain(); fx = ac.createGain(); bg.connect(master); fx.connect(master); this.vol(this.b ?? .6, this.s ?? .8); timer = setInterval(tick, 70); },
  vol(b, s) { this.b = b; this.s = s; if (ac) { bg.gain.value = b * .75; fx.gain.value = s; } },
  bgm(k) { if (cur === k) return; cur = k; step = 0; next = 0; },
  pause() { ac?.suspend(); }, resume() { ac?.resume(); },
  fx(k, a = 0) {
    if (!ac || ac.state !== 'running') return; const t = ac.currentTime, N = (f, d, ty = 'triangle', v = .2, w = 0, sl) => note(t + w, f, d, ty, v, fx, .005, sl);
    ({ tap: () => N(880, .07, 'sine', .14), ok: () => { N(784, .14); N(1175, .26, 'triangle', .22, .08); }, crit: () => { N(784, .12); N(1175, .12, 'triangle', .2, .07); N(1568, .35, 'triangle', .22, .14); }, no: () => { N(220, .22, 'square', .07); N(165, .32, 'square', .07, .12); },
      chop: () => { noise(t, .1, 900, .55, fx, 1.5); N(150, .1, 'sine', .4, 0, 70); }, rock: () => { N(1900, .12, 'square', .05); noise(t, .09, 3200, .4, fx, 3); N(200, .08, 'sine', .3, 0, 90); }, splash: () => { noise(t, .35, 1300, .4, fx, .7); N(500, .2, 'sine', .12, 0, 180); }, slash: () => { noise(t, .16, 4200, .4, fx, 1); N(320, .12, 'sawtooth', .07, .04, 110); }, hurt: () => { N(300, .22, 'sawtooth', .13, 0, 90); noise(t, .12, 500, .4, fx); },
      get: () => [659, 784, 988, 1319].forEach((f, i) => N(f, .22, 'triangle', .17, i * .07)), level: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => N(f, .3, 'triangle', .19, i * .09)), rune: () => N(440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][a % 9] / 12), .5, 'sine', .22),
      magic: () => { for (let i = 0; i < 9; i++) N(500 * 1.16 ** i, .3, 'sine', .13, i * .05); noise(t + .5, .7, 1500, .5, fx, .5); N(110, .8, 'sine', .45, .5, 40); }, bell: () => { [196, 392, 523, 784, 1047].forEach((f, i) => N(f, 3.2 - i * .4, 'sine', .3 / (i + 1))); }, lamp: () => [392, 494, 587, 784, 988, 1175].forEach((f, i) => N(f, 1.3, 'sine', .15, i * .13)), step: () => noise(t, .035, 700, .05, fx), coin: () => { N(1319, .08, 'square', .05); N(1760, .22, 'square', .05, .07); } })[k]?.();
  },
};
const nat = () => window.Native;
export const tts = {
  ok() { return nat() ? nat().ttsReady() : !!window.speechSynthesis?.getVoices().length; },
  say(s, rate = .9) { try { if (nat()) nat().speak(s, rate); else if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'en-US'; u.rate = rate; speechSynthesis.speak(u); } } catch { } },
};
