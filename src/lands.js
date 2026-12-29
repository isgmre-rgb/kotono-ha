// 大陸の名所の地形: 夕焼け渓谷の台地とアーチ、白嶺の岩山、鏡の湖の滝の崖、白砂の浜の岬と海の岩
// 高さ(landTop, peakH)は地形の表にも入るので、当たり判定と見た目が合う
import * as T from 'three';
import { noise, fbm, ss } from './geo.js'; import { HD } from './look.js';
import { Rock, Butte, rockArch, skin, ridge, tone, PALS } from './rock.js';
const lerp = T.MathUtils.lerp, clamp = T.MathUtils.clamp, C = T.Color, TAU = Math.PI * 2;
// ---------- 夕焼け渓谷 / 湖 / 浜
const RED = { pal: 'red', y: 2.7 }, MOSS = { pal: 'moss', cap: '#9cc27c', bh: .9, y: 1.5, tal: .25 }, LIME = { pal: 'lime', cap: '#a9c983', bh: .8, y: -3, tal: .3 };
export const BUTTES = [
  [158, 40, 7, 13, { tier: .62 }], [172, 56, 8.6, 18, { tier: .5 }], [120, 84, 6, 10.5, { tier: .55 }], [150, 98, 7.4, 15, { tier: .7 }], [183, 101, 6.6, 12.5], [132, 34, 4.8, 9.5], [171, 74.5, 2.6, 8.5, { pin: .3 }], [174, 34, 5.6, 16, { tier: .66 }], [139, 25, 4.4, 11, { pin: .24 }], [159, 107, 4.4, 9], [128, 97, 4, 7.5, { pin: .22 }], [186, 78, 4.6, 10.5], [147, 32, 2.2, 7, { pin: .34 }],
].map(([x, z, r, h, o], i) => new Butte({ ...RED, x, z, r, h, s: i * 1.37 + 2, ...o })).concat([
  [67, -39, 5.2, 9.5], [75.5, -34, 4.6, 7.5], [59.5, -44.5, 4.2, 6.2], [72, -46, 6, 11], [80.5, -43, 4.4, 8],
].map(([x, z, r, h, o], i) => new Butte({ ...MOSS, x, z, r, h, s: i * 2.1 + 40, wob: .26, ...o })), [
  [-130, 146, 5.4, 11], [-137, 138, 4.6, 9.5], [-124, 157, 3.6, 9], [-113, 173, 2.6, 10], [-108, 179, 1.7, 7.5], [-77, 171, 3.2, 11.5], [-70, 165, 2, 7.5], [-71.5, 174, 1.4, 6],
].map(([x, z, r, h, o], i) => new Butte({ ...LIME, x, z, r, h, s: i * 1.9 + 70, wob: .24, sea: i > 2, ...o })));
const HOOD = [[137, 44, 1, 5.4], [139.6, 42.6, .8, 4.2], [135.6, 41.6, .7, 3.3], [161.5, 93.5, 1.1, 6], [164.4, 95, .8, 4.4], [109, 78, .9, 4.6], [111.2, 80, .7, 3.4], [178, 88, 1, 5]];
const cell = {}; for (const b of BUTTES) if (!b.sea) { const q = b.max * 1.12; for (let i = Math.floor((b.x - q) / 20); i <= Math.floor((b.x + q) / 20); i++) for (let j = Math.floor((b.z - q) / 20); j <= Math.floor((b.z + q) / 20); j++) (cell[i + ',' + j] ??= []).push(b); }
export function landTop(x, z, h) { const L = cell[Math.floor(x / 20) + ',' + Math.floor(z / 20)]; if (L) for (const b of L) h = b.top(x, z, h); return h; }
// ---------- 白嶺の岩山。[x, z, 高さ, 広さ, たね]
const PEAKS = [[-54, -169, 47, 36, 1], [-86, -150, 31, 27, 2], [-18, -164, 34, 29, 3], [-70, -164, 33, 24, 4], [-36, -161, 34, 22, 5], [-101, -135, 17, 18, 6], [2, -153, 17, 17, 7]];
export function peakH(x, z) { if (z > -128 || x < -128 || x > 26) return -9; let a = 0, y = 0; for (const [px, pz, H, R, s] of PEAKS) { const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz) + (noise(x * .11 + s, z * .11) - .5) * 5; if (d > R) continue; const c = dx / (d || 1), n = dz / (d || 1), t = 1 - Math.max(0, d) / R, am = ss(0, .22, t) * ss(1, .72, t); let q = H * t ** 1.32; q += am * ((ridge(c * 2.2 + s * 9 + d * .03, n * 2.2 + s) - .45) * 11 + (ridge(c * 5 + s * 4, n * 5 + d * .06) - .5) * 4.4); if (q > y) { a = y; y = q; } else if (q > a) a = q; } if (y <= 0) return -9; const k = clamp(1 - (y - a) / 4, 0, 1); y += k * k * .8; y += am2(x, z, y) + 6; return y; }
const am2 = (x, z, y) => { const q = ss(8, 20, y), k = y / 2.6 + noise(x * .07, z * .07) * 3, f = k - Math.floor(k); return q * ((ss(.15, .85, f) - f) * 1.7 + (fbm(x * .33, z * .33) - .5) * 2.4); }; // 岩だな
export const peakW = (x, z) => ss(-138.5, -149, z + (noise(x * .2, z * .2) - .5) * 5 - ss(-70, -92, x) * 14);
export function buildLands({ H, base, scene, W, X, solid, glow, R, raw }) {
  const cap = tone('#e6bd84');
  { const K = new Rock(), K2 = new Rock(), K3 = new Rock(); BUTTES.forEach((b, i) => { b.build(b.pal === 'red' ? K : b.pal === 'moss' ? K2 : K3); b.ring(solid); });
    for (const [x, z, r, h] of HOOD) { const y = H(x, z) - .1; new Butte({ x, z, y, r, h, s: x, pal: 'red', tal: .9, pin: .42, bh: .7, amp: 1.5 }).build(K); new Butte({ x: x + .05, z, y: y + h - .25, r: r * .92, h: .75 * r + .3, s: z, pal: 'red', tal: 0, pin: .3, bh: .5 }).build(K); solid(x, z, r + .25); }
    // 街道をまたぐ大きなアーチと、台地をつなぐ小さなアーチ
    { const a = [139.5, H(139.5, 53.2), 53.2], b = [138, H(138, 74.2), 74.2]; rockArch(K, a, b, 11, 2.7, { s: 3, k: .52 }); solid(a[0], a[2], 2.7); solid(b[0], b[2], 2.7); }
    rockArch(K, [177.6, 9, 48.5], [176, 9, 38.6], 6, 2, { s: 8, k: .6 });
    K.mesh(scene, W); K2.mesh(scene, W); K3.mesh(scene, W); }
  { // 白嶺の岩山。急な所は岩、ゆるい所は雪
    const K = new Rock(), snow = tone('#f4f8fc', .8), snow2 = tone('#cfdcea', .78), rk = PALS.slate, c = new C(), ice = tone('#a9d3ea', .75), cov = (x, z) => { const w = peakW(x, z); return w < .02 ? 0 : w * ss(-1.3, -.2, peakH(x, z) - H(x, z)); };
    skin(K, -122, 24, -205, -134, HD ? .62 : 1.15, H, cov, (x, y, z, up, cu) => { const l = y + (fbm(x * .1, z * .1) - .5) * 6, i = Math.floor(l / 1.5), f = l / 1.5 - i, v = noise(x * .5, z * .5), s = ss(.50, .66, up + (v - .5) * .22 + clamp(cu, -.3, .3) * .3) * ss(1.5, 6, y); c.copy(rk[(i % 6 + 6) % 6]).lerp(rk[((i + 1) % 6 + 6) % 6], ss(.8, 1, f)).multiplyScalar(.84 + .3 * noise(x * .9 + y, z * .9)); c.lerp(ice, .35 * ss(.62, .8, noise(x * .7, z * .7 + y * .12))); c.lerp(v > .55 ? snow2 : snow, s); return c.multiplyScalar(clamp(1 - cu * .42, .66, 1.12)); }, (x, y, z, up) => { const q = ss(.8, .5, up); return q * ((ridge(x * .7 + y * .3, z * .7 - y * .2) - .5) * 1.1 + (ridge(x * 1.7, y * 1.1 + z * 1.7) - .5) * .25) + (1 - q) * (.12 + .2 * noise(x * .4, z * .4)); });
    K.mesh(scene, W, 1200, .45); }
  { // 湖と川と泉の岸。急な所に岩をむき出しにする
    const K = new Rock(), rk = PALS.moss, rr = PALS.red, c = new C(), grass = tone('#93bf72', .55), wet = tone('#5d625f', .5), sl = (x, z) => { const e = .7, h = base(x, z); return Math.hypot(base(x + e, z) - h, base(x, z + e) - h) / e; };
    const cov = (x, z) => { const L = Math.hypot(x - 52, (z + 22) * 1.12), o = Math.hypot(x - 152, z - 60) < 9.5; if (!(L < 25 || o || riverD(x, z) < 9)) return 0; if (Math.hypot(x - 32, z + 18) < 7 || Math.hypot(x - 84, z - 62.4) < 6) return 0; return ss(.24, .42, sl(x, z) + (noise(x * .28, z * .28) - .5) * .5) * ss(-2.1, -1.2, base(x, z)); }, col = (x, y, z, up, cu) => { const o = z > 48 && x > 130 && x < 170, P = o ? rr : rk, l = y * 1.6 + (fbm(x * .14, z * .14) - .5) * 7, i = Math.floor(l); c.copy(P[(i % 6 + 6) % 6]).lerp(P[((i + 1) % 6 + 6) % 6], ss(.75, 1, l - i)).multiplyScalar(.8 + .36 * noise(x * 1.1, z * 1.1 + y)); if (o) c.lerp(cap, .45); else c.lerp(grass, ss(.8, .93, up + (noise(x * .6, z * .6) - .5) * .2) * ss(.5, 1.1, y) * .85); c.lerp(wet, ss(.35, -.05, y) * .75); return c.multiplyScalar(clamp(1 - cu * 1.1, .6, 1.15)); };
    const push = (x, y, z, up) => (z > 48 && x > 130 ? .28 : 1) * (ridge(x * .55 + y * .4, z * .55 - y * .5) - .35) * 1.15 + (ridge(x * 1.4, z * 1.4 + y) - .5) * .5, e = HD ? .5 : 1; for (const [a, b, d, f] of [[28, 78, -45, 2], [66, 100, 2, 70], [74, 102, 70, 196], [141, 163, 50, 71]]) skin(K, a, b, d, f, e, base, cov, col, push); K.mesh(scene, W, 420, .5); }
}
const RV = [[60, -12], [76, 14], [84, 40], [84, 72], [92, 104], [86, 140], [84, 190]]; const riverD = (x, z) => { let m = 1e9; for (let i = 0; i < 6; i++) { const [a, b] = RV[i], [c, d] = RV[i + 1], vx = c - a, vz = d - b, t = clamp(((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz), 0, 1); m = Math.min(m, Math.hypot(x - a - vx * t, z - b - vz * t)); } return m; };
export const skinned = (x, z, h) => h > 3 && peakW(x, z) > .97 && peakH(x, z) >= h - .6; // 岩肌に、かくれる地面
