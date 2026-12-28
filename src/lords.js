// 島のぬし。地方ごとに1体、いつも島じゅうを歩き回っているボスの表と、歩く道の決め方
import { MK, MAIN2 } from './data2.js'; import { GEAR, ST, NEEDP } from './data3.js'; import './data6.js';
const l = (en, ja, ex) => ({ en, ja, ex });
// model: monsters.js の姿、sc: 大きさ、mats: 専用の装備がそろったあとに増える素材、gear: このぬしの土地でだけ落ちる装備（上から順に手に入る）
export const LORDS = {
  island: { id: 'l_tree', model: 'oldtree', sc: 3.8, gear: ['w2b', 'a2b', 'c1b'], mats: { crystal: 2, oak: 2 },
    l: [l('Hoo... I have walked this island for a thousand years.', 'ほう……わしは千年、この島を歩いておる。', 'normal'), l('Small one, show me the words you have picked up on the way.', '小さき者よ、道で拾ってきた言葉を見せてみよ。', 'angry')], l2: [l('Good words have deep roots. Take this. I will grow back soon.', 'よい言葉には、深い根がある。これを持っていけ。わしは、またすぐに生えてくる。', 'happy')] },
  main: { id: 'l_dragon', model: 'babydragon', sc: 3.9, gear: ['w6b', 'a5b', 'c4b'], mats: { gold: 2, amber: 2 },
    l: [l('Who is blocking my road? I was in the middle of a very good walk!', 'おれの道をふさぐのは、だれだ？ いい散歩のとちゅうだったのに！', 'angry'), l('Fine. Your words against my fire!', 'いいだろう。おまえの言葉と、おれの炎で勝負だ！', 'angry')], l2: [l('Ha! That was better than a nap. Here, you earned it.', 'はっ！ 昼寝より楽しかったぞ。ほら、おまえのものだ。', 'happy')] },
  isle: { id: 'l_turtle', model: 'islandturtle', sc: 4, gear: ['w9b', 'a7b', 'c5b'], mats: { pearl: 2, obsidian: 2 },
    l: [l('I carry a small island on my back, and I walk around a big one.', '背中に小さな島をのせて、大きな島をひとめぐりしておるのじゃ。', 'normal'), l('Slow feet, quick words. Can you keep up with me?', '足はおそいが、言葉は速いぞ。ついてこられるかな？', 'angry')], l2: [l('Well done. Come and walk with me again.', '見事じゃ。また一緒に歩こう。', 'happy')] },
  tsumu: { id: 'l_book', model: 'flutterbook', sc: 4, gear: ['w12b', 'a9b', 'c6b'], mats: { glassrose: 2, silk: 3 },
    l: [l('I have one thousand pages, and nobody has ever reached the last one.', '吾輩は千ページある。最後まで読みとおした者は、まだ一人もおらぬ。', 'normal'), l('Open me, if you know enough words. Flap, flap!', '言葉に自信があるなら、開いてみたまえ。ばさ、ばさ！', 'angry')], l2: [l('You read me to the very end! Take this. I shall start again from page one.', '最後まで読んでくれたか！ これを受け取りたまえ。吾輩は、また1ページ目から始めるとしよう。', 'happy')] },
};
// 物語で戦ったボスが、ふたたび現れたときのせりふ
export const AGAIN = { l: [l('We meet again... I still remember your words.', 'また会ったな……おまえの言葉は、まだ覚えている。', 'angry'), l('Show me how much they have grown.', 'どれほど育ったか、見せてみよ。', 'angry')], l2: [l('They grew... They really grew...', '育ったな……たしかに、育った……', 'sad')] };
export const AGAINP = .1, LORDWAIT = 60; // 物語のボスが代わりに現れる確率、倒してから次が現れるまでの秒数
Object.assign(MK, {
  l_tree: ['千年もくじい', 'Thousand-Year Tree', 12, 13, 150, [['crystal', 1, 2], ['oak', 1, 3], ['wisp', 1, 4]], '#7dbb4f'],
  l_dragon: ['大あばれ竜', 'Rampaging Dragon', 14, 13, 500, [['gold', 1, 2], ['amber', 1, 2], ['silver', 1, 3], ['moonflower', .5, 2]], '#2f9f94'],
  l_turtle: ['大島がめ', 'Great Island Turtle', 18, 13, 900, [['pearl', 1, 2], ['obsidian', 1, 3], ['coral', 1, 3], ['gold', .5, 2]], '#6fc06a'],
  l_book: ['千ページの主', 'The Thousand-Page Tome', 24, 13, 1500, [['glassrose', 1, 2], ['washi', 1, 2], ['silk', 1, 4], ['gold', .5, 2]], '#a8604a'],
});
Object.assign(ST, {
  l_tree: [10, 330, 29, 9, 'fire', 7.5, 150, 200, 'vine'], l_dragon: [40, 1250, 74, 35, 'ice', 7, 500, 220, 'charge'], l_turtle: [60, 2350, 107, 50, 'wind', 7, 900, 300, 'tide'], l_book: [80, 3700, 136, 64, 'fire', 7, 1500, 360, 'fold'],
});
Object.assign(NEEDP, { l_tree: 42, l_dragon: 112, l_turtle: 170, l_book: 228 });
// 専用の装備。材料 (r) がないので、作ることはできない。番号の数字は強化にかかる費用の段階
Object.assign(GEAR, {
  w2b: { k: 'w', ja: 'こもれびの剣', en: 'sunbeam sword', v: 25, el: 'light', reg: 'island' }, a2b: { k: 'a', ja: '年輪の鎧', en: 'tree ring armor', v: 15, look: 'bark', reg: 'island' }, c1b: { k: 'c', ja: 'どんぐりの守り', en: 'acorn charm', v: 0, fx: 'heal time', d: '正解するたびにHPが3回復し、制限時間が1.5秒のびる', reg: 'island' },
  w6b: { k: 'w', ja: '竜牙の大剣', en: 'dragon fang greatsword', v: 62, el: 'fire' }, a5b: { k: 'a', ja: '竜鱗の鎧', en: 'dragon scale armor', v: 38, look: 'scale' }, c4b: { k: 'c', ja: '竜のひとみ', en: 'dragon eye charm', v: 0, fx: 'crit star', d: '会心になる時間が1.5秒のび、詠唱ゲージが1.6倍たまる' },
  w9b: { k: 'w', ja: '海鳴りの剣', en: 'roaring sea sword', v: 88, el: 'wind' }, a7b: { k: 'a', ja: '島がめの甲羅鎧', en: 'turtle shell armor', v: 54, look: 'turtle' }, c5b: { k: 'c', ja: '島がめの守り', en: 'island turtle charm', v: 0, fx: 'echo heal', d: 'ときどき攻撃が2回とどき、正解するたびにHPが3回復' },
  w12b: { k: 'w', ja: '千ページの大剣', en: 'thousand-page greatsword', v: 110, el: 'light' }, a9b: { k: 'a', ja: '革表紙の鎧', en: 'leather-bound armor', v: 70, look: 'tome' }, c6b: { k: 'c', ja: '読みかけの守り', en: 'half-read charm', v: 0, fx: 'crit heal', d: '会心になる時間が1.5秒のび、正解するたびにHPが3回復' },
});
export const LORDIDS = Object.values(LORDS).map(L => L.id);
// その土地の物語でもう倒したボス
export const beaten = (S, reg) => reg === 'island' ? (S.main >= 4 ? ['boss'] : []) : MAIN2.slice(0, S.mq?.i || 0).filter(m => m.k === 'boss' && (m.reg || 'main') === reg).map(m => m.a);
// ---------- 歩ける場所の地図。STEP ごとのマス目にし、水、崖、木、建物、人の立つ場所をよける
const STEP = 2;
export class Walk {
  constructor({ size, H, circles, boxed, dock, people, places }) {
    const n = this.n = Math.floor((size - 12) / STEP), h = new Float32Array(n * n), ok = this.ok = new Uint8Array(n * n); this.o = -(n - 1) / 2 * STEP; this.places = places;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = H(this.at(i), this.at(j));
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const c = j * n + i, y = h[c], x = this.at(i), z = this.at(j); ok[c] = +(y > .7 && y < 17 && [1, -1, n, -n].every(d => h[c + d] > .4 && Math.abs(h[c + d] - y) < 1.1) && !dock(x, z) && !boxed(x, y + .5, z, 1.3)); }
    const block = (x, z, r) => { for (let j = Math.ceil(this.ix(z - r)); this.at(j) <= z + r; j++) for (let i = Math.ceil(this.ix(x - r)); this.at(i) <= x + r; i++) if (i >= 0 && j >= 0 && i < n && j < n && Math.hypot(this.at(i) - x, this.at(j) - z) < r) ok[j * n + i] = 0; };
    for (const c of circles) block(c.x, c.z, c.r + 1); for (const [x, z] of people) block(x, z, 2.2);
    // いちばん広い、つながった土地だけを使う
    const id = new Int32Array(n * n); let best = 0, bn = 0, k = 0; for (let s = 0; s < n * n; s++) if (ok[s] && !id[s]) { const q = [s]; id[s] = ++k; for (let a = 0; a < q.length; a++) for (const d of [1, -1, n, -n]) if (ok[q[a] + d] && !id[q[a] + d]) { id[q[a] + d] = k; q.push(q[a] + d); } if (q.length > bn) { bn = q.length; best = k; } }
    this.cells = []; for (let c = 0; c < n * n; c++) if (ok[c] && !(ok[c] = +(id[c] === best))) continue; else if (ok[c]) this.cells.push(c);
    this.near = this.cells.filter(c => { const [x, z] = this.pos(c); return places.some(P => Math.hypot(P.x - x, P.z - z) < (P.r || 12) * 1.4); });
  }
  at(i) { return this.o + i * STEP; }
  ix(v) { return (v - this.o) / STEP; }
  pos(c) { return [this.at(c % this.n), this.at(c / this.n | 0)]; }
  // 行き先。たいていは名前のある場所のまわり、ときどき島のどこか。from から far 以上はなれた所を選ぶ
  pick(x, z, far) { const L = this.near.length && Math.random() < .8 ? this.near : this.cells; let b = L[0], bd = -1; for (let t = 0; t < 30; t++) { const c = L[Math.random() * L.length | 0], [a, d] = this.pos(c), g = Math.hypot(a - x, d - z); if (g >= far) return c; if (g > bd) { bd = g; b = c; } } return b; }
  cell(x, z) { let b = -1, bd = 1e9; for (const c of this.cells) { const [a, d] = this.pos(c), g = (a - x) ** 2 + (d - z) ** 2; if (g < bd) { bd = g; b = c; } } return b; }
  clear(a, b) { const [x, z] = this.pos(a), [u, v] = this.pos(b), k = Math.ceil(Math.hypot(u - x, v - z)); for (let i = 1; i < k; i++) { const p = Math.round(this.ix(x + (u - x) * i / k)), q = Math.round(this.ix(z + (v - z) * i / k)); if (!this.ok[q * this.n + p]) return false; } return true; }
  // a から b までの道（曲がり角の一覧）
  path(a, b) {
    const { n, ok } = this, from = new Int32Array(n * n).fill(-1), q = [b]; from[b] = b;
    for (let i = 0; i < q.length && from[a] < 0; i++) for (const d of [1, -1, n, -n]) { const c = q[i] + d; if (ok[c] && from[c] < 0) { from[c] = q[i]; q.push(c); } }
    if (from[a] < 0) return []; const L = [a]; while (L[L.length - 1] !== b) L.push(from[L[L.length - 1]]);
    const out = []; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 24); while (j > i + 1 && !this.clear(L[i], L[j])) j--; out.push(this.pos(L[j])); i = j; } return out;
  }
}
