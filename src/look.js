// 見た目の切り替え。true: 丸っこくて明るい見た目 / false: 5.8 までの半リアルな見た目（消さずに残してある）
// 前の見た目で作るとき: node build.mjs www real
export const POP = typeof LOOK_POP === 'undefined' ? true : LOOK_POP;
// ヒビキ島の建物とルッコの形。true: 6.1で組みなおした形（isle2.js） / false: 5.9の形（node build.mjs www pop59）
export const NEW = POP && (typeof LOOK_NEW === 'undefined' ? true : LOOK_NEW);
