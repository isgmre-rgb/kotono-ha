// 物語の人を絵本風の体で作るための表。色・背・道具は cast.js や data2.js の元の設定から取り、ここには体に合わせる服や髪だけを書く。
import * as T from 'three';
import { BODIES, lighten, PT, readParts } from './folk.js';
import raw from './npc.bin';
Object.assign(PT, readParts(raw)); // きのこの帽子、マント、胸当てつき前掛け、ターバン
const BIB = 'bib', CAPE = 'cape', PLATE = 'plate';
// id: [年代, 体の服, 髪, 帽子, ひげ, 小物, 重ね着, ほかの指定]
const LOOK = {
  maron: ['M', 'robe', 'long', 0, 'longbeard', [], [], { c: { c: '#f0c860' } }], bram: ['m', 'tunic', 'spiky', 0, 'beard', [], [], { leg: 'l_boot' }], dotta: ['f', 'overall', 'tails', 'helmet', 0, ['kerchief']], nerin: ['f', 'skirt', 'long', 'straw', 0, ['scarf'], [], { c: { c: '#4f86c6' } }],
  kayle: ['f', 'jacket', 'pony', 0, 0, [], [PLATE, CAPE], { leg: 'l_boot' }], poppo: ['m', 'sweater', 'bowl', 'chef', 0, ['kerchief', 'apron'], [], { c: { b: '#ffffff', a: '#f3e6cc' } }], lulu: ['f', 'dress', 'bob', 'bow', 0, []], gant: ['m', 'tee', 'buzz', 0, 'beard', [], [BIB], { leg: 'l_boot' }],
  mio: ['f', 'robe', 'long', 'wizard', 0, []], toto: ['b', 'tee', 'spiky', 0, 0, [], [], { leg: 'l_short', freckle: true }],
  cap1: ['m', 'coat', 'side', 'captain', 'beard', ['tie'], [], { leg: 'l_boot', grey: 1 }], aria: ['f', 'robe', 'bob', 0, 0, ['scarf']], vance: ['m', 'vest', 'quiff', 0, 'stache', ['bow'], [CAPE], { c: { a: '#f2e9dc', c: '#7a2f45' } }], cedric: ['M', 'vest', 'bald', 0, 'longbeard', [], [BIB], { c: { a: '#efe2cc', c: '#6b4b3a' } }],
  mina: ['f', 'dress', 'tails', 'chef', 0, []], rocco: ['m', 'tee', 'buzz', 0, 'stache', ['apron'], [], { c: { b: '#4a6a3a' } }], elsa: ['f', 'dress', 'wavy', 0, 0, ['shawl'], [], { c: { b: '#e8b8c8', c: '#e8b8c8' } }], hugo: ['m', 'tee', 'curly', 0, 'goatee', [], [BIB], { leg: 'l_trouser' }], fiona: ['f', 'dress', 'pony', 'flower', 0, []],
  sophie: ['f', 'jacket', 'part', 0, 0, ['tie'], [], { c: { c: '#ffe58a' } }], leo: ['m', 'sweater', 'side', 'beret', 0, ['scarf'], [], { c: { hat: '#5b86c4' } }], vera: ['f', 'robe', 'wavy', 'turban', 0, ['shawl'], [], { c: { c: '#ffd25e', hat: '#5a3f9a' } }], noah: ['m', 'coat', 'side', 0, 0, ['tie'], [], { c: { c: '#4f9f9a', b: '#7fc4c0' } }],
  bruno: ['m', 'jacket', 'side', 0, 'goatee', [], [PLATE, CAPE], { leg: 'l_boot' }], kit: ['b', 'jacket', 'spiky', 'captain', 0, ['kerchief'], [], { leg: 'l_short', c: { c: '#ffd25e' } }], marco: ['m', 'tee', 'topknot', 0, 'stache', ['kerchief'], [], { leg: 'l_boot' }], isla: ['f', 'overall', 'tails', 0, 0, ['kerchief'], [], { c: { c: '#ffffff', p: '#3f6f8a' } }],
  ben: ['M', 'overall', 'side', 'straw', 'beard', ['kerchief']], rosa: ['f', 'overall', 'braids', 'straw', 0, ['kerchief']], emil: ['m', 'vest', 'topknot', 0, 0, ['satchel'], [], { c: { a: '#cfe0a0', c: '#6a4a8a' } }], nana: ['F', 'dress', 'buns', 0, 0, ['shawl'], [], { c: { c: '#8fb0d8' } }], bea: ['f', 'overall', 'bob', 'sun', 0, ['kerchief'], [], { c: { p: '#4a3b46', c: '#ffffff' } }], paul: ['m', 'sweater', 'bowl', 'beret', 0, ['scarf', 'apron'], [], { c: { hat: '#5b86c4', b: '#e8dcc8' } }],
  sylva: ['f', 'tunic', 'pony', 'leaf', 0, [], [CAPE], { leg: 'l_boot' }], morel: ['M', 'robe', 'bowl', 'mush', 'goatee', ['satchel'], [], { c: { hat: '#d9563f', band: '#fff8ec' } }], greta: ['f', 'dress', 'sidebraid', 0, 0, ['kerchief'], [], { c: { c: '#ffffff', b: '#f2e4cf' } }], yuri: ['m', 'jacket', 'spiky', 0, 0, ['scarf', 'pack'], [], { leg: 'l_boot' }],
  zahra: ['f', 'robe', 'long', 'turban', 0, ['scarf'], [], { c: { hat: '#7a3f8a' } }], omar: ['m', 'coat', 'buzz', 'helmet', 'stache', ['satchel'], [], { c: { a: '#d8bd84' } }], coral: ['g', 'child', 'tails', 'sun', 0, []], finn: ['M', 'vest', 'side', 'straw', 'longbeard', [], [], { leg: 'l_boot', c: { a: '#e8dcc0', c: '#5f7a4a' } }], noel: ['m', 'robe', 'long', 0, 0, ['scarf'], [CAPE]],
  brynn: ['f', 'tee', 'pony', 0, 0, ['kerchief'], [BIB], { leg: 'l_boot', c: { c: '#d8a030' } }],
};
LOOK.cap2 = LOOK.cap3 = LOOK.cap4 = LOOK.cap1;
const HATC = { chef: '#fbf4e6', straw: '#e9c46a', sun: '#f3dfa8', helmet: '#e8b13a', captain: '#f7f2e4', wizard: '#4a4b9c', bow: '#e8604f', flower: '#ffffff', mush: '#d9563f' }, BANDC = { captain: '#34466b', wizard: '#ffd25e', leaf: '#7cc04b', flower: '#6fa84f', helmet: '#6b4326', chef: '#fffaf0' };
const mix = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
function person(id, o) {
  const [age, body, hair, hat, beard, acc, over = [], ex = {}] = LOOK[id], B = BODIES[body], kid = age === 'b' || age === 'g', old = age === 'M' || age === 'F', fem = 'fgF'.includes(age), skin = o.skin || '#f9d9be', h0 = o.h || 1, scarf = o.scarf || o.trim;
  const c = { skin, cheek: mix(skin, '#e2604e', .36), eye: mix(o.eye, '#241a1c', .68), white: '#ffffff', hair: o.hair, mouth: '#a8433c', a: o.top, b: o.trim, c: scarf, d: '#7a4a2a', p: o.pants || '#5b4a57', shoe: '#7a4f34', sole: '#3f2a20', hat: HATC[hat] || o.trim, band: BANDC[hat] || scarf, metal: '#e8b84a', brow: lighten(o.hair, old || ex.grey ? -.35 : -.25), ...ex.c };
  if (hair === 'tails' && !hat) c.band = scarf;
  const look = { body, arm: B.arm, leg: ex.leg || B.legs[0], hair, hat: hat || null, beard: beard || null, glasses: !!o.glasses, eyes: 'eyes', lash: fem && !kid, mouth: ['mouth', 'mouth2', 'mouth3'][id.charCodeAt(1) % 3], brow: fem || kid ? 'brows' : 'brow2', freckle: !!ex.freckle, acc, over, oc: { cape: { gear: o.cape, geart: lighten(o.cape || '#888888', -.3) }, bib: { gear: o.apron || '#7a4f34', geart: lighten(o.apron || '#7a4f34', -.35) }, plate: { gear: '#cfd8e4', geart: '#e6b84a' } },
    h: kid ? (B.kid ? 1 : .8) : 1.02 + (h0 - 1) * .75 - (fem ? .02 : 0), w: 1 + ((o.w || 1) - 1) * 1.3 + (fem || kid ? 0 : .03), hd: kid ? (B.kid ? 1 : 1.18) : .97, stoop: age === 'M' && id !== 'ben' ? .06 : 0, ew: 1, eh: .98, eyU: 0, kid, old, c };
  return { id: 'p_' + id, age, en: id, job: '', line: ' ', o: { acc }, look, tool: o.tool };
}
// 元の設定の表を、絵本風の人の表に置きかえる (主人公と、はじめから絵本風の人はそのまま)
export function storyfy(cast) { for (const k in cast) if (k !== 'hero' && !cast[k].line) cast[k] = person(k, cast[k]); return cast; }
