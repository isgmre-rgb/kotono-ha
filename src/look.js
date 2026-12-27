// 見た目の切り替え。true: 丸っこくて明るい見た目 / false: 5.8 までの半リアルな見た目（消さずに残してある）
// 前の見た目で作るとき: node build.mjs www real
export const POP = typeof LOOK_POP === 'undefined' ? true : LOOK_POP;
