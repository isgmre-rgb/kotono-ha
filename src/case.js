// 探偵手帳と推理のしくみ。証言と証拠を集め、うその証言をくずし、最後に推理を話す。表は data5.js
import * as T from 'three'; import { B, M } from './geo.js'; import { signTex, signBoard } from './sign.js'; import { $, el, ic, btn, toast, banner, dialog, choose, wait } from './ui.js'; import { shuffle } from './srs.js'; import { audio } from './audio.js';
import { CARD, HEAR, PROBE, OPEN, LIES, ASK, RANK, SUSPECTS, CHAT5, WAIT5, MAIN5 } from './data5.js';
const HP = 5, MISS = { en: 'Hmm. Those two things do not fit together.', ja: 'うーん。その二つは、食いちがっていないよ。', ex: 'normal' };
// g: ゲーム本体から借りるもの (S, NPC, npcs, hero, H, panel, talkCam, advance, mstep, next, snap)
export function makeCase(g) {
  const C = () => g.S.case ||= { c: [], n: [], miss: 0, q: 0, hp: HP, lies: [] }, nm = id => `${g.NPC[id][0]} <small>${g.NPC[id][1]}</small>`;
  const start = MAIN5.findIndex(m => m.k === 'sleuth'), solved = MAIN5.findIndex(m => m.k === 'deduce'); let base = 0;
  const at = () => g.S?.mq ? g.S.mq.i - base : -1, on = () => at() >= start && at() <= solved, here = () => at() >= 0;
  const say = (id, lines) => { const c = g.npcs[id]; if (c) { g.talkCam(c.root.position); c.lookY = Math.atan2(g.hero.root.position.x - c.root.position.x, g.hero.root.position.z - c.root.position.z); g.face(c.root.position); } return dialog(g.S, nm(id), lines, c); };
  function add(ids) { const c = C(), f = ids.filter(k => !c.c.includes(k)); c.c.push(...f); c.n = f; if (f.length) { audio.fx('get'); toast(`${ic('book', '#ffce4a')} 手帳に${f.length}つ書きとめた`); } }
  // ---------- 手帳の画面。pick があれば、カードを選べる
  let tab = 'w'; const words = k => { const L = g.S.opts.lang; return `${L !== 'ja' ? `<p>${CARD[k].en}</p>` : ''}${L !== 'en' ? `<small>${CARD[k].ja}</small>` : ''}`; };
  function book(b, re, pick) {
    const c = C(), t = el('div', 'tabs'); [['w', '証言'], ['e', '証拠'], ['m', '見取り図']].forEach(([k, n]) => t.append(btn(n, tab === k ? 'on' : '', () => { tab = k; re(); })));
    if (pick) { const o = btn(`これを示す ${pick.sel.length}/${pick.n}`, 'show', () => pick.ok()); o.disabled = pick.sel.length !== pick.n; t.append(el('span', 'sp'), o); } b.append(t);
    if (tab === 'm') { b.append(plan()); return; }
    const card = k => { const q = CARD[k], h = (q.w ? '' : `<b>${q.t[0]} <i>${q.t[1]}</i></b>`) + words(k) + (c.lies.includes(k) ? '<em class="lie">うそだった</em>' : c.n.includes(k) ? '<em>new</em>' : ''); if (!pick) return el('div', 'clue', h); return btn(h, 'clue' + (pick.sel.includes(k) ? ' on' : ''), () => { const i = pick.sel.indexOf(k); if (i >= 0) pick.sel.splice(i, 1); else { if (pick.sel.length >= pick.n) pick.sel.shift(); pick.sel.push(k); } re(); }); };
    if (tab === 'e') { const w = el('div', 'clues'), L = c.c.filter(k => !CARD[k].w); L.forEach(k => w.append(card(k))); if (!L.length) w.append(el('p', 'none', 'まだ証拠がありません。山荘のまわりの、光っている場所を調べましょう。')); b.append(w); return; }
    let any = 0; for (const id of SUSPECTS) { const L = c.c.filter(k => CARD[k].w === id); if (!L.length) continue; any = 1; b.append(el('h3', 'sh', nm(id))); const w = el('div', 'clues'); L.forEach(k => w.append(card(k))); b.append(w); } if (!any) b.append(el('p', 'none', 'まだ証言がありません。山荘にいる6人と話しましょう。'));
  }
  // 山荘の見取り図。上が北
  function plan() { const X = x => (x + 56) * 11, Y = z => (z + 131) * 11, r = (x, z, w, h, c, ja, en) => `<rect x="${X(x) - w / 2}" y="${Y(z) - h / 2}" width="${w}" height="${h}" rx="6" fill="${c}"/><text x="${X(x)}" y="${Y(z) - 2}">${ja}</text><text class="s" x="${X(x)}" y="${Y(z) + 14}">${en}</text>`, m = (x, z, c, ja) => `<circle cx="${X(x)}" cy="${Y(z)}" r="8" fill="#fff" stroke="${c}" stroke-width="4"/><text class="k" x="${X(x)}" y="${Y(z) + 25}">${ja}</text>`; return el('div', 'plan', `<svg viewBox="0 0 430 290"><rect width="430" height="290" rx="10" fill="#e6eef5"/>${r(-41, -124.5, 104, 58, '#c0564f', '本館', 'Lodge')}${r(-43.5, -112.5, 92, 48, '#5f6fae', '倉庫', 'Storehouse')}${r(-27, -124, 92, 46, '#5b86c4', '松の小屋', 'Pine Cabin')}${r(-27, -116, 100, 44, '#c98a34', 'こはくの小屋', 'Amber Cabin')}${m(-30, -109.6, '#d84a4a', '赤いマフラーの雪だるま')}</svg><p>松の小屋にはオデット、こはくの小屋にはモードとジョリーが泊まっている。本館にはグレタ、ユーリ、ギャレットがいる。</p>`); }
  const present = (title, n) => { const sel = []; let r = null; tab = 'w'; return g.panel(title, (b, h, close, re) => book(b, re, { sel, n, ok: () => { r = [...sel]; close(); } }), 'case').then(() => r); };
  const good = (r, sets) => sets.some(s => s.length === r.length && s.every(k => r.includes(k)));
  // ---------- 聞きこみと、調べもの
  const need = id => { const m = g.mstep(); return m?.k === 'sleuth' && m.hear.includes(id) && !(g.S.mq.got || []).includes(id); };
  async function got(k) { const m = g.mstep(), q = g.S.mq; (q.got ||= []).push(k); q.n = q.got.length; if (q.n >= m.n) { audio.fx('ok'); g.advance(); if (m.done) banner('手がかりがそろった', m.done); g.next(); } }
  async function hear(id) { const h = HEAR[id]; await say(id, [h.a, ...h.c.map(k => ({ ...CARD[k], ex: 'normal' }))]); add(h.c); await got(id); }
  async function probe(k) {
    if (k === 'open') { const c = C(); await dialog(g.S, '雪だるま <small>The Snowman</small>', OPEN); audio.fx('bell'); c.found = 1; banner('銀の鈴を見つけた！', 'You found the silver bell'); await wait(1800); await got(k); return; }
    const q = CARD[k]; await dialog(g.S, `${q.t[0]} <small>${q.t[1]}</small>`, [q]); add([k]); await got(k);
  }
  // 光らせる場所
  const spots = () => { const m = g.mstep(); return m?.k === 'sleuth' ? m.probe.filter(k => !(g.S.mq.got || []).includes(k)).map(k => ({ id: k, x: PROBE[k][0], z: PROBE[k][1] })) : []; };
  // ---------- うそを見つける。true: ここで会話が終わった、false: ふつうの会話へ
  const doubting = id => g.mstep()?.k === 'doubt' && SUSPECTS.includes(id) && !C().lies.includes(LIES[id]?.f);
  async function doubt(id) {
    const c = C(), v = await choose(g.NPC[id][0], [['うそをつきつける <small>point out a lie</small>', 1], ['証言をもう一度聞く <small>listen again</small>', 2], ['ふつうに話す <small>just talk</small>', 3], ['やめる <small>bye</small>', 0]]);
    if (v === 3) return false; if (v === 2) { await say(id, HEAR[id].c.map(k => ({ ...CARD[k], ex: 'normal' }))); return true; } if (v !== 1 && v !== true) return true;
    const L = g.S.opts.lang, k = await choose('どの証言が、うそだと思う？', [...HEAR[id].c.map(k => [`<span class="rp">${L === 'ja' ? CARD[k].ja : CARD[k].en}</span>${L === 'both' ? `<small class="rp">${CARD[k].ja}</small>` : ''}`, k]), ['やめる <small>never mind</small>', 0]]); if (!k) return true;
    const r = await present('それがうそだとわかる手がかりは？', 1); if (!r) return true; const X = LIES[id];
    if (!X || k !== X.f || !X.by.includes(r[0])) { c.miss++; audio.fx('no'); await say(id, [X && k === X.f ? { en: 'Is that all? That does not prove anything.', ja: 'それだけ？ それでは、何の証明にもなっていないよ。', ex: 'angry' } : MISS]); if (c.miss % 3 === 0) toast('同じ時刻や同じ場所の話を、別の人の証言や証拠とくらべてみよう', 4600); return true; }
    audio.fx('crit'); banner('うそを見ぬいた！', 'You found the lie'); await wait(900); c.lies.push(k); await say(id, X.l); await say(id, X.c.map(k => ({ ...CARD[k], ex: 'normal' }))); add(X.c); const m = g.mstep(); g.S.mq.n = c.lies.length; if (c.lies.length >= m.n) { g.advance(); await wait(300); g.next(); } return true;
  }
  // ---------- 推理を話す。全員を集めて、ひとつずつ答える
  const RING = { greta: [-33.2, -112], yuri: [-34.9, -113], garrett: [-36.6, -113.1], odette: [-38.1, -112.2], maud: [-38.9, -110.6], jory: [-32.4, -110.3] };
  async function gather() { $('#fade').classList.add('on'); await wait(450); const p = g.hero.root.position; p.set(-35.6, g.H(-35.6, -109.8), -109.8); for (const id in RING) { const c = g.npcs[id] || g.mk(id), [x, z] = RING[id]; c.root.position.set(x, g.H(x, z), z); c.home = c.lookY = c.root.rotation.y = Math.atan2(p.x - x, p.z - z); } g.talkCam(g.npcs.greta.root.position); g.snap(); await wait(200); $('#fade').classList.remove('on'); }
  function part() { for (const id in RING) { const c = g.npcs[id], N = g.NPC[id]; if (!c) continue; c.root.position.set(N[2], g.H(N[2], N[3]), N[3]); c.home = c.root.rotation.y = N[4]; c.lookY = c.home; c.talking = false; } }
  async function deduce() {
    const c = C(); await say('greta', [{ en: 'Are you ready? I will call everyone together.', ja: '準備はいい？ みんなを集めるわね。', ex: 'normal' }]); if (!await choose('推理を話す？', [['始める <small>begin</small>', true], ['手帳を読み直す <small>not yet</small>', false]])) return false;
    await gather(); try {
      if (c.hp <= 0) c.hp = HP; if (!c.q) banner('推理の時間', 'Time to solve the case'); await wait(800);
      while (c.q < ASK.length) {
        const A = ASK[c.q]; await say(A.who, [{ en: A.q, ja: A.qja, ex: 'normal' }]); const O = shuffle(A.o.map((o, i) => [o, i])); let miss = 0;
        for (;;) {
          const L = g.S.opts.lang, v = await choose(`<span class="trust">信用 ${'●'.repeat(c.hp)}${'○'.repeat(HP - c.hp)}</span><span class="rq">${L === 'ja' ? A.qja : A.q}</span>`, [...O.map(([o, i]) => [`<span class="rp">${L === 'ja' ? o[1] : o[0]}</span>${L === 'both' ? `<small class="rp">${o[1]}</small>` : ''}`, i]), ...(miss ? [['ヒントを聞く <small>hint</small>', 'h']] : [])]);
          if (v === 'h') { c.miss++; await say('greta', [{ ...A.hint, ex: 'smile' }]); continue; } const i = v === true ? 0 : v; let bad;
          if (i) bad = [A.o[i][2]]; else { const r = await present(A.n > 1 ? `その証明になる手がかりを${A.n}つ選ぼう` : 'その証明になる手がかりを選ぼう', A.n); if (!r) continue; if (good(r, A.ok)) break; bad = [{ en: 'I like your idea, but that does not prove it.', ja: '考えは、いい線だと思う。でも、それでは証明にならない。', ex: 'normal' }]; }
          audio.fx('no'); c.miss++; c.hp--; miss++; await say(A.who, bad);
          if (c.hp <= 0) { await say('greta', [{ en: 'Everyone is tired. Let us take a break. Read your notebook, and come back.', ja: 'みんな、疲れてきたみたい。少し休みましょう。手帳を読み直して、また来てね。', ex: 'sad' }]); toast('ここまでの推理は、残っている。続きから話せる', 4200); return false; }
        }
        audio.fx('crit'); c.q++; await say(A.who, A.yes);
      }
      await say('odette', g.mstep().l); const R = RANK.find(r => c.miss <= r[0]); c.rank = R[1]; g.S.coins += R[3]; audio.fx('level'); banner(`事件解決！　${R[1]}`, `${R[2]}　まちがい${c.miss}回　+${R[3]}コイン`); await wait(2600); return true;
    } finally { part(); }
  }
  // ---------- 雪の上の足あと、ランタン、建物の名札、夜の雪
  let G = null, snow = null; function props(root) {
    G = new T.Group(); root.add(G); const g1 = new T.CircleGeometry(.13, 10).rotateX(-Math.PI / 2).scale(.72, 1, 1.35), P = []; const line = (pts, side) => { let s = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], d = Math.hypot(bx - ax, bz - az), r = Math.atan2(bx - ax, bz - az); for (let u = 0; u < d; u += .52) { s ^= 1; const o = (s ? .13 : -.13) + side; P.push([ax + (bx - ax) * u / d + Math.cos(r) * o, az + (bz - az) * u / d - Math.sin(r) * o, r]); } } };
    line([[-28.3, -121.2], [-38.9, -121]], 0); const w = [[-39.2, -120.8], [-38.3, -116.8], [-40.3, -111.9]]; line(w, .4); line([...w].reverse(), .4);
    const m = new T.InstancedMesh(g1, new T.MeshStandardMaterial({ color: '#8fa9c4', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), P.length), q = new T.Quaternion(), n = new T.Vector3(), up = new T.Vector3(0, 1, 0), y = new T.Quaternion(), one = new T.Vector3(1, 1, 1), mt = new T.Matrix4(); P.forEach(([x, z, r], i) => { n.set(g.H(x - .3, z) - g.H(x + .3, z), .6, g.H(x, z - .3) - g.H(x, z + .3)).normalize(); q.setFromUnitVectors(up, n).multiply(y.setFromAxisAngle(up, r)); m.setMatrixAt(i, mt.compose(new T.Vector3(x, g.H(x, z) + .03, z), q, one)); }); m.receiveShadow = true; m.frustumCulled = false; G.add(m);
    const lx = -29.1, lz = -109.1, b = new B(); b.cyl(.17, .19, .06, '#54505e', { p: [0, .03, 0] }, 10).cyl(.13, .13, .26, '#fff0c4', { p: [0, .19, 0] }, 10).cone(.2, .16, '#54505e', { p: [0, .4, 0] }, 10).ball(.1, '#d8503f', { p: [.42, .05, .2], s: [1, .6, 1.4] }, 10).ball(.045, '#d8503f', { p: [.52, .06, .14] }, 8); for (let i = 0; i < 4; i++) b.cyl(.012, .012, .26, '#54505e', { p: [Math.cos(i * 1.57 + .78) * .15, .19, Math.sin(i * 1.57 + .78) * .15] }, 5); const o = b.mesh(M.prop); o.castShadow = true; o.position.set(lx, g.H(lx, lz), lz); G.add(o);
    for (const [ja, en, x, z, r] of [['本館', 'Main Lodge', -37.3, -122.3, .5], ['倉庫', 'Storehouse', -39.6, -109.8, 1.0], ['松の小屋', 'Pine Cabin', -30.6, -122.2, -.4], ['こはくの小屋', 'Amber Cabin', -32.1, -115.9, -1.0]]) { const s = signBoard(signTex(ja, en, 1)); s.scale.setScalar(.72); s.position.set(x, g.H(x, z), z); s.rotation.y = r; G.add(s); }
    const N = 420, a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set([(Math.random() - .5) * 34, Math.random() * 14, (Math.random() - .5) * 34], i * 3); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(a, 3)); snow = new T.Points(sg, new T.PointsMaterial({ size: .17, map: g.dot(), transparent: true, depthWrite: false, color: '#ffffff', opacity: .9, fog: false })); snow.frustumCulled = false; root.add(snow);
  }
  function tick(dt, root) {
    const p = g.hero.root.position, near = root && Math.hypot(p.x + 36, p.z + 116) < 75; if (near && here() && !G) props(root); if (!G) return; const i = at(); G.visible = !!near && here() && i <= solved + 1; snow.visible = !!near && i > solved + 1; if (!snow.visible) return;
    const a = snow.geometry.attributes.position; for (let k = 0; k < a.count; k++) { let y = a.getY(k) - dt * (1.1 + k % 5 * .14); if (y < -1) y += 14; a.setY(k, y); a.setX(k, a.getX(k) + Math.sin(k + y * .6) * dt * .35); } a.needsUpdate = true; snow.position.copy(p);
  }
  return { set base(v) { base = v; }, get C() { return g.S.case; }, on, here, need, hear, probe, spots, doubting, doubt, deduce, book, tick, chat: id => CHAT5[id] ? (at() <= solved ? WAIT5 : CHAT5)[id] : null, chapter: () => at() >= start && at() <= solved + 1 };
}
