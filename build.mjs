import { build } from 'esbuild'; import fs from 'fs'; import zlib from 'zlib';
const out = process.argv[2] || 'www', pop = process.argv[3] !== 'real'; // 見た目: 何もつけないと最新、real で5.8までの半リアル、pop59 で5.9のヒビキ島の建物とルッコ、volc65 で6.4までの火山 fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: ['src/game.js'], bundle: true, minify: true, outfile: out + '/game.js', target: 'chrome80', define: { LOOK_POP: String(pop), LOOK_NEW: String(process.argv[3] !== 'pop59'), LOOK_VOLC: String(process.argv[3] !== 'volc65') }, logLevel: 'warning', format: 'iife', loader: { '.bin': 'binary', '.webp': 'dataurl' } });
fs.copyFileSync(pop ? 'src/main_map_pop.js' : 'src/main_map.js', out + '/main_map.js'); fs.copyFileSync('src/tex.js', out + '/tex.js'); fs.copyFileSync('src/index.html', out + '/index.html');
fs.copyFileSync('src/style.css', out + '/style.css');
// モンスターは1種類ずつ別のファイルにして、近づいたときだけ読み込む
fs.mkdirSync(out + '/mon', { recursive: true }); for (const f of fs.readdirSync('src/monsters')) if (f.endsWith('.glb')) { const id = f.slice(0, -4); fs.writeFileSync(`${out}/mon/${id}.js`, `MONBIN.${id}="${zlib.gzipSync(fs.readFileSync('src/monsters/' + f), { level: 9 }).toString('base64')}"`); }
