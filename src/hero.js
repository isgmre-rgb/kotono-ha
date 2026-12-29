// 絵本風の主人公。住人と同じ作りの部品 (hero.bin と people.bin) を組み、動きは people.js の Char をそのまま使う。
// 頭の大きさは住人と同じで、体と手足が長い (約3.5頭身)。背は大人の住人より頭半分ほど高い。
import * as T from 'three';
import raw from './hero.bin';
import { ss, M } from './geo.js';
import { Char, shieldGeo } from './people.js';
import { PT, MM, readParts, assemble, folkMat, lighten } from './folk.js';
const HP = readParts(raw); for (const k of ['t_wizard', 'hg_guard', 'hg_cap']) PT[k] = HP[k]; // 物語の人も使う
const HIP = 0, SPN = 1, HD = 2, UL = 3, UR = 5, TL = 7, TR = 9, HAIR = 11, CAPE = 12, EYE = 13, SHUT = 14, M1 = 15, M2 = 16, M3 = 17, BL = 18, BR = 19;
const DIM = { hip: 430, waist: 548, sh: 722, neck: 790, elbow: 112, knee: 195, hd: .94 };
const HAIRS = { messy: 'spiky', bob: 'bob', short: 'side', pony: 'pony', long: 'long', twin: 'tails' };
const HATS = { straw: ['straw', '#e9c46a', '#dd4b3e'], ribbon: ['bow', '#dd4b3e', '#dd4b3e'], beret: ['beret', '#b8473d', '#b8473d'], helm: ['helmet', '#e8b13a', '#6b4326'], wizard: ['wizard', '#5b5fc0', '#f0c65c'], crown: ['crown', '#f3c74f', '#f3c74f'] };
const BRIM = new Set(['straw', 'beret', 'helmet', 'wizard']); // 髪を中に押しこむ帽子
const GEARS = { wood: ['#b98652', '#6b432c'], iron: ['#aeb8c4', '#67727f'], coat: ['#8f6b52', '#f7ebd8'], silver: ['#e2ecf6', '#6fb9c8'], gold: ['#f3c74f', '#fff3c4'], obsidian: ['#4a4560', '#b79bff'], shell: ['#f3d9cc', '#e08a7a'], bark: ['#7a5636', '#9ccf5f'], scale: ['#2f8f86', '#ff9a4a'], turtle: ['#5fa86a', '#e8cf8a'], paper: ['#f6ecd6', '#e8a08c'], indigo: ['#5f7fb8', '#fff4e2'], tome: ['#a8604a', '#f0cb78'] };
function heroGeo(o, fem, S) {
  const { neck, hd, sh: SY, hip, elbow, knee } = DIM, X = fem ? 82 : 92, jobs = [], add = (n, f, w, own, flip) => jobs.push([HP[n] || PT[n], f, flip, w, own]);
  const at = (x, y, z) => [x, y, z], one = b => () => [[b, 1]], head = (x, y, z) => [x * hd, neck + y * hd, z * hd];
  const tucked = (x, y, z) => { const k = ss(196, 246, y); if (k) { const r = Math.hypot(x / 171, (y - 166) / 156, (z + 14) / 157); if (r > 1) { x += (x / r - x) * k; y += ((y - 166) / r + 166 - y) * k; z += ((z + 14) / r - 14 - z) * k; } } return head(x, y, z); };
  const trunk = (y, x) => { const a = ss(60, 100, Math.abs(x)) * ss(655, 712, y) * .45; if (a) return [[SPN, 1 - a], [x > 0 ? UL : UR, a]]; const t = ss(500, 590, y); if (t) return [[HIP, 1 - t], [SPN, t]]; const k = ss(475, 385, y) * .5, l = ss(-50, 50, x); return k ? [[HIP, 1 - k], [TL, k * l], [TR, k * (1 - l)]] : [[HIP, 1]]; };
  const hang = (y, x, z) => { const k = ss(neck + 90, neck - 60, y) * ss(-70, -130, z); return [[HD, 1 - k], [HAIR, k]]; };
  add('hb_' + (fem ? 'f' : 'm'), at, trunk); add('hs_' + (fem ? 'f' : 'm'), at, trunk, { d: '#a8703a' }); add('h_scarf', at, one(SPN)); add('h_tail', at, y => { const k = ss(775, 690, y); return [[SPN, 1 - k], [CAPE, k]]; });
  add('h_skull', (x, y, z) => { const k = 1 - ss(95, 55, z) * .05; return head(x * k, y, z * k); }, one(HD)); add('h_cheeks', head, one(HD)); add('h_eyes', head, one(EYE)); add('h_eyes2', head, one(SHUT)); add('h_m1', head, one(M1)); add('h_m2', head, one(M2)); add('h_m3', head, one(M3)); add('h_brow', head, (y, x) => [[x > 0 ? BL : BR, 1]]); if (fem) add('lash', head, one(EYE), { eye: '#2a2023' });
  const hat = HATS[o.hat]; add(!HAIRS[o.style] || o.style === 'messy' ? 'hh_spiky' : 'h_' + HAIRS[o.style], hat && BRIM.has(hat[0]) ? tucked : head, hang); if (o.style === 'twin') add('tailtie', head, one(HD), { band: '#dd4b3e' });
  if (hat) add('t_' + hat[0], head, one(HD), { hat: hat[1], band: hat[2] }); else add('t_leaf', head, one(HD), { band: '#7cc04b' });
  const g = GEARS[o.gear], gc = g && { gear: g[0], geart: g[1] }; if (g) add(o.gear === 'coat' ? 'hg_fur' : 'hg_guard', fem ? (x, y, z) => [x * .95, y, z * .97] : at, trunk, gc);
  for (const [s, U, L] of [[1, UL, TL], [-1, UR, TR]]) {
    add('ha', (x, y, z) => [s * (X + x), SY + y, z], y => { const t = ss(SY - elbow + 26, SY - elbow - 26, y), c = ss(695, 750, y) * .4; return t ? [[U, 1 - t], [U + 1, t]] : [[U, 1 - c], [SPN, c]]; }, null, s < 0); if (g && o.gear !== 'coat') add('hg_cap', (x, y, z) => [s * (X + x), SY + y, z], () => [[U, .75], [SPN, .25]], gc, s < 0);
    add('hl', (x, y, z) => [s * (54 + x), hip + y, z], y => { const t = ss(hip - knee + 30, hip - knee - 30, y), c = ss(390, 445, y) * .6; return t ? [[L, 1 - t], [L + 1, t]] : [[L, 1 - c], [HIP, c]]; }, null, s < 0);
  }
  const red = new T.Color(o.top), hsl = red.getHSL({}), scarf = hsl.s > .4 && (hsl.h < .07 || hsl.h > .95) ? '#2f918b' : '#dd4b3e';
  return assemble(jobs, { skin: o.skin, cheek: '#' + new T.Color(o.skin).lerp(new T.Color('#e2604e'), .38).getHexString(), eye: '#2a2023', iris: lighten(o.eye, .12), pupil: '#1d1618', white: '#ffffff', hair: o.hair, brow: lighten(o.hair, -.25), mouth: '#a3403a', a: o.top, b: lighten(o.top, hsl.l > .72 ? -.42 : .72), c: scarf, d: '#6b4326', p: '#5d5349', shoe: '#8a5530', sole: '#4c2f1c', metal: '#e8b84a' }, S);
}
export class Hero extends Char {
  build() {
    const o = this.o, fem = !!o.lash, { hip, waist, sh, neck, elbow, knee, hd } = DIM, S = (fem ? 1.03 : 1.044) * MM, X = fem ? 82 : 92, e = 137, H = y => neck + y * hd;
    const D = [[0, hip, 0, -1], [0, waist, 0, 0], [0, neck, 0, 1], [X, sh, 0, 1], [X + 8, sh - elbow, 0, 3], [-X, sh, 0, 1], [-X - 8, sh - elbow, 0, 5], [54, hip, 0, 0], [54, hip - knee, 0, 7], [-54, hip, 0, 0], [-54, hip - knee, 0, 9], [0, H(110), -120, 2], [0, 765, -70, 1], [0, H(e), 128, 2], [0, H(e), 128, 2], [0, H(80), 138, 2], [0, H(86), 138, 2], [0, H(78), 138, 2], [62 * hd, H(191), 128, 2], [-62 * hd, H(191), 128, 2]];
    const B = this.bones = D.map(() => new T.Bone()); D.forEach(([x, y, z, p], i) => { const q = p < 0 ? [0, 0, 0] : D[p]; B[i].position.set((x - q[0]) * S, (y - q[1]) * S, (z - q[2]) * S); if (p >= 0) B[p].add(B[i]); }); this.root.add(B[0]); this.root.updateMatrixWorld(true);
    const m = this.bind = new T.SkinnedMesh(heroGeo(o, fem, S), folkMat); this.skel = new T.Skeleton(B); m.bind(this.skel, new T.Matrix4()); m.geometry.setDrawRange(...m.geometry.userData.lod[0]); m.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.8); m.boundingBox = new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2.4, 1)); m.castShadow = true; this.root.add(m); this.ol = { visible: false };
    [this.body, this.spine, this.head, this.aL, this.fL, this.aR, this.fR, this.lL, this.sL, this.lR, this.sR, this.hairB, this.cape] = B; this.hipY = this.base = hip * S; this.browY = B[BL].position.y;
    const eyeX = B[EYE].position.x, eyeY = B[EYE].position.y; this.face = { gx: 0, gy: 0, set: x => this.express(x), look: (x, y) => { B[EYE].position.x = eyeX + x * .45; B[EYE].position.y = eyeY + y * .45; }, lod() { }, dispose() { } }; this.setEx(0); this.gzT = 1; this.gz = [0, 0];
    this.hand = new T.Group(); this.hand.position.set(-8 * S, -156 * S, .004); this.hand.rotation.x = 1.45; this.fR.add(this.hand);
    if (o.shield) { const s = this.shield = new T.Mesh(shieldGeo(o.shield), M.char); s.castShadow = true; s.position.set(.085, -.13, .03); s.rotation.set(0, 1.45, 0); this.fL.add(s); s.visible = false; } if (o.tool) this.tool(o.tool);
  }
  // 表情 (chars.js の EX の番号): 0 普通 1 まばたき 2 よろこび 3 おどろき 4 かなしみ 5 いかり 6 話す 7 ほほえみ
  express(e) {
    const B = this.bones, show = (i, x, y = x) => B[i].scale.set(x || .001, y || .001, x || .001), shut = e === 1 || e === 2, down = e === 4 || e === 5, open = e === 2 ? 1 : e === 6 ? .72 : 0;
    show(EYE, shut ? 0 : 1, shut ? 0 : e === 3 ? 1.1 : e === 5 ? .84 : e === 4 ? .9 : 1); show(SHUT, shut ? 1 : 0); show(M1, open || e === 3 ? 0 : 1); B[M1].rotation.z = down ? Math.PI : 0; show(M2, open); show(M3, e === 3 ? 1.35 : 0);
    const tilt = e === 5 ? .32 : e === 4 ? -.3 : 0, up = { 2: .008, 3: .022, 4: .006, 5: -.012, 6: .004 }[e] || 0; for (const [b, s] of [[BL, 1], [BR, -1]]) { B[b].rotation.z = s * tilt; B[b].position.y = this.browY + up; }
  }
  update(dt) { this.base = this.ride ? .9 : this.hipY; super.update(dt); }
}
