// item book and recipe book (menu tab). Where things come from and what they are for is put together from the game tables.
import { ITEMS, RECIPES, UPG, TOOLS } from './data.js'; import { CRAFT, MK, SIDE } from './data2.js'; import { GEAR, SLOT, HAZ, CHESTS, DROP2 } from './data3.js';
import { el, ic, btn } from './ui.js'; import { MONS } from './monsters.js'; import SHEET from './monsters/sheet.webp'; import { PLACES2 } from './data2.js'; import { FIELD4 } from './data4.js'; import { FIELD6 } from './data6.js'; import { EL } from './data3.js'; import { regions } from './world.js'; import { audio, tts } from './audio.js';
// things gathered in the field. Each one is checked against the real drops of trees, rocks, fishing spots and plants.
export const FIELD = {
  timber: '木を切る（島と大陸）', oak: '「大きな木」を切る（島の森や北側、月影の森）', apple: '木を切る（ときどき）', herb: '木を切る、魚を釣る（ときどき）', pine: '松の木を切る（語りの遺跡の近く、白嶺の山荘、月影の森）', coconut: 'ヤシの木を切る（夕焼け渓谷、白砂の浜）',
  ore: '岩を掘る（きらめき鉱山、大陸の岩）', crystal: '水晶の岩を掘る（きらめき鉱山）、氷の岩を掘る（白嶺の山荘の近く、まれ）', sand: '砂の岩を掘る（夕焼け渓谷）', clay: '粘土の岩を掘る（夕焼け渓谷の手前、語りの遺跡の近く）', gold: '金の岩を掘る（夕焼け渓谷）', silver: '銀の岩を掘る（白嶺の山荘の近く）', ice: '氷の岩を掘る（白嶺の山荘の近く）', amber: 'こはくの岩を掘る（月影の森）',
  trout: '釣る（しずく湖、船着き場、鏡の湖）', salmon: '大きな魚影を釣る（しずく湖、船着き場、鏡の湖）', sardine: '釣る（カモメ港の海）', tuna: '大きな魚影を釣る（カモメ港の海）', seaweed: '白砂の浜で集める、カモメ港で釣る（ときどき）', shell: '白砂の浜で集める',
  wheat: 'こがね農場の畑で集める', corn: 'こがね農場の畑で集める', grape: 'こがね農場のぶどう棚で集める', wool: 'こがね農場の羊から集める', milk: 'こがね農場の牛から集める', honey: '花の丘の巣箱から集める', berry: '野いちごの茂みで集める（花の丘、こがね農場の東）', lavender: '花の丘で集める', mushroom: '月影の森で集める、月影の森の木を切る（ときどき）', moonflower: '月影の森で集める', cactus: '夕焼け渓谷のサボテンから集める',
};
Object.assign(FIELD, FIELD4, FIELD6, { sardine: '釣る（カモメ港の海、ほらがい入り江、ツムギ港）', tuna: '大きな魚影を釣る（カモメ港の海、ほらがい入り江、さんごの浅瀬、ツムギ港）', coconut: 'ヤシの木を切る（夕焼け渓谷、白砂の浜、ヒビキ島）' });
import { soldBy } from './shops.js'; import { LORDIDS } from './lords.js';
const COOK = () => new Map(RECIPES), MADE = () => new Map(CRAFT), FORGED = Object.entries(GEAR).filter(([, G]) => G.r), BOSSES = new Set([...Object.keys(DROP2), 'silence', 'boss', ...LORDIDS]);
export const kindOf = k => COOK().has(k) || k === 'tea' ? 'food' : MADE().has(k) ? 'made' : k.startsWith('core_') ? 'rare' : 'mat';
export function sources(k) {
  const L = []; if (FIELD[k]) L.push(FIELD[k]); if (COOK().has(k)) L.push('大なべで料理する'); if (MADE().has(k)) L.push('作業台で作る');
  const foes = Object.entries(MK).filter(([, m]) => m[5].some(d => d[0] === k)), common = foes.filter(([id]) => !BOSSES.has(id)); for (const id of LORDIDS) if (MK[id][5].some(d => d[0] === k)) L.push(`島のぬし「${MK[id][0]}」を倒す`); if (common.length) L.push(`${common.length > 3 ? common.slice(0, 3).map(m => m[1][0]).join('、') + 'など' : common.map(m => m[1][0]).join('、')}を倒す`); else for (const [id, m] of foes) if (!LORDIDS.includes(id)) L.push(`強敵「${m[0]}」を倒す`);
  for (const id in DROP2) if (DROP2[id] === k) L.push(`強敵「${MK[id][0]}」を倒す`); L.push(...soldBy(k));
  if (CHESTS.some(c => c[2][k])) L.push('鍵つきの宝箱'); if (SIDE.some(q => q.items[k])) L.push('依頼のお礼'); return L;
}
export const uses = k => [...RECIPES, ...CRAFT].filter(r => r[1][k]).map(r => r[0]).concat(FORGED.filter(([, G]) => G.r[k]).map(g => g[0]));
const recipes = { cook: () => RECIPES, made: () => CRAFT, gear: () => FORGED.map(([k, G]) => [k, G.r]) };
const recipeOf = k => GEAR[k] ? ['gear', GEAR[k].r] : COOK().has(k) ? ['cook', COOK().get(k)] : ['made', MADE().get(k)];
export const register = (S, k, n) => { const d = S.dex.i, first = !d[k]; d[k] = (d[k] || 0) + n; return first; };
export const learn = (S, k, n) => { S.dex.r[k] = (S.dex.r[k] || 0) + n; };
export const backfill = S => { for (const k in S.items) if (ITEMS[k] && !S.dex.i[k]) S.dex.i[k] = Math.max(1, S.items[k] || 0); }; // saves from before the books: anything ever held counts

