import { HD, treeLod } from './hd.js';
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { B, M, toon, noise, fbm, rng, ss, time, blob, tube } from './geo.js';
import { glassMat, skyDome, SKY, waterReal, groundMat, ROCK, FRUIT } from './real.js'; import { farland } from './far.js';
import { headTop, dressShore } from './shores.js'; import { POPG, popBoulder, popOre, popLighthouse, popPaths, popGlass, PM, PB, popHouse, popTree, popBush, popRock, popTuft, popFlower, popFountain, popEmblem, popLamp, popStall, popPot, popAnvil, popBoard, popBarrel, popFence, popFlags } from './pop.js';
const TAU = Math.PI * 2, C = T.Color;
export let SIZE = 150; export const WATER = 0;
const PLACES1 = {
  town: { x: 0, z: 0, ja: 'ことのは町', en: 'Town Square' }, forest: { x: -31, z: -7, ja: 'ささやきの森', en: 'Whispering Forest' }, mine: { x: 24, z: -24, ja: 'きらめき鉱山', en: 'Glimmer Mine' },
  lake: { x: -22, z: 27, ja: 'しずく湖', en: 'Droplet Lake' }, meadow: { x: 32, z: 10, ja: '風の草原', en: 'Windy Meadow' }, light: { x: -6, z: -41, ja: 'ことばの灯台', en: 'The Lighthouse' }, dock: { x: 4, z: 47, ja: '船着き場', en: 'The Dock' },
};
export let PLACES = PLACES1; const P = PLACES1;
let PATHS = [[0, 0, -14, -2], [-14, -2, -26, -6], [0, 0, 11.5, -6.2], [11.5, -6.2, 21, -21], [0, 0, -7, 13], [-7, 13, -13, 21], [0, 0, 15, 5], [15, 5, 28, 9], [0, 0, 1, -16], [1, -16, -5, -28], [-5, -28, -6, -38], [0, 0, 5, 20], [5, 20, 4, 44]];
export function pathDist(x, z) { let m = 99; for (const [a, b, c, d] of PATHS) { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz))); m = Math.min(m, Math.hypot(x - a - vx * t, z - b - vz * t)); } return m; }
const G = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
function rawH(x, z, land = 1) {
  const a = Math.atan2(z, x), d = Math.hypot(x, z), sh = 54 + Math.sin(a * 3 + 1) * 2.4 + Math.sin(a * 5 + 2) * 1.8 + Math.sin(a * 9) * .8;
  let h = T.MathUtils.lerp(-4.5, 1.7, ss(sh + 3, sh - 11, d));
  const inl = ss(sh - 6, sh - 20, d), town = 1 - ss(13, 24, d);
  h += (fbm(x * .06 + 3, z * .06 + 8) - .45) * 2.6 * inl * (1 - town);
  h += 13 * G(x, z, 39, -36, 10) * ss(sh + 1, sh - 7, d) + 4 * G(x, z, 26, -41, 6);
  h += 4.2 * (1 - ss(5.5, 14, Math.hypot(x + 6, z + 43)));
  h += 2.2 * G(x, z, 17, 29, 8);
  const ld = Math.hypot((x - P.lake.x) * .92, z - P.lake.z) + Math.sin(a * 11) * .5; h = T.MathUtils.lerp(-2, h, ss(5.2, 9.6, ld));
  const flat = (cx, cz, r, y) => { h = T.MathUtils.lerp(y, h, ss(r * .6, r, Math.hypot(x - cx, z - cz))); };
  flat(0, 0, 17, 1.7); flat(24, -24, 8, 2.2); flat(-5.5, -40, 5, 5.8);
  return land ? headTop('island', x, z, h) : h;
}
let N = 300, HM = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) HM[j * (N + 1) + i] = rawH((i / N - .5) * SIZE, (j / N - .5) * SIZE);
export const DOCK = { x0: 2.6, x1: 5.4, z0: 42, z1: 56, y: .62 };
export function terrainH(x, z) {
  const u = Math.max(0, Math.min(N - .001, (x / SIZE + .5) * N)), v = Math.max(0, Math.min(N - .001, (z / SIZE + .5) * N)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * (N + 1) + i;
  return (HM[k] * (1 - f) + HM[k + 1] * f) * (1 - g) + (HM[k + N + 1] * (1 - f) + HM[k + N + 2] * f) * g;
}
// decks: oriented rectangles you can walk on above the ground (docks, bridges, floors)
let decks = [{ x: 4, z: 49, w: 1.4, d: 7, c: 1, s: 0, y: DOCK.y }];
export const onDock = (x, z) => { for (const b of decks) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.w && Math.abs(dx * b.s + dz * b.c) < b.d) return b; } return null; };
export const H = (x, z) => { const b = onDock(x, z), t = terrainH(x, z); if (!b) return t; return Math.max(b.y + (b.arch ? b.arch * (1 - ((x - b.x) * b.s + (z - b.z) * b.c) ** 2 / (b.d * b.d)) : 0), t); };
export let circles = [], boxes = []; export const regions = {};
export function regHere(k) { regions[k] = { SIZE, PLACES, PATHS, N, HM, decks, circles, boxes }; }
export function useRegion(r) { ({ SIZE, PLACES, PATHS, N, HM, decks, circles, boxes } = typeof r === 'string' ? regions[r] : r); }
export const solid = (x, z, r) => { const c = { x, z, r }; circles.push(c); return c; };

