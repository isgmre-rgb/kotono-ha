// パソコンのキーボードとマウス。スマホの操作はこのファイルでは変えない
import { $, el, btn, ui } from './ui.js';
export const PC = /pc$/.test(location.hash) || matchMedia('(hover:hover) and (pointer:fine)').matches; // 末尾が #pc なら、いつでもパソコン用の表示
export const KEYS = [['W A S D / 矢印', '歩く'], ['マウスをドラッグ', '視点を変える'], ['ホイール', '視点の遠さ'], ['E / Space / Enter', '話す・調べる・次へ'], ['1 2 3 …', '答えや選択肢をえらぶ'], ['文字キー', 'つづりの問題に答える（Tabでヒント）'], ['Enter / BackSpace', '詠唱をとなえる / 1語もどす'], ['V', '発音をもう一度きく'], ['H / F', '戦いで回復する / にげる'], ['M / B / Esc', '地図 / もちもの / メニュー（もう一度押すと閉じる）'], ['R / Q', '走る・歩く / ルッコに乗る'], ['F11', '全画面']];
const MOVE = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'arrowup', ArrowLeft: 'arrowleft', ArrowDown: 'arrowdown', ArrowRight: 'arrowright' };
const live = s => { const e = $(s); return e && !e.hidden ? e : null; }, hit = b => { if (b && !b.disabled) { b.click(); return true; } };
export function setupPC({ inp, act, locked, zoom }) {
  if (PC) { document.documentElement.classList.add('pc'); for (const [s, k] of [['#warpb', 'M'], ['#bagb', 'B'], ['#menub', 'Esc'], ['#runb', 'R'], ['#ride', 'Q'], ['#act', 'E'], ['#flee', 'F'], ['#heal', 'H']]) $(s).dataset.pckey = k; }
  // 続けて速く打った文字も落とさない（ボタンは 90ms より短い連打を無視するため、順番に送る）
  const typed = []; let ty = 0; const type = c => { typed.push(c); if (!ty) step(); }, step = () => { const c = typed.shift(), t = live('#quiz')?.querySelector('.tiles'); if (!c || !t || live('#quiz').querySelector('.next')) { typed.length = 0; ty = 0; return; } hit([...t.children].find(b => !b.disabled && b.textContent.toLowerCase() === c)); ty = setTimeout(step, 100); };
  const key = e => {
    const c = e.code, ok = c === 'Enter' || c === 'NumpadEnter' || c === 'Space' || c === 'KeyE', n = /^(Digit|Numpad)[1-9]$/.test(c) ? +c.slice(-1) - 1 : -1, foc = document.activeElement, own = foc && foc !== document.body && foc.matches('button,summary') && foc.matches(':focus-visible') && c !== 'KeyE'; let m;
    if (m = live('#pick')) { const b = [...m.querySelectorAll('.pbtn')]; if (n >= 0) return hit(b[n]); if (c === 'Escape') return hit(b.find(x => /^(やめる|もどる)/.test(x.textContent))); if (c === 'ArrowDown' || c === 'ArrowUp') { const on = b.filter(x => !x.disabled), i = on.indexOf(foc); on[(i < 0 ? (c === 'ArrowDown' ? 0 : on.length - 1) : i + (c === 'ArrowDown' ? 1 : on.length - 1)) % on.length]?.focus({ focusVisible: true }); return true; } return; }
    if (m = live('#panel')) { if (c === 'Escape' || c === 'KeyM' || c === 'KeyB') { ui.close?.(); return true; } if (n >= 0) return hit(m.querySelectorAll('.mtabs button')[n]); if (MOVE[c] === 's' || c === 'ArrowDown' || MOVE[c] === 'w' || c === 'ArrowUp') { const y = c === 'KeyS' || c === 'ArrowDown' ? 90 : -90; for (const x of m.querySelectorAll('.body,.body *')) if (x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)) { x.scrollTop += y; break; } return true; } return; }
    if (m = live('#dlg')) { if ((ok || c === 'Escape') && !e.repeat) m.click(); else if (c === 'KeyV') hit(m.querySelector('.dspk')); return true; }
    if (m = live('#quiz')) {
      if (e.repeat) return true; const nx = m.querySelector('.next'); if (nx) { if (ok) hit(nx); else if (c === 'KeyV') hit(m.querySelector('.card .spk')); return true; }
      if (m.querySelector('.tiles')) { if (/^Key[A-Z]$/.test(c)) type(e.key.length === 1 ? e.key.toLowerCase() : c.slice(3).toLowerCase()); else if (e.key === '-' || e.key === "'") type(e.key); else if (c === 'Tab') hit(m.querySelector('.hint')); return true; }
      if (n >= 0) { hit((m.querySelector('.opts') || m.querySelector('.runes'))?.children[n]); return true; }
      if (c === 'Backspace') { hit([...m.querySelectorAll('.line .rune.on')].pop()); return true; } if (c === 'Enter' || c === 'NumpadEnter') { if (own) return; hit(m.querySelector('.cast')); return true; }
      if (c === 'KeyV') { hit(m.querySelector('.listen,.qh .spk')); return true; } if (c === 'KeyH' && live('#heal')) return hit($('#heal')); if (c === 'KeyF' && live('#flee')) return hit($('#flee')); return !own;
    }
    if (live('#title')) { if (ok && !own) return hit($('#tbtn .main')); return; } if (live('#make')) { if (c === 'Escape') return window.onBack(); return; }
    if (locked() || e.repeat) return c === 'Tab' || c === 'Space';
    if (ok) { act(); return true; } if (c === 'Escape' || c === 'Tab') { hit($('#menub')); return true; }
    const b = { KeyM: '#warpb', KeyB: '#bagb', KeyI: '#bagb', KeyR: '#runb', KeyQ: '#ride' }[c]; if (b) { if (live(b)) hit($(b)); return true; }
  };
  addEventListener('keydown', e => { if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return; if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); return; } if (MOVE[e.code]) inp.keys[MOVE[e.code]] = 1; if (key(e)) e.preventDefault(); });
  addEventListener('keyup', e => { if (MOVE[e.code]) delete inp.keys[MOVE[e.code]]; });
  addEventListener('blur', () => { inp.keys = {}; }); // 別の窓に切りかえたとき、歩き続けないように
  addEventListener('click', e => { if (e.detail && document.activeElement?.tagName === 'BUTTON') document.activeElement.blur(); }); // マウスで押したボタンが、次の Enter や Space でまた押されないように
  $('#pad').addEventListener('wheel', e => { if (!locked()) zoom(Math.sign(e.deltaY)); }, { passive: true });
}
// 設定の画面に足す、操作の一覧と、アプリのときだけの項目
export function pcSettings(b, re) {
  if (!PC) return; const N = window.Native;
  if (N?.full) { const r = el('div', 'set', '<b>画面</b>'), s = el('div', 'tabs'), f = N.isFull(); [['ウィンドウ', false], ['全画面', true]].forEach(([l, v]) => s.append(btn(l, f === v ? 'on' : '', () => { N.full(v); re(); }))); s.append(btn('ゲームを終了', '', () => N.quit())); r.append(s); b.append(r); }
  b.append(el('h3', 'sh', 'キーボードとマウス'), el('div', 'keys', KEYS.map(([k, t]) => `<div><kbd>${k}</kbd><span>${t}</span></div>`).join('')));
}
