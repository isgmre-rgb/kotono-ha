// 見た目の切り替え。true: 丸っこくて明るい見た目 / false: 5.8 までの半リアルな見た目（消さずに残してある）
// 前の見た目で作るとき: node build.mjs www real
export const POP = typeof LOOK_POP === 'undefined' ? true : LOOK_POP;
// ヒビキ島の建物とルッコの形。true: 6.1で組みなおした形（isle2.js） / false: 5.9の形（node build.mjs www pop59）
export const NEW = POP && (typeof LOOK_NEW === 'undefined' ? true : LOOK_NEW);
// ヒビキ島の火山「こだま山」の形。true: volcano.js の形 / false: 6.4までの形（node build.mjs www volc65）
export const VOLC = NEW && (typeof LOOK_VOLC === 'undefined' ? true : LOOK_VOLC);
// パソコンの画質「最高」。起動したときの設定で決め、島や人の形まで細かく作る（切りかえるときは、ゲームを読みこみなおす）
export const HD = (() => { try { if (/hd0/.test(location.hash)) return false; if (/hd1/.test(location.hash)) return true; if (!(/pc/.test(location.hash) || matchMedia('(hover:hover) and (pointer:fine)').matches)) return false; const j = window.Native ? Native.load() : localStorage.getItem('kotonoha'); return !!j && JSON.parse(j).opts?.q === 2; } catch { return false; } })();
