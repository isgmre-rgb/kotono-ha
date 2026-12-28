// 宿屋と商人の表と、値段の計算。画面は game.js
import { ITEMS, RECIPES } from './data.js'; import { CRAFT } from './data2.js';
const l = (en, ja, ex) => ({ en, ja, ex });
// ---------- 宿屋。npc は人の id、resident は住人の英名。at は人の立つ場所と向き、sign は看板、w は起きる場所。price は [泊まるだけ, 食事つき]
export const INNS = {
  kotonoha: { npc: 'holly', reg: 'island', ja: '宿屋 こもれび', en: 'Sunbeam Inn', price: [15, 40], meal: ['きのこのパン包み', 'mushrooms baked in bread'], at: [8.3, 8.8, -2.2], sign: [9.7, 6.7, -2.2], w: [7.0, 7.6],
    hi: l('Welcome to the Sunbeam Inn! You look a little tired.', '宿屋「こもれび」へようこそ！ 少しおつかれのようですね。', 'happy') },
  meridia: { npc: 'otto', reg: 'main', ja: '港の宿 かもめ亭', en: 'The Seagull Inn', price: [30, 75], meal: ['港のチャウダー', 'harbor chowder'], at: [13.0, 102.3, -2.77], sign: [10.2, 103.6, -2.77], w: [12.2, 100.4],
    hi: l('Come in, come in! From the top floor you can see every ship.', 'さあ、入った入った！ 最上階からは、船が全部見えますよ。', 'happy') },
  mimosa: { resident: 'Mimosa', reg: 'main', ja: '花の宿 ミモザ', en: 'The Mimosa Inn', price: [30, 75], meal: ['花の蜜のパンケーキ', 'pancakes with flower honey'], at: [-123.2, 27.6, 1.4], sign: [-123.4, 30.6, 1.4], w: [-121.4, 27.9],
    hi: l('Would you like a room for tonight?', '今夜のお部屋は、いかがですか？', 'smile') },
  snowbell: { npc: 'greta', reg: 'main', ja: '白嶺の山荘', en: 'Snowbell Lodge', price: [50, 120], meal: ['とろけるチーズなべ', 'melted cheese pot'], sign: [-30.9, -112.6, .2], w: [-33.4, -111.9],
    hi: l('Come in before you freeze! The fire is warm, and so is the soup.', '凍える前に入って！ 暖炉もスープも、あつあつよ。', 'happy') },
  hibiki: { resident: 'Yuzu', reg: 'isle', ja: '湯の宿 ゆのか', en: 'Yunoka, the Hot Spring Inn', price: [100, 220], meal: ['温泉たまごの釜めし', 'rice pot with a hot spring egg'], at: [42.3, -17.6, .5], sign: [39.4, -15.6, .5], w: [42.9, -15.8],
    hi: l('A hot bath, a soft bed, and no worries. Shall I prepare a room?', '熱いお湯に、ふかふかのふとん。心配ごとはなし。お部屋を用意しましょうか？', 'smile') },
  tsumugi: { resident: 'Itsuko', reg: 'tsumu', ja: '糸車亭', en: 'The Spinning Wheel Inn', price: [130, 280], meal: ['水路のクリームシチュー', 'canal town cream stew'], at: [-11.6, 73.6, 1.57], sign: [-11.8, 78.6, 1.57], w: [-9.6, 75.6],
    hi: l('Welcome! We say hello very well here. Would you like a room?', 'いらっしゃいませ！ うちは「こんにちは」が得意な宿です。お泊まりになりますか？', 'happy') },
};
// 泊まったあとの調子。hp は増える最大HP、n は続く戦いの数
export const REST = [{ hp: 15, n: 3 }, { hp: 30, n: 5 }], WAKEUP = [['朝', 'morning', .3], ['夕方', 'evening', .72], ['夜', 'night', .86]], CHORES = 5, REVIEW = 3;
export const INNKEEPERS = { holly: ['宿屋のホリー', 'Holly the Innkeeper', ...INNS.kotonoha.at, 'island'], otto: ['かもめ亭のオットー', 'Otto the Innkeeper', ...INNS.meridia.at, 'main'] };
export const INNCAST = { holly: { id: 'k1021', age: 'f', en: 'Holly', job: '', line: ' ', o: { body: 'dress', hair: 'buns', acc: ['apron'] } }, otto: { id: 'k1031', age: 'M', en: 'Otto', job: '', line: ' ', o: { body: 'vest', beard: 'stache', hair: 'side', acc: ['apron'] } } };
export const INNCHAT = { holly: ['Clean sheets smell like sunshine. That is our secret.', '洗いたてのシーツは、お日さまのにおい。それがうちのひみつです。'], otto: ['Sailors tell big stories at dinner. I believe about half of them.', '船乗りは、夕食のときに大きな話をする。信じるのは、半分くらいですな。'] };
// ---------- 商人。goods は売り物、likes は2割高く買い取るもの、cap は1日に買える数、hats は帽子も売る
export const SHOPS = {
  lulu: { ja: 'ルルの道具屋', en: "Lulu's Shop", goods: ['tea', 'timber', 'ore', 'wisp'], likes: ['toy', 'candle', 'lantern', 'rope', 'vase', 'compass'], hats: 1 },
  rocco: { ja: '八百屋ロッコの市場', en: "Rocco's Market", goods: ['corn', 'wheat', 'grape', 'herb', 'milk', 'wool', 'feather', 'sand', 'ore', 'pine', 'clay'], likes: ['corn', 'grape', 'berry', 'mushroom', 'apple', 'mango', 'coconut'] },
  isla: { ja: '魚市場のアイラ', en: "Isla's Fish Market", goods: ['sardine', 'trout', 'salmon', 'shell', 'seaweed'], likes: ['sardine', 'trout', 'salmon', 'tuna', 'seaweed', 'shell'] },
  mina: { ja: 'ミナのパン屋', en: "Mina's Bakery", goods: ['bread', 'sandwich', 'cake', 'flour'], likes: ['wheat', 'flour', 'milk', 'honey', 'berry', 'jam', 'egg'] },
  elsa: { ja: 'エルザの仕立て屋', en: "Elsa's Tailor Shop", goods: ['wool', 'cloth', 'feather'], likes: ['wool', 'cloth', 'scarf', 'feather', 'ring', 'necklace'], hats: 1 },
  fiona: { ja: 'フィオナの花屋', en: "Fiona's Flowers", goods: ['lavender', 'moonflower', 'honey'], likes: ['lavender', 'moonflower', 'vase', 'perfume'] },
  noah: { ja: 'ノアの薬局', en: "Doctor Noah's Pharmacy", goods: ['tea', 'medicine', 'candy'], likes: ['herb', 'moonflower', 'lavender', 'medicine', 'cactus'] },
  zahra: { ja: 'ザフラの隊商', en: "Zahra's Caravan", goods: ['gold', 'silver', 'amber', 'crystal', 'ink'], likes: ['ring', 'necklace', 'glass', 'perfume', 'compass', 'coconut', 'cactus'], cap: 3, rare: 1 },
  zuri: { ja: '市場長ズーリの店', en: "Zuri's Market Stall", goods: ['mango', 'bamboo', 'rice', 'egg', 'curry'], likes: ['mango', 'bamboo', 'coral', 'fan', 'flute', 'onigiri', 'curry'] },
  nui: { ja: 'ヌイの製本屋', en: "Nui's Bindery", goods: ['washi', 'silk', 'flax', 'indigo', 'tart', 'ink'], likes: ['washi', 'linen', 'ribbon', 'silk', 'storybook', 'book', 'glassrose'] },
};
const MADE = new Set([...RECIPES, ...CRAFT].map(r => r[0]).concat('egg')), mix = (a, s) => { let h = a * 2654435761 >>> 0; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; return Math.imul(h, 2246822519) >>> 0; };
export const DEALN = 5; // 特売で買える数（1日）
export const dealOf = (id, day, out = () => false) => { const G = SHOPS[id].goods.filter(k => k !== 'tea'), g = G.filter(k => !out(k)), l = g.length ? g : G; return l[mix(day, id) % l.length]; }; // out: 品切れの品
// 今日の高値。1日に1つ、どの店でも5割高く売れる。買い占めて転売できないよう、店の仕入れ値より必ず安い
const HOT = ['timber', 'apple', 'herb', 'ore', 'trout', 'wisp', 'wheat', 'corn', 'berry', 'wool', 'shell', 'sardine', 'honey', 'mushroom', 'lavender', 'clay', 'feather', 'pine', 'coconut', 'cactus'];
export const hotOf = day => HOT[mix(day, 'hot') % HOT.length];
const up = x => Math.max(1, Math.round(x));
export const priceOf = (id, k, deal) => up((k === 'tea' ? 20 : ITEMS[k][2] * (SHOPS[id].rare ? 5 : MADE.has(k) ? 3 : 4)) * (deal ? .7 : 1));
export const sellOf = (id, k, day) => up(ITEMS[k][2] * (hotOf(day) === k ? 1.5 : SHOPS[id].likes.includes(k) ? 1.2 : 1));
export const soldBy = k => Object.entries(SHOPS).filter(([, s]) => s.goods.includes(k)).map(([id, s]) => `${s.ja}で買う（${priceOf(id, k)}コイン）`);
