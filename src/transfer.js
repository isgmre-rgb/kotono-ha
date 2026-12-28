// 記録の引き継ぎ。スマホとパソコンの間で、記録をファイルで書き出し・読み込みする。
// FMT 2: ツムギ島（6.3）から。6.2 は島の装備や章を知らないので、読み込まずに「新しい版に」と知らせる
// 読み込む前の記録は必ず別に残す（KEEP 個まで）。残せなかったときは、読み込みを中止する
import { el, btn, toast, choose } from './ui.js';
const APP = 'kotonoha-island', FMT = 2, KEEP = 5, MAX = 4e6, N = () => window.Native;
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sum = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; return h.toString(16); };
const when = t => t ? new Date(t).toLocaleString('ja-JP', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '日時の記録なし';
export const pack = (json, t = Date.now()) => JSON.stringify({ app: APP, fmt: FMT, at: t, sum: sum(json), save: json });
// ファイルの中身を確かめて、記録(object)を返す。だめなときは、理由の文を投げる
export function unpack(text, base) {
  const bad = m => { throw new Error(m); }; let f, s; if (text.length > MAX) bad('ファイルが大きすぎます。別のファイルを選んでいないか確かめてください。');
  try { f = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { bad('記録のファイルとして読めませんでした。別のファイルか、途中で切れたファイルのようです。'); }
  if (f?.app !== APP || typeof f.save !== 'string') bad('このゲームの記録のファイルではありません。'); if (!(f.fmt <= FMT)) bad('新しい版のゲームで書き出した記録です。先に、このゲームを新しい版にしてください。');
  if (sum(f.save) !== f.sum) bad('ファイルがこわれています。もう一度、書き出してください。'); try { s = JSON.parse(f.save); } catch { bad('ファイルがこわれています。もう一度、書き出してください。'); }
  const kind = x => Array.isArray(x) ? 'a' : x === null ? 'n' : typeof x; if (kind(s) !== 'object') bad('ファイルがこわれています。もう一度、書き出してください。');
  for (const k of ['name', 'words', 'items', 'coins', 'hp', 'main', 'opts', 'pos', 'levels', 'jobs', 'tools']) if (kind(s[k]) !== kind(base[k])) bad('記録の中身が足りません。もう一度、書き出してください。');
  if (s.pos.length !== 2 || !s.pos.every(Number.isFinite) || !s.levels.length || !Number.isFinite(s.coins)) bad('記録の中身が正しくありません。もう一度、書き出してください。'); s.name = s.name.replace(/[<>&"']/g, '').slice(0, 8) || base.name; return s;
}
const kept = () => { try { const l = JSON.parse((N()?.kept ? N().kept() : localStorage.getItem('kotonoha-kept')) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
const keep = l => { const j = JSON.stringify(l); try { N()?.keep ? N().keep(j) : localStorage.setItem('kotonoha-kept', j); } catch { return false; } return (N()?.kept ? N().kept() : localStorage.getItem('kotonoha-kept')) === j; };
// ファイルを選ぶ・保存する画面。返事は window.onFile(結果, 中身) で届く
let wait = null; window.onFile = (r, text) => { const w = wait; wait = null; if (!w) return false; w([r, text]); return true; };
const ask = f => new Promise(r => { wait?.(['no']); wait = r; f(); });
const saveFile = (name, text) => N()?.saveFile ? ask(() => N().saveFile(name, text)) : (() => { const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return ['ok']; })();
const openFile = () => N()?.openFile ? ask(() => N().openFile()) : ask(() => { const i = el('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => window.onFile('ok', await i.files[0].text()); i.oncancel = () => window.onFile('no'); i.click(); });

// g: { store, fresh, info(記録) => [行...] }
export function transfer(g) {
  const note = t => choose(`<span class="tfn">${esc(t)}</span>`, [['とじる', 1]]), box = (h, s) => `<div class="tfb"><b>${h}</b>${g.info(s).map(x => `<span>${esc(x)}</span>`).join('')}<small>${when(s.at)}</small></div>`;
  const swap = (s, why) => { // いまの記録を残してから入れかえる。どの段階で失敗しても、いまの記録はそのまま
    const now = g.store.raw(), json = JSON.stringify(s); if (now) { const l = kept().filter(x => x.s !== now && x.s !== json); if (!keep([{ t: Date.now(), s: now }, ...l].slice(0, KEEP))) return note('いまの記録の控えを残せなかったので、中止しました。いまの記録はそのままです。端末の空き容量を確かめてください。'); }
    g.store.hold = true; g.store.put(json); if (g.store.raw() !== json) { if (now) g.store.put(now); g.store.hold = false; return note('記録を書きこめなかったので、中止しました。端末の空き容量を確かめてください。'); }
    try { sessionStorage.setItem('kotonoha-msg', why); } catch { } location.reload();
  };
  const T = {
    async save() { g.store.save(); const j = g.store.raw(); if (!j) return note('まだ記録がありません。'); const d = new Date(), p = n => String(n).padStart(2, '0'); const [r] = await saveFile(`kotonoha-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`, pack(j)); if (r === 'ok') toast('記録を書き出しました', 3500); else if (r === 'err') await note('ファイルを書き出せませんでした。別の場所を選んで、もう一度お試しください。'); },
    async load() {
      g.store.save(); const [r, text] = await openFile(); if (r === 'err') return note('ファイルを開けませんでした。もう一度お試しください。'); if (r !== 'ok') return; let s; try { s = unpack(text, g.fresh()); } catch (e) { return note(e.message + ' いまの記録はそのままです。'); }
      const now = g.store.load(); if (now) s.opts = { ...s.opts, q: now.opts?.q ?? s.opts.q }; // 画質は端末に合わせたまま
      const old = now && now.at && s.at && now.at > s.at; if (await choose(`この記録を読み込みますか？<div class="tf">${now ? box('いまの記録', now) + '<i>→</i>' : ''}${box('読み込む記録', s)}</div>${old ? '<span class="tfw">いまの記録のほうが新しいです</span>' : ''}${now ? '<span class="tfn">いまの記録は控えに残り、あとで「前の記録にもどす」でもどせます</span>' : ''}`, [['読み込む', true], ['やめる', false]]) === true) return swap(s, '記録を読み込みました');
    },
    async back() { const l = kept().map(x => { try { return { ...x, o: JSON.parse(x.s) }; } catch { return null; } }).filter(Boolean); if (!l.length) return; const i = await choose('どの記録にもどしますか？<br><span class="tfn">いまの記録も控えに残ります</span>', [...l.map((x, i) => [`${g.info(x.o).map(esc).join('　')}<small>${when(x.o.at || x.t)}</small>`, i]), ['やめる', null]]); if (typeof i === 'number') return swap(l[i].o, '前の記録にもどしました'); },
    has: () => kept().length > 0,
    row(b) { const r = el('div', 'set', '<b>記録の引き継ぎ</b>'), s = el('div', 'tabs'); s.append(btn('書き出す', '', T.save), btn('読み込む', '', T.load)); if (T.has()) s.append(btn('前の記録にもどす', '', T.back)); r.append(s); b.append(r, el('p', 'note', '「書き出す」で作ったファイルを、もう一方の端末で「読み込む」と、スマホとパソコンで続きから遊べます。Google ドライブなどに置くと、受けわたしが簡単です。')); },
    greet() { try { const m = sessionStorage.getItem('kotonoha-msg'); if (m) { sessionStorage.removeItem('kotonoha-msg'); toast(m, 4000); } } catch { } },
  }; return T;
}
