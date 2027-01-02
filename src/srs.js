import { WORDS, BYW, SETS, SETK } from './words.js'; import { NEAR } from './syn.js';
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
// いま学んでいる組（S.sets）。levels は 6.5 までの版でも読めるように、いつも合わせておく
export const setN = (S, s) => s.words.reduce((n, w) => n + (S.words[w.w]?.b >= 2), 0);
const nextSet = (S, lv) => SETS.find(s => s.lv === lv && setN(S, s) < s.words.length);
export function sets(S) {
  const L = (S.sets || []).filter(k => SETK[k]);
  if (!L.length) for (const lv of S.levels) { const s = nextSet(S, lv) || SETK[lv + '-1']; if (s) L.push(s.k); } // 前の版の記録は、選んでいた級の、まだ覚えていない最初の組から
  return useSets(S, L.length ? L : ['2-1']);
}
export function useSets(S, L) { S.sets = L; S.levels = [...new Set(L.map(k => SETK[k].lv))].sort(); return L; }
export const onSet = { f: null }; // 組を覚え終わったとき f(終わった組, 次の組 | undefined)
export function pick(S, filter) {
  const on = sets(S);
  const now = Date.now(), ok = w => !recent.includes(w.w) && (!filter || filter(w));
  const due = [], fresh = [], mine = []; let rest = [];
  for (const w of WORDS) {
    if (!ok(w)) continue; const r = S.words[w.w];
    if (r) { if (r.d <= now) due.push([r.d, w]); else { rest.push([r.d, w]); if (on.includes(w.set)) mine.push([r.d, w]); } }
    else if (on.includes(w.set)) fresh.push(w);
  }
  if (mine.length >= 8) rest = mine;
  due.sort((a, b) => a[0] - b[0]); rest.sort((a, b) => a[0] - b[0]);
  let w;
  if (due.length && (Math.random() < .65 || !fresh.length)) w = due[rnd(Math.min(4, due.length))][1];
  else if (fresh.length) w = fresh[rnd(fresh.length)];
  else if (rest.length) w = rest[rnd(Math.min(8, rest.length))][1];
  else { const L = filter ? WORDS.filter(filter) : WORDS; w = L[rnd(L.length)]; }
  recent.push(w.w); if (recent.length > 6) recent.shift();
  return w;
}
export function grade(S, w, good, quick = true) {
  const now = Date.now(), r = S.words[w.w] || (S.words[w.w] = { b: 0, d: 0, n: 0, x: 0 });
  const b0 = r.b; r.n++;
  if (good) { if (r.b === 0 && r.n === 1) r.b = quick ? 2 : 1; else if (r.d <= now || r.b < 2) r.b = Math.min(5, r.b + 1); }
  else { r.x++; r.b = Math.max(0, Math.min(1, r.b - 2)); }
  r.d = now + GAP[r.b];
  const on = sets(S), s = SETK[w.set];
  if (b0 < 2 && r.b >= 2 && on.includes(s.k) && setN(S, s) === s.words.length) { // 組をぜんぶ覚えたら、次の組に入れかえる
    const nx = nextSet(S, s.lv); if (nx) useSets(S, [...new Set(on.map(k => k === s.k ? nx.k : k))]); onSet.f?.(s, nx);
  }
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
// words2.js の単語と意味が近い組。えらぶ問題で、いっしょに出さない
const SYN2 = `destroy dismantle abolish eliminate eradicate
predict speculate envision imagine contemplate
recover restore revive retrieve improve
replace substitute
attract lure appeal
communicate convey express articulate inform announce
respect admire praise
realize recognize perceive discover identify detect
consider contemplate ponder evaluate analyze examine
contain comprise include
produce generate construct establish
effect influence impact consequence outcome implication repercussion aftermath
ability skill capacity qualification intelligence instinct
method approach strategy procedure
disease symptom infection epidemic outbreak
habit custom trend
luggage cargo
disaster catastrophe crisis
ordinary typical mundane
impossible futile
unusual rare scarce eccentric exotic unprecedented
completely entirely thoroughly exactly
carefully deliberately meticulously meticulous cautious
achieve fulfill accomplish implement
earn acquire obtain gain profit procure
hide conceal
invite summon
steal deprive
trust depend rely
guess predict infer deduce assume speculate interpret
advice recommend suggest proposal
victory success achieve feat
danger dangerous hazardous
truth genuine authentic honest sincere candid
secret clandestine covertly
goal objective purpose
mistake blunder fallacy
neighborhood vicinity region
wage income revenue salary
calm gentle silent
fair impartial equity justice
healthy robust
tiny minor trivial modest
finally eventually
usually frequently
forever permanent perpetual
accuse condemn denounce reproach criticize
adjust modify adapt amend rectify
approve endorse accept permit adopt uphold support
arrest capture detain confine
assign allocate designate
ban prohibit
calculate estimate
combine integrate
compensate offset
confess concede admit
confirm ascertain corroborate identify
construct establish invent
cooperate participate
declare announce assert proclaim
defeat overcome surpass subdue repel
defend protect preserve
demonstrate illustrate explain
deny refuse refute
disturb interrupt disrupt impede inhibit hinder obstruct impair
donate contribute
encounter confront
enhance improve bolster reinforce foster
examine inspect scrutinize analyze explore evaluate
exclude eliminate expel evict discard
extend prolong expand defer
ignore neglect overlook
inform reveal announce remind
launch commence
oppose resist
possess occupy retain
purchase acquire obtain
resemble similar
resign withdraw retire relinquish abandon
threaten intimidate
tolerate endure accept lenient
alternative substitute
ambition aspire enthusiasm eager endeavor strive
burden obligation liability
circumstance condition
compromise consensus reconciliation concede
contract treaty
controversy conflict argue
discipline principle
famine scarcity poverty deficiency hunger
feature trait aspect
majority largely predominantly primarily
pollution contaminate
profit surplus
shelter refuge
substance chemical
absurd futile
aggressive hostile fierce
beneficial lucrative
cautious wary
complex complicated intricate elaborate
constant perpetual permanent
contemporary recent
crucial essential significant serious severe
dense thick
external foreign
fatal lethal
intense severe acute drastically vehemently
loyal staunch allegiance
numerous abundant
rapid suddenly abrupt
stubborn adamantly rigid
superior prominent
vast enormous
visible obvious conspicuous
voluntary spontaneous
consequently accordingly
presumably probably perhaps seemingly allegedly ostensibly
somewhat relatively
strictly rigorous
adhere comply
avert avoid evade circumvent abstain deter
clarify articulate explicit
compel impose compulsory
console encourage
curb regulate suppress restrain stifle
deceive manipulate
deplete consume
deploy assign
depict express
deviate divert
displace evict expel deprive
elicit induce evoke provoke inspire incite
emulate imitate
entail involve accompany
erode undermine deteriorate
escalate exacerbate
inflict impose
jeopardize undermine
magnify expand
nurture foster cultivate educate
plummet decline diminish dwindle reduce
proliferate increase surge soar
perpetuate prolong maintain sustain preserve
resent resentment outrage contempt
revoke cancel
thrive flourish
thwart hinder obstruct
anomaly unusual
adversity ordeal plight turmoil
bias prejudice inequality disparity
authentic genuine
benevolent generous lenient
contention opinion
criterion threshold
culprit accomplice
deficit debt deficiency
demise extinction
detriment damage
excerpt fragment remnant
friction tension
ingenuity instinct
innovation reform revolution upheaval
legacy heritage relic heir
malice enmity hostile contempt
onset outbreak
prestige reputation
premise hypothesis assume
quest research
rebellion revolution upheaval
recession depression
skepticism doubt dubious
stimulus incentive
temperament trait emotion
testimony evidence witness
brittle fragile frail vulnerable susceptible
credible plausible
dismal grim ominous
exquisite ornate
extravagant lavish
frugal modest humble
imminent urgent
inadvertent inadvertently
indifferent oblivious
innate inherently indigenous native
pertinent appropriate relevant
pervasive ubiquitous everywhere global
pragmatic rational
precarious volatile
redundant obsolete
robust sturdy resilient
sluggish gradually
unanimous unanimously consensus
vibrant vivid
abundantly abundant
conversely nevertheless
exclusively merely
arduous tedious
barren desolate
adept competent efficient
reluctantly reluctant
pretext reason motive
voyage journey quest
view landscape
respond react
possess belong
enable allow`.split('\n').map(l => l.split(' '));
const SYNS = {}; for (const g of [...SYN, ...SYN2]) for (const a of g) for (const b of g) (SYNS[a] ||= new Set()).add(b);
for (const l of NEAR.split('\n')) { const [a, ...g] = l.split(' '); for (const b of g) { (SYNS[a] ||= new Set()).add(b); (SYNS[b] ||= new Set()).add(a); } }
const syn = (a, b) => !!SYNS[a.w]?.has(b.w);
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
