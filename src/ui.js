import { POS } from './words.js'; import { audio, tts } from './audio.js';
export const $ = s => document.querySelector(s);
export const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const I = { lens: '<path d="M10 2a8 8 0 1 0 4.700 14.500l5 5 2.300-2.300-5-5A8 8 0 0 0 10 2zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>', dex: '<path d="M6 1.500h14v17H7a1.500 1.500 0 0 0 0 3h13V23H6.500A3.500 3.500 0 0 1 3 19.500v-15a3 3 0 0 1 3-3z"/><path d="M12.500 5l1.500 3 3.300.4-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.4z" fill="#fff8e9"/>', heart: '<path d="M12 21C5 15 2 11.6 2 8a5.2 5.2 0 0 1 10-2 5.2 5.2 0 0 1 10 2c0 3.600-3 7-10 13z"/>', coin: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#b97a12" stroke-width="2"/>', book: '<path d="M3 4c4-1.500 6.500-.8 9 1 2.500-1.800 5-2.500 9-1v15c-4-1.300-6.500-.6-9 1.200C9.500 18.400 7 17.700 3 19z"/><path d="M12 5v15" stroke="#fff8e9" stroke-width="1.600"/>', bag: '<path d="M8 8V6a4 4 0 0 1 8 0v2h3l1.500 13h-17L5 8zm2 0h4V6a2 2 0 0 0-4 0z"/>', map: '<path d="M2 5l7-2.500 6 2.500 7-2.500V19l-7 2.500L9 19l-7 2.500z"/><path d="M9 3v16M15 5v16" stroke="#fff8e9" stroke-width="1.500"/>', shirt: '<path d="M8 3l4 2.500L16 3l6 4-2.500 5L17 11v10H7V11l-2.500 1L2 7z"/>', gear: '<path d="M10 1.500h4l.6 3 2.400 1.300 2.900-1 2 3.400-2.300 2v2.600l2.300 2-2 3.400-2.900-1-2.400 1.300-.6 3h-4l-.6-3L7 17.200l-2.900 1-2-3.400 2.300-2v-2.600l-2.300-2 2-3.400 2.900 1 2.400-1.300z"/><circle cx="12" cy="11.500" r="3.300" fill="#fff8e9"/>', spk: '<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', star: '<path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.400L12 18.100l-6.500 3.600 1.400-7.400L1.500 9.200l7.300-.9z"/>', menu: '<path d="M3 5h18v3H3zM3 10.500h18v3H3zM3 16h18v3H3z"/>', x: '<path d="M5 2.500L12 9.500l7-7L21.500 5l-7 7 7 7-2.500 2.500-7-7-7 7L2.500 19l7-7-7-7z"/>' };
export const ic = (n, c = 'currentColor') => `<svg class="ic" viewBox="0 0 24 24" fill="${c}">${I[n]}</svg>`;
export const ui = { cur: null };
export const say1 = (w, S) => S.opts.tts && tts.say(w, S.opts.rate);
let lastTap = 0; export const btn = (h, c, f) => { const b = el('button', c, h); b.onclick = e => { e.stopPropagation(); const n = performance.now(); if (n - lastTap < 90 && !window.TEST) return; lastTap = n; audio.fx('tap'); f(e); }; return b; };
export function toast(h, ms = 2300) { const t = el('div', 'toast', h); $('#toasts').append(t); setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 400); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); }
export function banner(big, small) { document.querySelectorAll('.banner').forEach(x => x.remove()); const b = el('div', 'banner', `<b>${big}</b><span>${small || ''}</span>`); $('#fxl').append(b); setTimeout(() => b.remove(), 2900); }
const wait = ms => new Promise(r => setTimeout(r, window.TEST ? 1 : ms)); export { wait };
export const mark = w => w.ex.replace(new RegExp('\\b' + w.form + '\\b'), `<em>${w.form}</em>`);
// ---------- dialogue
export function dialog(S, name, lines, who) {
  lines = lines.map(l => ({ ...l, en: l.en.replace('{n}', S.name), ja: l.ja.replace('{n}', S.name) }));
  return new Promise(res => {
    const D = $('#dlg'); let i = -1, typing; D.hidden = false; D.innerHTML = ''; const box = el('div', 'dbox'), nm = el('div', 'dname', name), en = el('p', 'den'), ja = el('p', 'dja'), sp = btn(ic('spk'), 'dspk', () => tts.say(lines[i].en, S.opts.rate)); box.append(nm, en, ja, sp, el('i', 'dnext')); D.append(box);
    const go = () => {
      if (typing) { clearInterval(typing); typing = 0; en.textContent = lines[i].en; ja.style.opacity = 1; if (who) who.talking = false; return; }
      if (++i >= lines.length) { D.hidden = true; ui.next = null; if (who) who.talking = false; return res(); }
      const l = lines[i]; if (who && l.ex) who.emote(l.ex, 9); if (who) who.talking = true; ja.textContent = S.opts.lang === 'en' ? '' : l.ja; ja.style.opacity = S.opts.lang === 'both' ? 0 : 1; en.hidden = S.opts.lang === 'ja'; en.textContent = '';
      if (S.opts.lang !== 'ja') say1(l.en, S); let k = 0; typing = setInterval(() => { k += 1; en.textContent = l.en.slice(0, k); if (k >= l.en.length) { clearInterval(typing); typing = 0; ja.style.opacity = 1; if (who) who.talking = false; } }, 24);
    };
    ui.next = go; D.onclick = () => { audio.fx('tap'); go(); }; go();
  });
}
export function choose(title, opts, limit) {
  return new Promise(res0 => { let tm; const res = v => { clearInterval(tm); res0(v); }; const m = $('#pick'); m.hidden = false; m.innerHTML = ''; const b = el('div', 'pbox', title ? `<h3>${title}</h3>` : ''); opts.forEach(([h, v, dis]) => { const x = btn(h, 'pbtn', () => { m.hidden = true; ui.pick = null; res(v); }); x.disabled = !!dis; b.append(x); }); if (limit) { const w = el('div', 'tbar', '<i></i>'); b.prepend(w); let left = limit; tm = setInterval(() => { if (document.hidden) return; left -= .1; w.firstChild.style.transform = `scaleX(${Math.max(0, left / limit)})`; w.classList.toggle('low', left < limit * .3); if (left <= 0) { m.hidden = true; ui.pick = null; res('late'); } }, 100); } m.append(b); ui.pick = v => { m.hidden = true; ui.pick = null; res(v); }; });
}
// ---------- question panels
const card = (w, S) => { const c = el('div', 'card', `<div class="cw"><b>${w.w}</b><i>${POS[w.pos]}</i><span>${w.ja}</span></div><p>${mark(w)}</p><small>${w.exja}</small>`); c.querySelector('.cw').append(btn(ic('spk'), 'spk', () => tts.say(w.ex, S.opts.rate))); return c; };
export function quiz(S, q, o = {}) {
  return new Promise(async res => {
    const P = $('#quiz'), w = q.w; P.hidden = false; P.innerHTML = ''; P.className = 'q-' + q.type; const t0 = performance.now(); let done = false, tm;
    const head = el('div', 'qh'), bar = el('div', 'tbar', '<i></i>'); P.append(bar, head);
    const finish = async (ok, extra) => {
      if (done) return; done = true; head.classList.remove('gone'); clearInterval(tm); bar.remove(); const dt = (performance.now() - t0) / 1000; audio.fx(ok ? (dt < o.crit ? 'crit' : 'ok') : 'no'); o.onAnswer?.(ok, dt);
      if (q.type !== 'chant') say1(w.w, S); extra?.();
      if (ok) { if (q.type !== 'en' && q.type !== 'listen') head.innerHTML = `<b class="big">${w.w}</b><span>${w.ja}</span>`; await wait(q.type === 'chant' ? 1900 : 780); }
      else { const c = card(w, S), n = btn('つぎへ', 'next', () => { ui.after?.(); }); c.append(n); P.classList.add('miss'); P.append(c); await new Promise(r => { ui.after = r; }); ui.after = null; }
      P.hidden = true; ui.cur = null; res({ ok, dt });
    };
    if (q.opts) {
      const isEn = q.type === 'ja' || q.type === 'cloze'; const rep = btn(ic('spk'), 'spk', () => tts.say(w.w, S.opts.rate));
      if (q.type === 'en') { head.append(el('b', 'big', w.w), el('i', 'pos', POS[w.pos]), rep); say1(w.w, S); }
      if (q.type === 'ja') head.append(el('b', 'big ja', w.ja), el('i', 'pos', POS[w.pos]));
      if (q.type === 'listen') { const L = btn(ic('spk') + '<span>もう一度きく</span>', 'listen', () => tts.say(w.w, S.opts.rate * .85)); head.append(L); setTimeout(() => tts.say(w.w, S.opts.rate), 250); }
      if (q.type === 'cloze') { head.append(el('b', 'sent', w.cloze.replace('_____', '<u></u>')), el('small', '', w.exja)); }
      const g = el('div', 'opts'); q.opts.forEach(x => { const b = btn(isEn ? (q.type === 'cloze' ? x.w : x.w) : x.ja, isEn ? 'en' : '', () => { if (done) return; const ok = x === w; b.classList.add(ok ? 'good' : 'bad'); finish(ok, () => { if (q.type === 'listen') head.innerHTML = `<b class="big">${w.w}</b><i class="pos">${POS[w.pos]}</i>`; [...g.children].forEach((k, i) => { if (q.opts[i] === w) k.classList.add('good'); else k.classList.add('dim'); }); }); }); g.append(b); }); P.append(g); const BT = [...g.children]; if (o.charge) P.classList.add('charge'); if (o.fade) setTimeout(() => { if (!done) head.classList.add('gone'); }, o.fade * 1000); if (o.swap) setTimeout(() => { if (!done) { g.classList.add('sw'); setTimeout(() => { if (!done) g.append(...[...g.children].sort(() => Math.random() - .5)); g.classList.remove('sw'); }, 180); } }, Math.min(2200, (o.time || 6) * 380));
      ui.cur = { q, ans: good => { const i = q.opts.findIndex(x => (x === w) === good); BT[i].onclick({ stopPropagation() { } }); } };
    }
    if (q.type === 'spell') {
      head.append(el('b', 'big ja', w.ja), el('i', 'pos', POS[w.pos])); const L = w.w.split(''), slots = el('div', 'slots'), tl = el('div', 'tiles'); let k = 0, miss = 0, hint = 0; L.forEach(() => slots.append(el('i'))); const ord = L.map((c, i) => [c, i, Math.random()]).sort((a, b) => a[2] - b[2]);
      const put = c => { slots.children[k].textContent = c; slots.children[k].className = 'on'; k++; audio.fx('rune', k); if (k === L.length) finish(miss < 3 && hint < 2); };
      ord.forEach(([c]) => { const b = btn(c, 'tile', () => { if (done) return; if (c === L[k]) { b.disabled = true; put(c); } else { miss++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); audio.fx('no'); if (miss >= 3) finish(false); } }); tl.append(b); });
      const hb = btn('ヒント', 'hint', () => { if (done) return; hint++; const b = [...tl.children].find(x => !x.disabled && x.textContent === L[k]); b.disabled = true; put(L[k]); }); head.append(hb); P.append(slots, tl);
      ui.cur = { q, ans: async good => { while (!done) { const b = [...tl.children].find(x => !x.disabled && (x.textContent === L[k]) === good) || [...tl.children].find(x => !x.disabled); b.onclick({ stopPropagation() { } }); } } };
    }
    if (q.type === 'chant') {
      head.append(el('b', 'chant-ja', w.exja), el('small', 'key', `<em>${w.w}</em> ${w.ja}`)); const line = el('div', 'line'), tl = el('div', 'runes'); const put = []; let tries = 0;
      const go = btn('となえる', 'cast', () => { if (done || put.length < q.tiles.length) return; const ok = put.every((t, i) => t.t === q.toks[i + 1]); if (ok) { line.classList.add('win'); o.onCast?.(1); tts.say(w.ex, S.opts.rate); return finish(true); } tries++; if (tries >= 2) { return finish(false); } audio.fx('no'); let n = 0; while (put[n].t === q.toks[n + 1]) n++; toast(`${n ? n + 1 + '語目' : '2語目'}からちがうみたい。もう一度！`.replace(/^\d+語目/, `${n + 2}語目`)); put.splice(n); draw(); });
      const draw = () => { line.innerHTML = ''; line.append(el('span', 'fix', q.toks[0])); put.forEach((t, i) => line.append(btn(t.t, 'rune on', () => { if (done) return; put.splice(i, 1); draw(); }))); for (let i = put.length; i < q.tiles.length; i++) line.append(el('span', 'hole')); line.append(el('span', 'fix', q.end)); [...tl.children].forEach((b, i) => { b.disabled = put.includes(q.tiles[i]); }); go.disabled = put.length < q.tiles.length; o.onRune?.(put.length, q.tiles.length); };
      q.tiles.forEach(t => tl.append(btn(t.t, 'rune', () => { if (done || put.includes(t)) return; put.push(t); audio.fx('rune', put.length); draw(); }))); const row = el('div', 'crow'); row.append(tl, go); P.append(line, row); draw();
      ui.cur = { q, ans: good => { for (let r = 0; r < (good ? 1 : 2); r++) { put.length = 0; const a = q.toks.slice(1); if (!good) a.reverse(); for (const t of a) put.push(q.tiles.find(x => x.t === t && !put.includes(x))); draw(); go.onclick({ stopPropagation() { } }); if (done) break; } } };
    }
    if (o.time) { let left = o.time; const I = bar.firstChild; tm = setInterval(() => { if (document.hidden || ui.paused) return; left -= .1; I.style.transform = `scaleX(${Math.max(0, left / o.time)})`; bar.classList.toggle('low', left < o.time * .3); if (left <= 0) { left = o.time; o.onTimeout?.(); } }, 100); } else bar.style.visibility = 'hidden';
    ui.stop = () => { if (done) return; done = true; clearInterval(tm); P.hidden = true; ui.cur = null; res({ stop: true }); };
  });
}