export function groundCanvas() {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
  const col = h => { const k = new C(h); return [k.r, k.g, k.b].map(v => Math.pow(v, 1 / 2.2) * 255); };
  const g1 = col('#7fc65a'), g2 = col('#5fae50'), g3 = col('#a4d765'), sand = col('#f0dba4'), wet = col('#d3b681'), path = col('#dcc08c'), pathE = col('#c4a26c'), rock = col('#a79c93'), rock2 = col('#8a7f80'), deep = col('#4f9aa0'), st1 = col('#cfc4b4'), st2 = col('#b8ab9f'), fg = col('#4c9648');
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const X = (i / n - .5) * SIZE, Z = (j / n - .5) * SIZE, h = terrainH(X, Z); let k;
    if (h < -1.2) k = deep; else {
      const w = noise(X * .9, Z * .9), v = fbm(X * .13, Z * .13);
      k = v > .56 ? g3 : v < .4 ? g2 : g1; k = mix(k, g1, .35);
      const fo = 1 - ss(9, 17, Math.hypot(X + 31, Z + 7)); k = mix(k, fg, fo * (w > .45 ? .7 : .5));
      const sl = Math.hypot(terrainH(X + .5, Z) - h, terrainH(X, Z + .5) - h) * 2; const mi = 1 - ss(7, 13, Math.hypot(X - 26, Z + 26) + w * 2);
      if (sl > .85 || mi > .3) k = mix(k, w > .5 ? rock : rock2, Math.max(ss(.8, 1.05, sl), ss(.3, .6, mi) * .85));
      const pd = pathDist(X, Z) + (w - .5) * .9; if (pd < 1.75) k = pd < 1.35 ? (noise(X * 3.1, Z * 3.1) > .72 ? pathE : path) : pathE;
      const td = Math.hypot(X, Z); if (td < 7.4 + (w - .5) * .7) { const rr = Math.floor(td / .95), aa = Math.atan2(Z, X) * (rr * 3 + 3) / TAU + rr * .5, fr = td / .95 - rr, fa = aa - Math.floor(aa); k = fr < .1 || fa < .07 ? st2 : mix(st1, st2, noise(rr * 9.1, Math.floor(aa) * 3.7) * .55); }
      const sh = .62 + (w - .5) * .35; if (h < sh) k = h < .12 ? wet : sand; if (h < -.1) k = mix(wet, deep, ss(-.1, -1.2, h));
    }
    const gr = 1 + (Math.random() - .5) * .035, o = (j * n + i) * 4; d[o] = k[0] * gr; d[o + 1] = k[1] * gr; d[o + 2] = k[2] * gr; d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}
export function house(o) {
  const y = terrainH(o.x, o.z) - .12, q = popHouse({ ...o, seed: Math.abs(o.x * 31 + o.z * 17 | 0) }, o.winM), g = q.g;
  g.position.set(o.x, y, o.z); g.rotation.y = o.r; boxes.push({ x: o.x, z: o.z, w: o.w / 2 + .15, d: o.d / 2 + .15, c: Math.cos(o.r), s: Math.sin(o.r), h: y + q.h }); return g;
}
export function rockGeo(seed, crystal, col = '#a9a1a6') { // boulder with broad chipped faces
  const r = rng(seed), b = new B(), pl = []; for (let i = 0; i < 11; i++) { const y = r() * 1.7 - .55, a = i * 2.4 + r(), q = Math.sqrt(Math.max(0, 1 - y * y)); pl.push([Math.cos(a) * q, y, Math.sin(a) * q, .66 + r() * .17]); }
  const chip = (R0, det, sq, off) => { const g0 = new T.IcosahedronGeometry(R0, det); g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let X = p.getX(i) / R0, Y = p.getY(i) / R0, Z = p.getZ(i) / R0; const k = .9 + noise(X * 2.1 + seed + off, (Y + Z) * 2.1) * .24 + noise(X * 5.5 + Z * 3 + seed, Y * 5.5 - Z * 2) * .08; X *= k; Y *= k; Z *= k; for (const [a, c, d, e] of pl) { const t = X * a + Y * c + Z * d - e; if (t > 0) { X -= a * t * .85; Y -= c * t * .85; Z -= d * t * .85; } } p.setXYZ(i, X * R0 * 1.22, Math.max(-.3, Y * R0 * sq), Z * R0 * 1.12); } g.computeVertexNormals(); return g; }, dk = '#' + new C(col).multiplyScalar(.5).getHexString();
  b.add(chip(.75, 4, 1.12, 0), col, { p: [0, .3, 0], g: dk, t: ROCK }); b.add(chip(.32, 2, 1, 5), col, { p: [.78, .12, .35], r: [0, 2, 0], g: dk, t: ROCK }); b.add(chip(.2, 1, 1, 9), col, { p: [-.62, .02, .62], r: [0, 4, 0], g: dk, t: ROCK });
  if (crystal) for (let c = 0; c < 2; c++) { const A = r() * TAU + c * 2.6, q = c ? .62 : .3, base = new T.Vector3(Math.cos(A) * q, c ? .62 : .82, Math.sin(A) * q), n = c ? 4 : 6; for (let i = 0; i < n; i++) { const l = (i ? .26 + r() * .26 : .62) * (c ? .75 : 1), w = i ? .055 + r() * .035 : .1, a = i * 2.4 + A, d = new T.Vector3(base.x * .7 + Math.cos(a) * (i ? .55 : 0), 1, base.z * .7 + Math.sin(a) * (i ? .55 : 0)).normalize(), m = new T.Matrix4().compose(base.clone().add(new T.Vector3(Math.cos(a) * (i ? .11 : 0), -.05, Math.sin(a) * (i ? .11 : 0))), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), new T.Vector3(1, 1, 1)); b.add(new T.CylinderGeometry(w, w * .72, l, 6), crystal[0], { p: [0, l / 2, 0], m, g: crystal[1], flat: 1, t: FRUIT }).add(new T.CylinderGeometry(0, w, w * 1.7, 6), crystal[0], { p: [0, l + w * .85, 0], m, flat: 1, t: FRUIT }); } }
  return b.geo();
}
export function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }

