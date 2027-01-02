// 意味の近い単語の表 src/syn.js を作る。英語の辞書 WordNet（npm の wordnet-db）の置き場所を渡す
// node tools/gen_syn.mjs <wordnet-db/dict のフォルダー>
import fs from 'fs'; import { WORDS, BYW } from '../src/words.js';
const dir = process.argv[2], P = { v: 'verb', n: 'noun', a: 'adj', r: 'adv' }, near = {};
const add = (a, b) => { if (a !== b && BYW[a].pos === BYW[b].pos) { (near[a] ||= new Set()).add(b); (near[b] ||= new Set()).add(a); } };
for (const p in P) {
  const mine = new Set(WORDS.filter(w => w.pos === p).map(w => w.w)), syn = {}, of = {};
  for (const l of fs.readFileSync(`${dir}/data.${P[p]}`, 'utf8').split('\n')) { if (!/^\d{8} /.test(l)) continue; const f = l.split('|')[0].trim().split(' '), n = parseInt(f[3], 16), ws = []; for (let i = 0; i < n; i++) ws.push(f[4 + i * 2].replace(/\(.*/, '').toLowerCase()); const q = 4 + n * 2, c = +f[q], ptr = []; for (let i = 0; i < c; i++) ptr.push(f.slice(q + 1 + i * 4, q + 5 + i * 4)); syn[f[0]] = { ws: ws.filter(w => mine.has(w)), up: ptr.filter(x => '@&$^'.includes(x[0]) && x[3] === '0000' && (x[0] !== '@' || p === 'v')).map(x => x[1]) }; }
  for (const k in syn) { const s = syn[k]; for (const a of s.ws) { for (const b of s.ws) add(a, b); for (const u of s.up) for (const b of syn[u]?.ws || []) add(a, b); } if (p === 'a') for (const u of s.up) (of[u] ||= []).push(...s.ws); }
  for (const u in of) for (const a of of[u]) for (const b of of[u]) add(a, b); // 同じ形容詞の仲間どうし
}
const L = Object.keys(near).sort().map(a => [a, [...near[a]].filter(b => b > a).sort()]).filter(x => x[1].length);
fs.writeFileSync(new URL('../src/syn.js', import.meta.url), '// tools/gen_syn.mjs で作った、意味の近い単語の表（WordNet 3.1, Princeton University より）。1行目の単語と、そのあとの単語が近い\nexport const NEAR = `' + L.map(x => x[0] + ' ' + x[1].join(' ')).join('\n') + '`;\n');
console.log('words', WORDS.length, 'pairs', L.reduce((n, x) => n + x[1].length, 0));
