import { build } from 'esbuild'; import fs from 'fs'; import zlib from 'zlib';
const out = process.argv[2] || 'www', pop = process.argv[3] !== 'real'; // node build.mjs www real で、前の半リアルな見た目 fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: ['src/game.js'], bundle: true, minify: true, outfile: out + '/game.js', target: 'chrome80', define: { LOOK_POP: String(pop) }, logLevel: 'warning', format: 'iife', loader: { '.bin': 'binary', '.webp': 'dataurl' } });
fs.copyFileSync(pop ? 'src/main_map_pop.js' : 'src/main_map.js', out + '/main_map.js'); fs.copyFileSync('src/tex.js', out + '/tex.js'); fs.copyFileSync('src/index.html', out + '/index.html');
fs.copyFileSync('src/style.css', out + '/style.css');
// モンスターは1種類ずつ別のファイルにして、近づいたときだけ読み込む
fs.mkdirSync(out + '/mon', { recursive: true }); for (const f of fs.readdirSync('src/monsters')) if (f.endsWith('.glb')) { const id = f.slice(0, -4); fs.writeFileSync(`${out}/mon/${id}.js`, `MONBIN.${id}="${zlib.gzipSync(fs.readFileSync('src/monsters/' + f), { level: 9 }).toString('base64')}"`); }
