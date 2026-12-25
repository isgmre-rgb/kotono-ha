import { WORDS, BYW } from './words.js';
// box: 0 = missed / never right, 1..5 = growing interval
const GAP = [60e3, 6 * 60e3, 20 * 3600e3, 3 * 86400e3, 8 * 86400e3, 21 * 86400e3];
const rnd = n => Math.floor(Math.random() * n);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const recent = [];
export const rec = (S, w) => S.words[w.w];
export function stats(S) {
  let seen = 0, learned = 0, master = 0, due = 0; const now = Date.now();
  for (const k in S.words) { if (!BYW[k]) continue; const r = S.words[k]; seen++; if (r.b >= 2) learned++; if (r.b >= 4) master++; if (r.d <= now) due++; }
  return { seen, learned, master, due };
}
export function pick(S, filter) {
  const now = Date.now(), ok = w => !recent.includes(w.w) && (!filter || filter(w));
  const due = [], fresh = [], rest = [];
  for (const w of WORDS) {
    if (!ok(w)) continue; const r = S.words[w.w];
    if (r) { if (r.d <= now) due.push([r.d, w]); else rest.push([r.d, w]); }
    else if (S.levels.includes(w.lv)) fresh.push(w);
  }
  due.sort((a, b) => a[0] - b[0]); rest.sort((a, b) => a[0] - b[0]);
  let w;
  if (due.length && (Math.random() < .65 || !fresh.length)) w = due[rnd(Math.min(4, due.length))][1];
  else if (fresh.length) w = fresh[rnd(fresh.length)];
  else if (rest.length) w = rest[rnd(Math.min(8, rest.length))][1];
  else w = WORDS[rnd(WORDS.length)];
  recent.push(w.w); if (recent.length > 6) recent.shift();
  return w;
}
export function grade(S, w, good, quick = true) {
  const now = Date.now(), r = S.words[w.w] || (S.words[w.w] = { b: 0, d: 0, n: 0, x: 0 });
  r.n++;
  if (good) { if (r.b === 0 && r.n === 1) r.b = quick ? 2 : 1; else if (r.d <= now || r.b < 2) r.b = Math.min(5, r.b + 1); }
  else { r.x++; r.b = Math.max(0, Math.min(1, r.b - 2)); }
  r.d = now + GAP[r.b];
  const day = new Date().toLocaleDateString('sv');
  if (S.day.k !== day) {
    const y = new Date(Date.now() - 86400e3).toLocaleDateString('sv');
    S.day = { k: day, n: 0, ok: 0, streak: S.day.k === y ? S.day.streak : 0, goal: false };
  }
  S.day.n++; if (good) S.day.ok++;
}
const clash = (a, b) => {
  const k = s => s.replace(/[^\u4e00-\u9fff]/g, '');
  const x = k(a), y = k(b); if (a === b) return true;
  for (const c of x) if (y.includes(c)) return true;
  return false;
};
const SYN = [['increase', 'expand', 'accumulate'], ['reduce', 'decline', 'mitigate', 'alleviate'], ['obtain', 'acquire'], ['repair', 'restore', 'revive', 'improve'], ['serious', 'significant', 'urgent', 'profound'], ['necessary', 'essential'], ['probably', 'allegedly'], ['suggest', 'advocate', 'indicate', 'imply'], ['infer', 'speculate', 'assume', 'interpret'], ['reluctant', 'nervous'], ['deteriorate', 'decline', 'exacerbate'], ['maintain', 'support', 'retain', 'protect'], ['barrier', 'obstacle', 'drawback'], ['policy', 'legislation'], ['solution', 'remedy'], ['complicated', 'intricate'], ['gather', 'accumulate'], ['effort', 'endeavor'], ['prejudice', 'inequality'], ['avoid', 'refuse'], ['nearly', 'virtually', 'approximately'], ['exactly', 'accurate'], ['available', 'viable', 'feasible'], ['obvious', 'explicit', 'tangible'], ['evidence', 'credibility'], ['abandon', 'withdraw'], ['journey', 'transition'], ['generate', 'yield'], ['overcome', 'prevail', 'surpass'], ['consequence', 'success'], ['crisis', 'turmoil'], ['rarely', 'nearly', 'seldom'], ['implement', 'conduct'], ['disappear', 'diminish', 'decline'], ['convince', 'persuade'], ['transform', 'improve'], ['preserve', 'maintain', 'retain', 'protect'], ['economy', 'trade', 'currency'], ['income', 'revenue'], ['precise', 'accurate', 'meticulous'], ['scarce', 'narrow'], ['wealth', 'affluence', 'prosperity'], ['proposal', 'solution', 'policy'], ['anxious', 'nervous'], ['expense', 'investment', 'debt'], ['reveal', 'discover', 'announce'], ['conflict', 'tension', 'turmoil'], ['equity', 'justice'], ['reconciliation', 'consensus'], ['enormous', 'significant'], ['genuine', 'honest'], ['discard', 'abandon', 'abolish', 'eliminate'], ['perhaps', 'probably'], ['courage', 'brave'], ['medicine', 'remedy'], ['cultivate', 'foster'], ['evoke', 'inspire', 'provoke'], ['articulate', 'express', 'explain'], ['custom', 'heritage'], ['flourish', 'expand'], ['sympathy', 'compassion'], ['remorse', 'grief'], ['apprehension', 'anxious'], ['futile', 'reckless'], ['exceed', 'surpass']];
const syn = (a, b) => SYN.some(g => g.includes(a.w) && g.includes(b.w));
export function distract(w, n = 3) {
  const pool = shuffle(WORDS.filter(o => o !== w && o.pos === w.pos && !clash(o.ja, w.ja) && !syn(o, w)));
  pool.sort((a, b) => Math.abs(a.lv - w.lv) - Math.abs(b.lv - w.lv));
  const out = [], near = pool.slice(0, 14);
  for (const o of [...shuffle(near), ...pool.slice(14)]) { if (out.length < n && !out.some(p => clash(p.ja, o.ja))) out.push(o); }
  return out;
}
export function question(S, type, filter) {
  const w = pick(S, filter);
  if (type === 'mix') type = ['en', 'ja', 'cloze', 'en'][rnd(4)];
  if (type === 'spell') return { type, w };
  if (type === 'chant') {
    const m = w.ex.match(/^(.*?)([.?!])$/), toks = m[1].split(' ');
    return { type, w, toks, end: m[2], tiles: shuffle(toks.slice(1).map((t, i) => ({ t, i }))) };
  }
  const opts = shuffle([w, ...distract(w)]);
  return { type, w, opts };
}