export const waterMat = (size, ...o) => waterReal(size, terrainH, ...o);
export function buildWorld(root, q) {
  const scene = new T.Group(); root.add(scene);
  const W = { big: [], small: [], lamps: {}, trees: [], rocks: [], spots: [], glows: [] }, R = rng(77);
  const gc = groundCanvas(); W.map = gc; const gt = new T.CanvasTexture(gc); gt.colorSpace = T.SRGBColorSpace; gt.anisotropy = 4;
  const gg = new T.PlaneGeometry(SIZE, SIZE, 170, 170); gg.rotateX(-Math.PI / 2); { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = terrainH(x, z), h0 = rawH(x, z, 0); p.setY(i, h - h0 > .12 ? h0 - .12 : h); } gg.computeVertexNormals(); }
  const ground = new T.Mesh(gg, groundMat(gt, null, { map: popPaths(pathDist), code: POPG, size: 128, w: 1.62, isle: 1 })); ground.receiveShadow = true; scene.add(ground); W.gpop = ground.material.userData.pop;
  // water
  const wm = W.water = waterMat(SIZE, '.24,.50,.46', '.34', '.06,.23,.29');
  const water = new T.Mesh(new T.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), wm); water.position.y = WATER; water.renderOrder = 1; scene.add(water);
  // sky
  W.dome = skyDome(3200); W.sky = W.dome.material; root.add(W.dome); W.far = farland(); scene.add(W.far);
  // buildings
  const winM = W.winM = glassMat(), popW = W.glass = popGlass(winM.emissive);
  const HO = [{ x: -10.5, z: -7.5, r: .75, w: 5, d: 4, roof: '#ee9a88', wall: '#ffe9bf', id: 'kitchen', style: 0, door: '#6fb7a8', flowers: ['#ffd25e', '#fff'] }, { x: 7, z: -12.4, r: -.3, w: 5, d: 4, roof: '#7dbcb0', wall: '#ffe0cc', id: 'shop', style: 2, door: '#ff9a7a', chim: 0 }, { x: 13, z: 1.5 - 3, r: -1.45, w: 4.6, d: 4, roof: '#a59dc0', wall: '#e2daf2', id: 'smith', style: 0, door: '#7d86b8', flowers: ['#8fd3ee', '#fff'] },
    { x: -4.6, z: -14, r: .28, w: 5, d: 4, roof: '#ae99cc', wall: '#fadfe9', id: 'elder', style: 1, door: '#7f68b8', flowers: ['#d3b0f0', '#ffe07a'] }, { x: -13.5, z: 4.5, r: 1.5, w: 4.4, d: 3.8, roof: '#ecc67c', wall: '#fff2c4', style: 2, door: '#e58a5a', chim: 0, flowers: ['#ff9a7a', '#fff'] }, { x: 11.5, z: 9.8, r: -2.2, w: 4.4, d: 3.8, roof: '#8db1d6', wall: '#d9ebfa', style: 1, door: '#ffb347', flowers: ['#ffe07a', '#ff9fb0'] }, { x: -4.5, z: 13.6 + 2.6, r: 2.8, w: 4.6, d: 3.8, roof: '#e8a3b4', wall: '#ffe3df', style: 0, door: '#c76a92' }];
  HO.forEach(o => { const g = house({ ...o, winM: popW }); W[o.id] = g; scene.add(g); });
  const add = (b, x, z, ry = 0, y = 0, m) => { const o = b.mesh ? b.mesh(m) : b; o.position.set(x, H(x, z) + y, z); o.rotation.y = ry; scene.add(o); return o; };
  { // fountain
    const [b, w] = popFountain(); add(b, 0, 0); add(w, 0, 0); W.crystal = add(popEmblem(), 0, 0, 0, 2.45); solid(0, 0, 2.4);
  }
  // street lamps
  W.streetM = new T.MeshBasicMaterial({ color: '#fff0c0' }); const gtx = W.gtx = glowTex(); const glow = (x, y, z, s, c, night) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: gtx, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.position.set(x, y, z); sp.scale.setScalar(s); scene.add(sp); W.glows.push({ sp, night, s }); return sp; };
  for (const [x, z] of [[-5.6, -4.5], [6, -4.6], [6, 5.6], [-6, 5], [-17, -1], [18.9, -13], [-9, 18.5], [20, 5], [3.6, -21], [7.2, 27], [-24, -2.6], [2.2, 41.5]]) { const [b, l, g] = popLamp(), a = Math.atan2(z, -x), c = Math.cos(a), s = Math.sin(a); add(b, x, z, a); add(l, x, z, a, 0, W.streetM).castShadow = false; glow(x + g[0] * c, H(x, z) + g[1], z - g[0] * s, 4.2, '#ffc56b', true); solid(x, z, .25); }
  { // stall, cauldron, anvil, board, barrels, flags
    add(popStall(), 5.7, -7.6 + 1, -.45); solid(5.7, -6.6, 1.35); W.pot = add(popPot(), -7.6, -3.7); solid(-7.6, -3.7, .85); add(popAnvil(), 9.6, 1.2 - 2.2, .4); solid(9.6, -1, .65); W.board = add(popBoard(), -3.3, -6.6, .2); solid(-3.3, -6.6, .9);
    const e = new PB(), br = popBarrel(e); for (const [x, z] of [[-7.8, -9.6], [10.6, -12.6], [11, -11.7], [-11, 8]]) { br(x, z, terrainH(x, z) - .04); solid(x, z, .4); } scene.add(e.mesh(), popFlags([[-5.6, -4.5], [6, -4.6], [6, 5.6], [-6, 5]], H).mesh());
  }
  { // lighthouse
    const x = -6, z = -44.5, b = popLighthouse();
    W.house = add(b, x, z, 0, -.2); W.lightM = new T.MeshBasicMaterial({ color: '#6b6780' }); const l = new B(); l.cyl(.75, .75, 1.3, '#fff', { p: [0, 10.1, 0] }, 16); add(l, x, z, 0, -.2, W.lightM); solid(x, z, 2.75); W.lhGlow = glow(x, H(x, z) + 10, z, 16, '#fff0b0'); W.lhGlow.visible = false;
    const cg = new T.ConeGeometry(5, 60, 24, 1, true); cg.translate(0, -30, 0); cg.rotateX(Math.PI / 2); W.beam = new T.Group(); const bm = new T.MeshBasicMaterial({ color: '#fff2b8', transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }); for (const s of [0, Math.PI]) { const m = new T.Mesh(cg, bm); m.rotation.y = s; W.beam.add(m); } W.beam.position.set(x, H(x, z) + 10, z); W.beam.visible = false; scene.add(W.beam);
  }
  { // windmill on the southern hill
    const x = 17, z = 29, b = new PB(), wb = new B(), wd = '#b98a66', rr = y => 1.72 - .6 * y / 4.6, F = { flat: 1, r: [0, Math.PI / 12, 0] }; b.cyl(rr(.9) + .08, 1.9, 1.1, '#a39a92', { p: [0, .35, 0], g: '#7f766f', ...F }, 12).cyl(rr(.9) + .14, rr(.9) + .14, .1, '#cbbfb2', { p: [0, .92, 0], ...F }, 12).cyl(1.12, rr(.9), 3.7, '#fbeed6', { p: [0, 2.75, 0], g: '#dcc6a4', ...F, t: 1 }, 12); for (const y of [2.55, 4.5]) b.cyl(rr(y) + .06, rr(y) + .07, .16, wd, { p: [0, y, 0], ...F }, 12); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, q = rr(3.5) - .01; b.box(.12, 1.85, .1, wd, { p: [Math.sin(a) * q, 3.52, Math.cos(a) * q], r: [-.13, a, 0], o: 'YXZ' }); }
    for (let i = 0; i < 3; i++) b.cyl(1.56 - i * .5, 1.7 - i * .5, .1, '#cf8296', { p: [0, 4.7 + i * .5, 0], ...F, t: 0 }, 12).cyl(1.02 - i * .48, 1.54 - i * .5, .5, '#e39aab', { p: [0, 4.99 + i * .5, 0], g: '#cf8296', ...F, t: 5 }, 12); b.cyl(.0, .09, .5, '#e6b84a', { p: [0, 6.5, 0] }, 10).ball(.12, '#e6b84a', { p: [0, 6.27, 0] }, 10);
    b.box(1.16, 1.95, .3, wd, { p: [0, .95, 1.6] }).box(.86, 1.72, .36, '#79aaa4', { p: [0, .86, 1.62], t: 6 }).ball(.05, '#e6b84a', { p: [.28, .9, 1.83] }, 8).box(1.4, .14, .6, '#cbbfb2', { p: [0, .08, 1.95] }); for (const y of [.5, 1.3]) b.box(.7, .06, .4, '#8a8296', { p: [-.05, y, 1.62] }); b.box(1.36, .12, .5, '#e39aab', { p: [0, 2.05, 1.66], r: [.3, 0, 0], t: 5 });
    for (const [q, y] of [[3, 1.75], [-3, 1.75], [2, 3.45], [-2, 3.45], [5, 3.45], [-5, 3.45]]) { const a = q * Math.PI / 6, m = new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0, y, rr(y) * .966 + .01)).multiply(new T.Matrix4().makeRotationX(-.13)); b.box(.6, .86, .1, wd, { m }).box(.05, .7, .16, '#fff3e0', { m }).box(.46, .05, .16, '#fff3e0', { m }).box(.74, .1, .24, wd, { m, p: [0, -.46, .06] }); wb.box(.46, .7, .13, '#fff', { m }); }
    b.cyl(.13, .15, 1.2, '#a17558', { p: [0, 4.4, 1.45], r: [1.57, 0, 0] }, 12).box(.5, .5, .5, wd, { p: [0, 4.4, 1.05] }); add(b, x, z, .5, -.2); add(wb, x, z, .5, -.2, popW).castShadow = false; solid(x, z, 2);
    const v = new PB(); for (let i = 0; i < 4; i++) { const m = new T.Matrix4().makeRotationZ(i * Math.PI / 2); v.box(.13, 3.5, .11, '#b98a66', { p: [0, 1.75, 0], m }); { const g = new T.PlaneGeometry(.74, 2.5, 6, 8), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, -Math.sin((p.getX(k) / .74 + .5) * Math.PI) * .1 * (1 + .3 * Math.sin(p.getY(k) * 5))); g.computeVertexNormals(); v.add(g, '#fff8ea', { p: [.45, 2.1, -.02], m, g: '#f0e2c8' }); const k2 = g.clone(), ix = k2.index, nn = k2.attributes.normal; for (let k = 0; k < ix.count; k += 3) { const t = ix.getX(k); ix.setX(k, ix.getX(k + 1)); ix.setX(k + 1, t); } for (let k = 0; k < nn.count; k++) nn.setXYZ(k, -nn.getX(k), -nn.getY(k), -nn.getZ(k)); v.add(k2, '#f3e6cc', { p: [.45, 2.1, -.025], m }); } for (let k = 0; k < 6; k++) v.box(.86, .045, .06, '#b9804f', { p: [.42, .84 + k * .5, .0], m }); v.box(.05, 2.6, .06, '#b9804f', { p: [.83, 2.1, 0], m }).box(.045, 2.6, .05, '#b9804f', { p: [.42, 2.1, .02], m }); } v.cyl(.2, .2, .26, '#a17558', { r: [1.57, 0, 0] }, 14).cone(.15, .2, '#e6b84a', { p: [0, 0, .22], r: [1.57, 0, 0] }, 12); W.mill = v.mesh(); const g = new T.Group(); g.position.set(x, H(x, z) + 4.2, z); g.rotation.y = .5; W.mill.position.z = 2; g.add(W.mill); scene.add(g);
  }
  { // dock + boat
    const b = new PB(), L = DOCK.z1 - DOCK.z0; for (let i = 0; i < L / .5; i++) b.box(2.8, .12, .44, i % 3 ? '#d9b48c' : '#cba377', { p: [4, DOCK.y - .06, DOCK.z0 + .25 + i * .5] }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.cyl(.14, .14, 3, '#b58d6c', { p: [4 + s * 1.4, -.5, DOCK.z0 + 2 + i * 2.8], g: '#94735c' }, 8); scene.add(b.mesh());
    const t = new PB(); const sh = new T.SphereGeometry(1, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2); t.add(sh, '#e3907f', { s: [.95, .85, 2.1], g: '#bd6f66' }).add(new T.TorusGeometry(1, .07, 6, 26), '#fff0d0', { s: [.95, 2.1, 1], r: [1.57, 0, 0] }).box(1.6, .08, .4, '#d9b48c', { p: [0, -.12, 0] }).box(1.3, .08, .4, '#d9b48c', { p: [0, -.12, 1] }).cyl(.9, .9, .04, '#cba377', { p: [0, -.35, 0], s: [.9, 1, 1.9] }, 16); W.boat = t.mesh(); W.boat.position.set(7.2, .4, 51); scene.add(W.boat);
  }
  // guardian lamps
  for (const [k, x, z] of [['forest', -27.5, -9.5], ['mine', 20.4, -25.6], ['lake', -13.6, 25.2], ['meadow', 30.6, 5.6]]) { const b = new PB(); const F = { flat: 1 }; b.cyl(1.2, 1.32, .24, '#c9bfb4', { p: [0, .04, 0], g: '#9d938c', ...F }, 8).cyl(.86, .96, .2, '#d8cfc4', { p: [0, .26, 0], g: '#aaa098', ...F }, 8).cyl(.5, .66, .22, '#c9bfb4', { p: [0, .47, 0], ...F }, 8).cyl(.34, .45, 1.75, '#d8cfc4', { p: [0, 1.4, 0], g: '#a39a96', ...F }, 8).cyl(.42, .44, .1, '#ecca7c', { p: [0, .72, 0], ...F }, 8).cyl(.4, .39, .08, '#ecca7c', { p: [0, 2.2, 0], ...F }, 8).cyl(.62, .36, .26, '#efe8dc', { p: [0, 2.4, 0], ...F }, 8).cyl(.66, .66, .1, '#d8cfc4', { p: [0, 2.58, 0], ...F }, 8); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; b.box(.1, .95, .03, '#b8ada4', { p: [Math.sin(a) * .375, 1.42, Math.cos(a) * .375], r: [-.05, a, 0], o: 'YXZ' }); } for (let i = 0; i < 4; i++) { const a = i * 1.57, c = Math.cos(a), s = Math.sin(a); b.add(tube([[c * .5, 2.6, s * .5], [c * .6, 2.82, s * .6], [c * .5, 3.05, s * .5], [c * .36, 3.16, s * .36]], .06, .02, 6, 6), '#ecca7c', { g: '#d3a45c' }); } add(b, x, z); solid(x, z, 1.1); const m = new T.MeshBasicMaterial({ color: '#77718c' }), c = new B(); c.add(new T.OctahedronGeometry(.36), '#fff', { s: [1, 1.5, 1], flat: 1 }); const cr = add(c, x, z, 0, 3.35, m); const g = glow(x, H(x, z) + 3.35, z, 7, '#9fffe6'); g.visible = false; W.lamps[k] = { m, cr, g, x, z, y: cr.position.y }; }
  // trees: harvestable + scenery
  const tg = [0, 1, 2, 3].map(v => popTree(v)), tl = HD && [0, 1, 2, 3].map(v => popTree(v, { lo: 1 })), ts = HD && [0, 1, 2, 3].map(v => popTree(v, { shade: 1 })); const free = (x, z, r) => H(x, z) > .75 && pathDist(x, z) > 1.8 + r && Math.hypot(x, z) > 9 && !circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + r) && !boxes.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.w, b.d) + r + .8);
  for (const [x, z, v] of [[-24, -10.5, 0], [-28.5, -4, 1], [-32.5, -9.5, 2], [-35, -4, 0], [-31, -14, 3], [-36, -11, 1], [-25.5, -15, 2], [-32, 0, 0], [-38.5, -7, 3], [-27, 1.5, 2]]) { const big = v === 3, s = big ? 1.25 : 1.1; const m = new T.Mesh(tg[v], PM.leaf); m.castShadow = m.receiveShadow = true; m.scale.setScalar(s); m.position.set(x, H(x, z) - .08, z); m.rotation.y = R() * 6; scene.add(m); if (HD) treeLod(m, tg[v], tl[v], ts[v]); W.trees.push({ kind: 'tree', m, x, z, r: .55, big, low: big, c: solid(x, z, .5), s }); }
  const inst = [[], [], [], []]; let tries = 0;
  const put = (x, z, v, s) => { const l = [x, z, s]; inst[v].push(l); W.trees.push(l.n = { kind: 'tree', x, z, r: .55, big: v === 3, low: v === 3, c: solid(x, z, .42 * s), s }); };
  while (inst.flat().length < 135 && tries++ < 6000) { const f = R() < .5, a = R() * TAU, r = f ? 7 + R() * 13 : 0; const x = f ? -33 + Math.cos(a) * r : (R() - .5) * 96, z = f ? -8 + Math.sin(a) * r : (R() - .5) * 96; if (!free(x, z, f ? 1.5 : 2.2) || headTop('island', x, z, -9) > 0) continue; if (!f && (Math.hypot(x - 32, z - 10) < 14 || Math.hypot(x - 24, z + 24) < 9 || Math.hypot(x + 6, z + 41) < 8 || Math.hypot(x - 17, z - 29) < 6)) continue; if (W.trees.some(t => t.m && Math.hypot(t.x - x, t.z - z) < 2.5)) continue; if (Math.hypot(terrainH(x + 1, z) - terrainH(x, z), terrainH(x, z + 1) - terrainH(x, z)) > .8) continue; put(x, z, H(x, z) > 3 || z < -26 ? 3 : R() * 3 | 0, .85 + R() * .55); }
  const mat = new T.Matrix4(), qt = new T.Quaternion(), up = new T.Vector3(0, 1, 0), im = (geo, m, all, sh, fn, L) => { const ch = {}; for (const l of all) { const k = Math.floor(l[0] / 26) + ',' + Math.floor(l[1] / 26); (ch[k] ??= []).push(l); }
    for (const k in ch) { const list = ch[k], o = new T.InstancedMesh(geo, m, list.length); list.forEach((l, i) => { qt.setFromAxisAngle(up, l[3] ?? l[0] * 7.7); mat.compose(new T.Vector3(l[0], terrainH(l[0], l[1]) + (l[4] || -.08), l[1]), qt, new T.Vector3(l[2], l[2], l[2])); o.setMatrixAt(i, mat); if (l.n) { l.n.im = o; l.n.i = i; } if (fn) o.setColorAt(i, fn(l)); }); o.castShadow = sh; o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); if (L) treeLod(o, geo, L[0], L[1]); (sh ? W.big : W.small).push(o); } };
  inst.forEach((l, v) => l.length && im(tg[v], PM.leaf, l, true, null, HD && [tl[v], ts[v]]));
  // ore
  const ore = [popOre(['#f2bd92', '#cf8a64']), popOre(['#b4e2ea', '#74aec8'], '#b9b4c8')];
  for (const [x, z, c] of [[26, -20, 0], [29.5, -23, 0], [22.6, -29.5, 1], [28, -27, 0], [31, -18.5, 1], [17.6, -27.5, 0], [25.4, -31, 0], [33, -24, 1]]) { const m = new T.Mesh(ore[c], PM.prop); m.castShadow = m.receiveShadow = true; const s = 1.15; m.scale.setScalar(s); m.position.set(x, H(x, z) - .05, z); m.rotation.y = R() * 6; scene.add(m); W.rocks.push({ kind: 'rock', m, x, z, r: .9, big: !!c, c: solid(x, z, .95), s }); }
  { const b = new PB(), x = 30.2, z = -29; const wd = '#c79a74', w2 = '#ab7f60', rk = (sd, p, s, r, c = '#c9c0c8') => popBoulder(b, p, s, r, c, sd % 3); rk(31, [0, 1.6, -3.0], [3.7, 3.1, 2.5], .4); rk(32, [-2.9, .1, -1.1], [2.0, 2.3, 1.7], 1.2, '#bcb2be'); rk(33, [2.95, .1, -1.2], [2.1, 2.6, 1.8], 2.6, '#bcb2be'); rk(34, [.3, 3.2, -1.35], [2.5, 1.25, 1.5], 3.6); rk(35, [-3.5, -.1, .7], [.9, .9, .9], .3, '#bcb2be'); rk(36, [3.4, -.1, .8], [.75, .7, .75], 4, '#bcb2be');
    b.box(2.7, 3.0, .2, '#1d1826', { p: [0, 1.5, -.55] }); for (const [f, q] of [[.35, 1], [-.35, .9]]) { for (const s of [-1, 1]) b.box(.36, 3.0 * q, .36, wd, { p: [s * 1.35 * q, 1.45 * q, f], r: [0, 0, s * .05], g: w2 }).box(.2, .85, .22, w2, { p: [s * .98 * q, 2.5 * q, f], r: [0, 0, s * .8] }); b.box(3.5 * q, .4, .44, w2, { p: [0, 3.05 * q, f] }); } b.box(1.5, .5, .08, '#c9935c', { p: [0, 3.06, .62], r: [.05, 0, .03] }); for (const s of [-1, 1]) b.add(tube([[s * .28, 2.95, .68], [0, 3.06, .7], [s * -.28, 3.2, .68]], .025, .02, 4, 6), '#dfe6ee').ball(.035, '#8a8296', { p: [s * .66, 3.07, .67] }, 6);
    b.cyl(.025, .025, .3, '#8a8296', { p: [.95, 2.62, .62] }, 6).cyl(.11, .09, .22, '#ffd98a', { p: [.95, 2.4, .62], flat: 1 }, 6).cone(.15, .12, '#8a8296', { p: [.95, 2.56, .62], flat: 1 }, 6).cyl(.12, .12, .04, '#8a8296', { p: [.95, 2.27, .62] }, 6);
    for (let i = 0; i < 4; i++) b.box(1.35, .09, .18, w2, { p: [0, .27 - i * .012, .1 + i * .48], r: [0, (i % 3 - 1) * .06, 0] }); for (const s of [-1, 1]) b.box(.07, .1, 2.0, '#8d9bab', { p: [s * .45, .35, .8], r: [.02, 0, 0] }); add(b, x, z, -.72, -.2);
    { const k = new PB(), ct = new T.CylinderGeometry(.72, .5, .62, 4, 1, true).rotateY(Math.PI / 4); k.add(ct, '#7c8797', { p: [0, .72, 0], g: '#59616f', flat: 1, s: [1, 1, 1.25] }).box(.72, .06, .9, '#3a3440', { p: [0, .46, 0] }); for (const s of [-1, 1]) { k.box(1.1, .08, .08, '#5a4a40', { p: [0, 1.03, s * .64] }).box(.08, .08, 1.34, '#5a4a40', { p: [s * .52, 1.03, 0] }); for (const q of [-1, 1]) k.cyl(.17, .17, .08, '#8a8296', { p: [s * .45, .24, q * .38], r: [0, 0, 1.57] }, 14).cyl(.06, .06, .11, '#c9a24a', { p: [s * .45, .24, q * .38], r: [0, 0, 1.57] }, 8); } const [g2, g1] = ore; k.p.push(...[[g1, -.08, -.2, .42], [g2, .1, .25, .36]].map(([g, X, Z, s]) => { const q = g.clone(); q.scale(s, s, s); q.translate(X, .86, Z); return q; })); add(k, x - .5, z + .56, -.72, .16); } solid(x + .9, z - 1.1, 3.2); }
  const rl = []; for (let i = 0; rl.length < 46 && i < 900; i++) { const x = (R() - .5) * 104, z = (R() - .5) * 104; if (H(x, z) < .15 || pathDist(x, z) < 2.2 || Math.hypot(x, z) < 11 || circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1)) continue; const s = .35 + R() * .7; rl.push([x, z, s]); if (s > .6) solid(x, z, .7 * s); } im(popRock(), PM.prop, rl, true);
  const SX = new PB();
  // fishing spots
  const rg = new T.RingGeometry(.35, .43, 28).rotateX(-Math.PI / 2); const spot = (x, z, big) => { const g = new T.Group(); for (let i = 0; i < 3; i++) { const m = new T.Mesh(rg, new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.renderOrder = 3; g.add(m); } const f = new B(); f.ball(1, big ? '#2b5f86' : '#2f7f96', { s: [.1, .03, .28] }, 10).cone(.12, .2, big ? '#2b5f86' : '#2f7f96', { p: [0, 0, -.33], r: [1.57, 0, 0], s: [1, 1, .3] }, 4); const fm = f.mesh(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .55 })); fm.castShadow = false; fm.position.y = -.06; g.add(fm); g.position.set(x, .06, z); scene.add(g); W.spots.push({ kind: 'fish', m: g, f: fm, x, z, r: 1.3, big, s: 1 }); };
  for (const a of [-.6, .35, -1.6, 2.6]) { let r = 3; while (terrainH(P.lake.x + Math.cos(a) * (r + 1.5), P.lake.z + Math.sin(a) * (r + 1.5)) < -.1) r += .15; spot(P.lake.x + Math.cos(a) * r, P.lake.z + Math.sin(a) * r, a === 2.6); } spot(6.9, 55, true); spot(1.2, 53, false);
  // grass, flowers, reeds
  const gl = []; for (let i = 0; gl.length < (q > 0 ? 5200 : 2200) && i < 30000; i++) { const x = (R() - .5) * 102, z = (R() - .5) * 102, h = terrainH(x, z); if (h < .85 || pathDist(x, z) < 2 || Math.hypot(x, z) < 8 || Math.hypot(x - 26, z + 26) < 9 || noise(x * .2, z * .2) < .33 || Math.hypot(terrainH(x + .5, z) - h, terrainH(x, z + .5) - h) > .42) continue; gl.push([x, z, .75 + R() * .8, R() * 6, -.02]); } im(popTuft(), PM.soft, gl.filter((_, i) => i % 4 === 0), false);
  const fls = [];
  for (let i = 0; fls.length < 900 && i < 9000; i++) { const me = R() < .5, x = me ? 32 + (R() - .5) * 24 : (R() - .5) * 96, z = me ? 10 + (R() - .5) * 24 : (R() - .5) * 96; if (terrainH(x, z) < .9 || pathDist(x, z) < 1.9 || Math.hypot(x, z) < 8 || Math.hypot(x - 26, z + 26) < 9 || noise(x * .28 + 9, z * .28) < .5) continue; fls.push([x, z, 1 + R() * .5, R() * 6, -.02]); } const fin = [[], []]; fls.forEach((p, i) => i % 2 && fin[i >> 1 & 1].push(p)); { const bl = []; for (let i = 0; bl.length < 130 && i < 6000; i++) { const x = (R() - .5) * 98, z = (R() - .5) * 98; if (H(x, z) < .9 || pathDist(x, z) < 2.5 || Math.hypot(x, z) < 9.5 || circles.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .9) || boxes.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.w, b.d) + 1) || noise(x * .16 + 3, z * .16) < .44) continue; bl.push([x, z, .7 + R() * .75]); } [0, 1].forEach(v => im(popBush(v), PM.leaf, bl.filter((_, i) => i % 2 !== v), true, null, HD && [null, popBush(v, 1)])); }
  { // 町の花：道ぞいと広場のまわりに、同じ色でかたまって咲く
    const Q = rng(41), pc = ['#eba9ba', '#f7f2ea', '#efd98a', '#c3aedd', '#eeb795', '#a9cddd'].map(c => new C(c)); for (let i = 0, n = 0; n < 34 && i < 900; i++) { const x = (Q() - .5) * 46, z = (Q() - .5) * 46, d = pathDist(x, z), r0 = Math.hypot(x, z), c = n % 6; if (r0 < 8.6 || r0 > 23.5 || d < 2.5 || d > 4 && r0 > 10.5 || boxes.some(b => Math.hypot(b.x - x, b.z - z) < 3.9) || circles.some(b => Math.hypot(b.x - x, b.z - z) < b.r + .8)) continue; n++; for (let k = 0; k < 7; k++) { const a = k * 2.4, r = .2 * Math.sqrt(k) + .04; fin[n & 1].push([x + Math.cos(a) * r, z + Math.sin(a) * r, .95 + Q() * .35, Q() * 6, -.02, c]); } }
    fin.forEach((l, v) => { const [st, hd] = popFlower(v); im(st, PM.soft, l, false); im(hd, PM.soft, l, false, p => pc[p[5] ?? (noise(p[0] * .15, p[1] * .15 + 4) * 11 | 0) % 6]); });
  }
  dressShore({ reg: 'island', H, scene, W, X: new Proxy({}, { get: () => () => SX }), im: (g, m, l, sh) => l.length && im(g, m, l, sh), solid, free, trailD: pathDist, rects: [[-44, 0, 10, 44], [22, 48, -46, -18], [-22, 12, -52, -28]], near: (x, z) => Math.hypot(x + 6, z + 44.5) > 4.6 && (Math.hypot(x - P.lake.x, z - P.lake.z) < 13 || Math.hypot(x - 36, z + 34) < 14 || Math.hypot(x + 6, z + 43) < 14), bank: [.42, .62], shore: [-62, 62, -62, 62, 130], sand: (x, z) => Math.abs(x - 4) < 6 && z > 36, woods: [-33, -8, 19, 150], water: [[P.lake.x, P.lake.z, 11]] }); if (SX.p.length) { const o = SX.mesh(PM.prop); scene.add(o); W.big.push(o); }
  // fences
  const fp = new PB(); const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.4), a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, y = terrainH(x, z); popFence(fp, x, z, y, a, L / n, i === n); solid(x, z, .35); solid(x + (x1 - x0) / n / 2, z + (z1 - z0) / n / 2, .35); } }; fence(20, 8.6, 20, 18); fence(20, 18, 27, 23); fence(-16, 9, -11, 11); fence(9, 24, 12, 22.5); scene.add(fp.mesh());
  W.root = scene; W.name = 'island'; regHere('island');
  W.tick = (t, dt, prog) => { time.value = t; W.mill.rotation.z = t * .55; W.crystal.rotation.y = t; W.crystal.position.y = H(0, 0) + 2.45 + Math.sin(t * 1.5) * .08; W.boat.position.y = .42 + Math.sin(t * 1.2) * .07; W.boat.rotation.z = Math.sin(t * .9) * .05; SKY.skR.value = t * .00035; W.beam.rotation.y = t * .5;
    for (const k in W.lamps) { const l = W.lamps[k]; l.cr.rotation.y = t * .8; l.cr.position.y = l.y + (l.on ? Math.sin(t * 2 + l.x) * .08 : 0); }
    for (const s of W.spots) { if (!s.m.visible) continue; s.m.children.forEach((r, i) => { if (i > 2) { const a = t * .9 + s.x; r.position.x = Math.cos(a) * .5; r.position.z = Math.sin(a) * .5; r.rotation.y = -a + (0); return; } const k = (t * .5 + i / 3) % 1; r.scale.setScalar(.5 + k * 2.4); r.material.opacity = (1 - k) * .7; }); } };
  W.light = (k, on) => { const l = W.lamps[k]; l.on = on; l.m.color.set(on ? '#8ffbe0' : '#77718c'); l.g.visible = on; };
  W.lhOn = on => { W.lightM.color.set(on ? '#fff6c4' : '#6b6780'); W.lhGlow.visible = W.beam.visible = on; };
  return W;
}
export function collide(p, r) {
  for (const c of circles) { if (c.off) continue; const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } }
  for (const b of boxes) { const dx = p.x - b.x, dz = p.z - b.z; let lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; const ox = b.w + r - Math.abs(lx), oz = b.d + r - Math.abs(lz); if (ox > 0 && oz > 0) { if (ox < oz) lx += Math.sign(lx) * ox; else lz += Math.sign(lz) * oz; p.x = b.x + lx * b.c + lz * b.s; p.z = b.z - lx * b.s + lz * b.c; } }
}
export const inBox = (x, y, z, m = .3) => boxes.some(b => { if (y > b.h) return false; const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c - dz * b.s) < b.w + m && Math.abs(dx * b.s + dz * b.c) < b.d + m; });