const V = { tab: 'item', f: 'all', rf: 'cook', item: null, rec: null, mon: null, mf: 'all', via: false }, IF = [['all', 'すべて'], ['mat', '素材'], ['food', '食べもの'], ['made', '工作品'], ['rare', '貴重品']], RF = [['cook', '料理'], ['made', '工作品'], ['gear', '装備'], ['now', '今作れる']];
export function dexTab(b, re, { S, icon, gearIcon, gst, has, own }) {
  const keys = Object.keys(ITEMS), got = k => S.dex.i[k] > 0, made = k => GEAR[k] ? own(k) !== undefined : S.dex.r[k] > 0, ready = (k, c) => has(c) && !(GEAR[k] && own(k) !== undefined), all = [...recipes.cook(), ...recipes.made(), ...recipes.gear()], name = k => GEAR[k] ? [GEAR[k].ja, GEAR[k].en] : ITEMS[k], pic = k => GEAR[k] ? gearIcon(k) : icon(k);
  const isI = V.tab === 'item', isM = V.tab === 'mon', top = el('div', 'dt tabs'); for (const [k, n] of [['item', 'アイテム図鑑'], ['rec', 'レシピ図鑑'], ['mon', 'モンスター図鑑']]) top.append(btn(n, 'dm' + (V.tab === k ? ' on' : ''), () => { V.tab = k; re(); }));
  if (isM) return monTab(b, re, top, S, icon);
  const N = isI ? [keys.filter(got).length, keys.length, '発見'] : [all.filter(r => made(r[0])).length, all.length, '作った']; top.append(el('div', 'dp', `<span>${N[2]} <b>${N[0]}</b> / ${N[1]}</span><div class="xb"><i style="width:${N[0] / N[1] * 100}%"></i></div>`));
  const flt = el('div', 'tabs df'); for (const [k, n] of isI ? IF : RF) flt.append(btn(n, (isI ? V.f : V.rf) === k ? 'on' : '', () => { if (isI) V.f = k; else V.rf = k; re(); }));
  const L = isI ? keys.filter(k => V.f === 'all' || kindOf(k) === V.f) : V.rf === 'now' ? all.filter(r => ready(...r)) : recipes[V.rf](), ks = isI ? L : L.map(r => r[0]), left = el('div', 'dl'), g = el('div', 'dg'), D = el('div', 'dd'), cards = {}; left.append(flt, g);
  if (!ks.length) g.append(el('p', 'none', '今ある素材で作れるものはありません。素材を集めてきましょう。'));
  const speak = k => btn(ic('spk'), 'spk', () => tts.say(name(k)[1], S.opts.rate)), chip = (k, h, f) => { const x = btn(`${pic(k)}<span>${h}</span>`, 'dc', f); return x; };
  const toRec = k => { V.tab = 'rec'; V.rf = recipeOf(k)[0]; V.rec = k; re(); }, toItem = k => { V.tab = 'item'; V.f = 'all'; V.item = k; V.via = true; re(); };
  const head = (k, known, no) => { const h = el('div', 'dh', `<div class="di${known ? '' : ' un'}">${pic(k)}</div><div><small>${no}</small><b>${known ? name(k)[1] : '？？？'}</b><span>${known ? name(k)[0] : 'まだ見つけていません'}</span></div>`); if (known) h.append(speak(k)); D.append(h); };
  const sec = (t, ...c) => { D.append(el('h4', '', t), ...c); };
  function showItem(k, via) {
    const ok = got(k), known = ok || via, I = ITEMS[k]; D.innerHTML = ''; D.scrollTop = 0; head(k, known, `No.${String(keys.indexOf(k) + 1).padStart(3, '0')}`);
    if (ok) D.append(el('div', 'ds', `<div><b>${S.items[k] || 0}</b>持っている</div><div><b>${S.dex.i[k]}</b>手に入れた数</div><div><b>${I[2] || '―'}</b>売値</div>`)); else if (via) D.append(el('p', 'note', 'まだ手に入れていません。'));
    if (known && I[4]) D.append(el('p', 'de', `食べると HP が ${I[4] * 10} 回復`)); const hz = Object.values(HAZ).find(h => h.it === k); if (known && hz) D.append(el('p', 'de', `持っていると「${hz.ja}」から身を守れる`));
    const s = el('ul', 'dw'); sources(k).forEach(t => s.append(el('li', '', t))); sec(ok ? '手に入れる方法' : '手に入れるヒント', s); if (known && (COOK().has(k) || MADE().has(k))) { const w = el('div', 'dcs'); w.append(btn('作り方を見る', 'buy', () => toRec(k))); D.append(w); }
    if (!known) return; const u = uses(k), tl = UPG.some(x => x?.[k]); if (u.length) { const w = el('div', 'dcs'); u.forEach(r => w.append(chip(r, name(r)[0], () => toRec(r)))); sec('使い道', w); } if (tl) D.append(el('p', 'de', `${Object.entries(TOOLS).filter(t => t[0] !== 'sword').map(t => t[1]).join('、')}を鍛えるときにも使う`)); if (!u.length && !tl && !I[4] && !hz) sec('使い道', el('p', 'note', '売ったり、依頼で届けたりできます。'));
  }
  function showRec(k) {
    const [t, c] = recipeOf(k), G = GEAR[k]; D.innerHTML = ''; D.scrollTop = 0; head(k, true, { cook: '料理', made: '工作品', gear: SLOT[G?.k] }[t]); D.append(el('p', 'de', G ? gst(k) : ITEMS[k][4] ? `HP が ${ITEMS[k][4] * 10} 回復　売値 ${ITEMS[k][2]}` : `売値 ${ITEMS[k][2]}`));
    const w = el('div', 'dr'); for (const [m, n] of Object.entries(c)) { const h = m === 'coin' ? S.coins : S.items[m] || 0, q = `<em class="${h >= n ? '' : 'ng'}">${h} / ${n}</em>`; w.append(m === 'coin' ? el('div', 'dc', `${ic('coin', '#ffce4a')}<span>コイン</span>${q}`) : btn(`${icon(m)}<span>${ITEMS[m][0]}</span>${q}`, 'dc', () => toItem(m))); } sec('材料（持っている数 / 必要な数）', w);
    sec('作る場所', el('p', 'dn', { cook: '大なべ（ことのは町の広場、港都メリディア、ミモザ村、白嶺の山荘、ヒビキ島、ツムギ島）。単語を2つ、つづると完成。', made: '作業台（ことのは町のガント、港都メリディア、ミモザ村、夕焼け渓谷、ヒビキ島、ツムギ島）。例文の空所を2つうめると完成。', gear: G?.tsumu ? 'ツムギ島の針鍛冶ハリ、港都の鍛冶師ブリン、大陸とヒビキ島とツムギ島の作業台。' : G?.isle ? 'ヒビキ島の鍛冶師テツ、港都の鍛冶師ブリン、大陸とヒビキ島の作業台。' : G?.reg ? 'ことのは町のガント、港都の鍛冶師ブリン、大陸の作業台。' : '港都の鍛冶師ブリン、大陸の作業台。' }[t]));
    D.append(el('p', 'de ' + (made(k) ? 'ok' : ''), made(k) ? (G ? '作った装備' : `これまでに ${S.dex.r[k]} 個作った`) : ready(k, c) ? '材料がそろっています！' : 'まだ作っていません'));
  }
  const show = (k, via) => { if (isI) { V.item = k; V.via = !!via; showItem(k, via); } else { V.rec = k; showRec(k); } for (const q in cards) cards[q].classList.toggle('on', q === k); };
  for (const k of ks) { const ok = isI ? got(k) : true, x = btn(`${pic(k)}<span>${ok ? name(k)[0] : '？？？'}</span>${!isI && made(k) ? '<i>✓</i>' : ''}`, 'dk' + (ok ? '' : ' un') + (!isI && ready(k, recipeOf(k)[1]) ? ' rd' : ''), () => show(k)); x.dataset.k = k; cards[k] = x; g.append(x); }
  b.append(top, el('div', 'dx')); b.lastChild.append(left, D); const cur = isI ? V.item : V.rec; if (ks.length) show(ks.includes(cur) ? cur : ks[0], isI && ks.includes(cur) && V.via); cards[cur]?.scrollIntoView({ block: 'nearest' });
}
// ---------- モンスター図鑑。近くで見つけると姿と名前、勝つと説明と弱点がのる
const MF = [['all', 'すべて'], ['island', 'ことのは島'], ['main', '大陸'], ['won', '勝った']], face = (i, c = '') => `<div class="mp ${c}" style="background-image:url(${SHEET});background-position:${i % 10 / 9 * 100}% ${(i / 10 | 0) / 4 * 100}%"></div>`;
function monTab(b, re, top, S, icon) {
  const D0 = S.dex.m, seen = m => !!D0[m.id], won = m => D0[m.id]?.n > 0, place = m => (m.region === 'main' ? PLACES2 : regions.island.PLACES)[m.place].ja, L = MONS.filter(m => V.mf === 'all' || m.region === V.mf || V.mf === 'won' && won(m)), left = el('div', 'dl'), flt = el('div', 'tabs df'), g = el('div', 'dg'), D = el('div', 'dd'), cards = {}, n = MONS.filter(seen).length;
  top.append(el('div', 'dp', `<span>発見 <b>${n}</b> / ${MONS.length}</span><div class="xb"><i style="width:${n / MONS.length * 100}%"></i></div>`)); for (const [k, t] of MF) flt.append(btn(t, V.mf === k ? 'on' : '', () => { V.mf = k; re(); })); left.append(flt, g); if (!L.length) g.append(el('p', 'none', 'まだ勝ったモンスターはいません。'));
  const show = m => {
    V.mon = m.id; D.innerHTML = ''; D.scrollTop = 0; const s = seen(m), w = won(m), i = MONS.indexOf(m), h = el('div', 'dh', `${face(i, s ? 'big' : 'big un')}<div><small>No.${String(i + 1).padStart(3, '0')}</small><b>${s ? m.en : '？？？'}</b><span>${s ? m.ja : 'まだ見つけていません'}</span></div>`); if (s) h.append(btn(ic('spk'), 'spk', () => tts.say(w ? `${m.en}. ${m.line}` : m.en, S.opts.rate))); D.append(h);
    if (s) D.append(el('div', 'ds', `<div><b>${m.type}</b>${m.typeEn}</div><div><b>${m.lv}</b>レベル</div><div><b>${D0[m.id].n}</b>勝った数</div>`)); D.append(el('h4', '', s ? 'すみか' : '見つけるヒント'), el('p', 'dn', `${m.region === 'main' ? '大陸' : 'ことのは島'}の${place(m)}${m.place === 'city' ? 'の城壁の外' : ''}`));
    if (w) { D.append(el('h4', '', '説明'), el('p', 'de', `${m.line}<br><small>${m.lineJa}</small>`), el('h4', '', '弱点'), el('p', 'dn', `<i class="el" style="background:${EL[m.weak][1]}">${EL[m.weak][0]}</i>`), el('h4', '', '落とすもの')); const c = el('div', 'dcs'); for (const k of new Set([m.drop, 'wisp'])) c.append(el('div', 'dc', `${icon(k)}<span>${ITEMS[k][0]}</span>`)); D.append(c); } else if (s) D.append(el('p', 'note', '勝つと、説明と弱点がわかります。'));
    for (const k in cards) cards[k].classList.toggle('on', k === m.id);
  };
  for (const m of L) { const x = btn(`${face(MONS.indexOf(m))}<span>${seen(m) ? m.ja : '？？？'}</span>${won(m) ? '<i>✓</i>' : ''}`, 'dk' + (seen(m) ? '' : ' un'), () => show(m)); x.dataset.k = m.id; cards[m.id] = x; g.append(x); }
  b.append(top, el('div', 'dx')); b.lastChild.append(left, D); if (L.length) show(L.find(m => m.id === V.mon) || L[0]); cards[V.mon]?.scrollIntoView({ block: 'nearest' });
}
