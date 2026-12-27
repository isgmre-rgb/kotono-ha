import { build } from 'esbuild'; import fs from 'fs';
const out = process.argv[2] || 'www'; fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: ['src/game.js'], bundle: true, minify: true, outfile: out + '/game.js', target: 'chrome80', logLevel: 'warning', format: 'iife', loader: { '.bin': 'binary' } });
fs.copyFileSync('src/main_map.js', out + '/main_map.js'); fs.copyFileSync('src/tex.js', out + '/tex.js'); fs.copyFileSync('src/index.html', out + '/index.html');
fs.copyFileSync('src/style.css', out + '/style.css');
