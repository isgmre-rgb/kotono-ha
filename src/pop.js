// ことのは町の、丸っこくて明るい見た目。家・木・噴水・街灯・柵・花と、町の地面の模様（葉っぱの形「ことのは」を目印にしている）
import * as T from 'three'; import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'; import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { B, blob, tube, rng, time } from './geo.js'; import { SKY } from './real.js';
const TAU = Math.PI * 2, C = T.Color, V2 = (x, y) => new T.Vector2(x, y), V3 = (x, y, z) => new T.Vector3(x, y, z);
export const POPR = 27; // 町の広さ。ここから外は、これまでの見た目のまま
export const inTown = (x, z, m = 0) => Math.hypot(x, z) < POPR + m;
const lt = (c, k) => '#' + new C(c).lerp(new C('#fff'), k).getHexString(), dk = (c, k) => '#' + new C(c).lerp(new C('#5a3b52'), k).getHexString();
// ---------------------------------------------------------------- materials: plain colours, soft shade, a little light around the edges
function popMat(sway = 0, o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .9, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: time, skD: SKY.skD, skC: SKY.skC });
    if (sway) s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
#else
 vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
#endif
 float sw=${sway.toFixed(3)}*max(0.,position.y);transformed.x+=sin(uT*1.3+wp.x*.35+wp.z*.25)*sw;transformed.z+=cos(uT*1.05+wp.x*.3)*sw*.6;`);
    s.fragmentShader = 'uniform vec3 skD,skC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{float rm=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);outgoingLight+=diffuseColor.rgb*((skD*.5+skC*.1)*.22+(skD+skC*.25)*rm*.26);}
#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'pop' + sway; return m;
}
export const PM = { prop: popMat(), leaf: popMat(.012), soft: popMat(.09) };
export function popGlass(emissive) { const m = new T.MeshStandardMaterial({ color: '#8fd0e6', roughness: .16, metalness: 0, envMapIntensity: 1.1 }); m.emissive = emissive; return m; } // 夜の明かりは、ほかの窓と同じ色を使う
export class PB extends B {
  add(g, c, o = {}) { return super.add(g, c, { t: 0, gr: [1.5, .73], ...o }); }
  rbox(w, h, d, c, o, r = .08) { return this.add(new RoundedBoxGeometry(w, h, d, Math.min(w, h, d) < .3 ? 1 : 2, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)), c, o); }
  ball(r, c, o, n = 12) { return this.add(new T.SphereGeometry(r, n, Math.max(4, n * .6 | 0)), c, o); }
  mesh(m = PM.prop) { return super.mesh(m); }
}
// ---------------------------------------------------------------- shapes
const puff = (sh, d, bv = .05, cs = 5, bs = 1) => { bv = Math.min(bv, d / 2 - .002); const g = new T.ExtrudeGeometry(sh, { depth: d - bv * 2, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: bs, curveSegments: cs }); g.translate(0, 0, bv - d / 2); return toCreasedNormals(g, .8); };
const arch = (w, h, r = .1) => { const s = new T.Shape(), a = w / 2, b = -h / 2, t = h / 2 - a * .92; s.moveTo(-a + r, b); s.lineTo(a - r, b); s.quadraticCurveTo(a, b, a, b + r); s.lineTo(a, t); s.bezierCurveTo(a, t + a * .62, a * .56, h / 2, 0, h / 2); s.bezierCurveTo(-a * .56, h / 2, -a, t + a * .62, -a, t); s.lineTo(-a, b + r); s.quadraticCurveTo(-a, b, -a + r, b); return s; };
const leafS = (l, w) => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w * .9, l * .12, w * .8, l * .68, 0, l); s.bezierCurveTo(-w * .8, l * .68, -w * .9, l * .12, 0, 0); return s; };
const leaf = (l, w, d = .06, q = 6) => puff(leafS(l, w), d, d * .45, q, q > 4 ? 2 : 1);
const at = (x, y, z, ry = 0) => { const m = new T.Matrix4().makeRotationY(ry); m.setPosition(x, y, z); return m; };
const sprout = (b, p, k = 1, c = '#8ed45c', m) => { b.cyl(.025 * k, .035 * k, .2 * k, dk(c, .2), { p: [p[0], p[1] + .08 * k, p[2]], m }, 6); for (const s of [-1, 1]) b.add(leaf(.46 * k, .26 * k, .07 * k), s > 0 ? c : lt(c, .22), { p: [p[0], p[1] + .15 * k, p[2]], r: [.12, 0, -s * .95], m }); return b; };
// ---------------------------------------------------------------- houses
export function popHouse(o, winM) {
  const b = new PB(), wb = new B(), { w, d, wall, roof, style = 0, trim = '#fffaf0', door } = o, base = .3, h = 2.62, rh = [2.35, 2.95, 2.1][style], r = rng(o.seed || 5), z0 = d / 2, wood = '#c98f62';
  b.rbox(w + .3, .62, d + .3, '#d9cdc3', { p: [0, .1, 0], g: '#b9aaa6' }, .2); b.rbox(w, h, d, wall, { gr: [1.7, .88], p: [0, base + h / 2 - .1, 0], g: dk(wall, .1) }, .3);
  b.rbox(w + .05, .5, d + .05, lt(o.skirt || roof, .5), { p: [0, base + .3, 0] }, .2);
  // 屋根：ふっくらした断面の厚い板に、丸いうろこ瓦を重ねる
  const H = base + h - .28, hw = w / 2 + .55, P = [[[1, 0], [1.0, .62], [.52, 1], [0, 1]], [[1, 0], [.62, .2], [.42, .92], [0, 1.02]], [[1, 0], [.86, .5], [.5, .92], [0, 1]]][style], cv = new T.CubicBezierCurve(...P.map(([x, y]) => V2(x * hw, y * rh))), N = 14, out = [], inn = [];
  for (let i = 0; i <= N; i++) { const p = cv.getPoint(i / N), t = cv.getTangent(i / N), n = V2(t.y, -t.x); out.push(p); inn.push(V2(Math.max(0, p.x - n.x * .24), p.y - n.y * .24)); }
  const rl = d + 1.0, sh = new T.Shape([...out, ...out.slice(0, -1).reverse().map(p => V2(-p.x, p.y)), ...inn.slice(0, -1).map(p => V2(-p.x, p.y)), ...inn.slice().reverse()]); b.add(puff(sh, rl, .09, 5, 2), lt(roof, .1), { p: [0, H, 0], g: dk(roof, .12) });
  { const g = [V2(w / 2 - .12, .7 - h)]; for (const p of inn) if (p.x < w / 2 - .12) g.push(V2(p.x, p.y + .06)); g.push(...g.slice().filter(p => p.x > 0).reverse().map(p => V2(-p.x, p.y))); b.add(puff(new T.Shape(g), d + .04, .06, 5, 2), wall, { gr: [1.7, .88], p: [0, H, 0] }); }
  { const L = cv.getLength(), rows = Math.round(L / .56), rw = L / rows, nz = Math.round((rl - .06) / .52), u = (rl - .06) / nz, s = new T.Shape(); s.moveTo(-rl / 2 + .03, 0); for (let i = 0; i < nz; i++) { const x = -rl / 2 + .03 + i * u; s.bezierCurveTo(x + u * .04, -.24, x + u * .96, -.24, x + u, 0); } s.lineTo(rl / 2 - .03, rw + .02); s.lineTo(-rl / 2 + .03, rw + .02); s.closePath(); const g = puff(s, .1, .035, 3, 1);
    for (let i = 0; i < rows; i++) { const k = (i + .38) / rows, p = cv.getPointAt(Math.min(1, k)), t = cv.getTangentAt(Math.min(1, k)), c = i % 2 ? roof : lt(roof, .16); for (const q of [-1, 1]) { const Y = V3(t.x * q, t.y, 0), n = V3(t.y * q, -t.x, 0); Y.addScaledVector(n, -.1).normalize(); const Z = n.clone().addScaledVector(Y, -n.dot(Y)).normalize(), X = Y.clone().cross(Z), m = new T.Matrix4().makeBasis(X, Y, Z); m.setPosition(p.x * q + n.x * .055, H + p.y + n.y * .055, 0); b.add(g, c, { m }); } } }
  b.add(new T.CapsuleGeometry(.17, rl - .2, 5, 12), lt(roof, .34), { p: [0, H + rh + .07, 0], r: [Math.PI / 2, 0, 0] }); for (const q of [-1, 1]) b.ball(.23, trim, { p: [0, H + rh + .09, q * (rl / 2 - .02)] }, 12);
  if (style === 1) sprout(b, [0, H + rh + .2, rl / 2 - .05], 1.15);
  // 窓
  const win = (x, y, z, ry, W = .82, HH = 1.02, e = {}) => { const m = at(x, y, z, ry); b.add(puff(arch(W + .26, HH + .24, .14), .16, .05), trim, { m }); wb.add(puff(arch(W, HH, .08), .2, .02), '#fff', { m }); b.rbox(.07, HH - .04, .24, trim, { m }, .03).rbox(W - .04, .07, .24, trim, { m, p: [0, -.04, 0] }, .03);
    if (e.box) { b.rbox(W + .42, .26, .32, wood, { m, p: [0, -HH / 2 - .16, .2] }, .1); const fc = e.box; for (let i = 0; i < 5; i++) b.ball(.13, i % 2 ? '#7cc95a' : '#93d868', { m, p: [(i - 2) * .22, -HH / 2 + .02, .2] }, 6); for (let i = 0; i < 5; i++) b.ball(.095, fc[i % fc.length], { m, p: [(i - 2) * .22 + (r() - .5) * .06, -HH / 2 + .14 + (i % 2) * .06, .27] }, 8); } else b.rbox(W + .36, .11, .26, trim, { m, p: [0, -HH / 2 - .14, .06] }, .05);
    if (e.shut) for (const s of [-1, 1]) { b.add(puff(arch(.4, HH + .06, .08), .09, .035), e.shut, { m, p: [s * (W / 2 + .36), 0, .03], r: [0, -s * .16, 0] }); b.add(leaf(.24, .15, .05), lt(e.shut, .55), { m, p: [s * (W / 2 + .36), -.1, .09], r: [0, -s * .16, 0] }); } };
  const fl = o.flowers || ['#ff8fae', '#fff3f0'], sc = o.shut || lt(roof, .12), yw = base + 1.38, wx = w * .335; for (const s of [-1, 1]) win(s * wx, yw, z0 + .01, 0, .78, 1, { box: fl }); for (const s of [-1, 1]) win(s * (w / 2 + .01), yw, 0, s * Math.PI / 2, .82, 1.02, { shut: sc }); for (const s of [-1, 1]) win(s * w * .22, yw, -z0 - .01, Math.PI, .8, 1, {});
  // 三角の壁には丸窓か、葉っぱの紋
  { const y = H + rh * .42; b.add(new T.TorusGeometry(.36, .085, 8, 24), trim, { p: [0, y, z0 + .05] }); if (o.id) { b.add(new T.CylinderGeometry(.36, .36, .1, 24), lt(roof, .72), { p: [0, y, z0 + .01], r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) b.add(leaf(.38, .22, .07), s > 0 ? '#7ccb58' : '#a5e07a', { p: [0, y - .19, z0 + .08], r: [0, 0, -s * .55] }); } else { wb.add(new T.CylinderGeometry(.34, .34, .1, 24), '#fff', { p: [0, y, z0 + .01], r: [Math.PI / 2, 0, 0] }); b.rbox(.06, .68, .15, trim, { p: [0, y, z0 + .01] }, .03).rbox(.68, .06, .15, trim, { p: [0, y, z0 + .01] }, .03); } }
  // 玄関
  const dc = door || dk(roof, .1), yd = base + .98; b.add(puff(arch(1.36, 2.16, .1), .22, .07), trim, { p: [0, yd, z0 + .03] }).add(puff(arch(1.06, 1.92, .08), .3, .05), dc, { p: [0, yd - .05, z0 + .04], g: dk(dc, .12) }); for (const s of [-1, 1]) b.rbox(.035, 1.3, .02, dk(dc, .25), { p: [s * .2, yd - .25, z0 + .195] }, .009); b.add(new T.TorusGeometry(.2, .045, 8, 20), trim, { p: [0, yd + .42, z0 + .2] }); wb.add(new T.CylinderGeometry(.19, .19, .04, 20), '#fff', { p: [0, yd + .42, z0 + .185], r: [Math.PI / 2, 0, 0] }); b.ball(.07, '#ffd25e', { p: [.36, yd - .12, z0 + .24] }, 10);
  b.rbox(1.9, .26, 1.0, '#eadfd2', { p: [0, .16, z0 + .5] }, .12).rbox(1.5, .22, .5, '#f5ece0', { p: [0, .3, z0 + .32] }, .1);
  { const n = 5, W = 1.9 / n; for (let i = 0; i < n; i++) b.add(new T.CapsuleGeometry(W * .5, .62, 3, 8), i % 2 ? '#fffaf0' : roof, { p: [(i - 2) * W, base + 2.32, z0 + .42], r: [Math.PI / 2 + .42, 0, 0], s: [1, 1, .42] }); }
  // えんとつ
  { const s = o.chim ?? 1, x = s * w * .27, y = H + rh * .78; b.add(new T.CylinderGeometry(.3, .34, 1.5, 16), lt(wall, .1), { p: [x, y, -d * .2], g: dk(wall, .15) }).add(new T.TorusGeometry(.29, .12, 8, 18), lt(roof, .3), { p: [x, y + .75, -d * .2], r: [Math.PI / 2, 0, 0] }).cyl(.24, .24, .06, '#6a5560', { p: [x, y + .76, -d * .2] }, 14); }
  // 郵便受けと植木鉢
  { const s = o.chim ? -1 : 1, x = s * (w / 2 - .1), z = z0 + .62; b.cyl(.24, .18, .34, '#e59a72', { p: [x, .3, z] }, 14).add(new T.TorusGeometry(.235, .045, 6, 16), '#f0b08a', { p: [x, .46, z], r: [Math.PI / 2, 0, 0] }).ball(.33, '#86cf5e', { p: [x, .72, z], g: '#5fae50' }, 12); for (let i = 0; i < 6; i++) b.ball(.075, fl[i % fl.length], { p: [x + Math.cos(i * 1.05) * .26, .78 + (i % 3) * .08, z + Math.sin(i * 1.05) * .26] }, 8); }
  const g = new T.Group(), m = b.mesh(); g.add(m); const wm = wb.mesh(winM); wm.castShadow = false; g.add(wm); return { g, h: H + rh };
}
// ---------------------------------------------------------------- plants
const crown = (b, L, top, low, c) => { const q = blob(L, { c, k: 9, det: 5, dark: .3 }); return b.add(q.g, top, { g: low, ao: q.ao, gr: [1.4, .76] }); };
export function popTree(v) { // 0 まる 1 ふたつ重ね 2 花の木 3 もみ
  const b = new PB(), bark = '#b5835f', r = rng(v * 7 + 2); if (v !== 3) { b.add(tube([[0, -.2, 0], [.03, .5, 0], [-.03, 1.2, .02], [0, 2, 0]], .3, .2, 7, 10), bark, { g: '#8d6350' }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5; b.ball(.2, bark, { p: [Math.cos(a) * .23, -.02, Math.sin(a) * .23], s: [1, .8, 1], g: '#8d6350' }, 8); } }
  if (v === 0) { crown(b, [[0, 2.75, 0, 1.25, 1.1, 1.25], [.85, 2.45, .25, .78], [-.8, 2.5, .3, .8], [.1, 2.45, -.85, .8], [.05, 2.4, .88, .76], [.12, 3.45, 0, .8]], '#9ade62', '#4fae5c', [0, 2.65, 0]); sprout(b, [.12, 4.16, 0], 1.25, '#b5ea74'); }
  if (v === 1) { crown(b, [[0, 2.35, 0, 1.4, .82, 1.4], [.9, 2.2, .5, .7, .6, .7], [-.9, 2.25, .3, .72, .6, .72], [0, 2.2, -.95, .7, .6, .7], [-.2, 2.2, 1, .66, .56, .66]], '#b4e069', '#62b356', [0, 2.35, 0]); crown(b, [[0, 3.45, 0, .98, .8, .98], [.5, 3.35, .3, .6], [-.5, 3.4, -.2, .6]], '#c6ea78', '#7cc45c', [0, 3.45, 0]); sprout(b, [0, 4.18, 0], 1.15, '#d3f08a'); }
  if (v === 2) { crown(b, [[0, 2.8, 0, 1.3, 1.02, 1.3], [.92, 2.6, .1, .8], [-.88, 2.62, .25, .82], [.1, 2.6, -.9, .8], [-.05, 2.55, .95, .78], [-.25, 3.4, .1, .82]], '#ffc3d6', '#f08fb2', [0, 2.75, 0]); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - (i + .5) / 26 * 1.5, q = Math.sqrt(Math.max(0, 1 - y * y)); b.ball(.12, i % 3 ? '#fff4f6' : '#ff9fbf', { p: [Math.cos(a) * q * 1.55, 2.85 + y * 1.18, Math.sin(a) * q * 1.55], s: [1, .75, 1] }, 5); } sprout(b, [-.25, 4.12, .1], 1.1, '#a8e070'); }
  if (v === 3) { b.cyl(.2, .27, 1, bark, { p: [0, .35, 0] }, 10); for (let i = 0; i < 4; i++) { const R = 1.5 - i * .33, y = .95 + i * .95; b.add(new T.LatheGeometry([[0, .0], [R * .72, .02], [R * .95, .1], [R, .24], [R * .86, .42], [R * .5, .92], [R * .2, 1.35], [0, 1.45]].map(p => V2(...p)), 18), i % 2 ? '#6fcb8a' : '#5cbb80', { p: [0, y, 0], g: '#3b9670' }); } sprout(b, [0, 5.1, 0], 1.1, '#b5ea74'); }
  return b.geo();
}
export const popBush = v => { const b = new PB(); crown(b, [[0, .32, 0, .62, .5, .62], [.45, .26, .15, .42, .36, .42], [-.45, .26, .1, .44, .38, .44], [.05, .24, .42, .4, .33, .4]], v ? '#a9df6a' : '#86d168', v ? '#5fb458' : '#46a45e', [0, .3, 0]); const c = v ? ['#fff', '#ffe37a'] : ['#ff9fb8', '#fff']; for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .35 + (i % 3) * .2, q = Math.sqrt(1 - y * y); b.ball(.075, c[i % 2], { p: [Math.cos(a) * q * .7, .32 + y * .48, Math.sin(a) * q * .64], s: [1, .7, 1] }, 6); } return b.geo(); };
export const popRock = () => { const b = new PB(); const q = blob([[0, .3, 0, .8, .58, .7], [.42, .22, .2, .45, .36, .42], [-.4, .2, .12, .46, .36, .44]], { c: [0, .28, 0], k: 7, det: 6 }); b.add(q.g, '#d6cfd6', { g: '#a49bab', ao: q.ao }).ball(.3, '#a5da72', { p: [-.1, .76, 0], s: [1.35, .42, 1.1] }, 10); return b.geo(); };
export const popTuft = () => { const b = new PB(); for (let i = 0; i < 4; i++) b.add(leaf(.24 + (i % 2) * .1, .085, .04, 2), i % 2 ? '#b2e46e' : '#8ed45f', { r: [.1, i * 1.7, (i - 1.5) * .42], g: '#62b356' }); return b.geo(); };
export const popFlower = v => { const s = new PB(), h = new PB(); s.cyl(.014, .018, .3, '#6fbf57', { p: [0, .15, 0] }, 5); for (const q of [-1, 1]) s.add(leaf(.2, .1, .03, 2), '#86cf5e', { p: [0, .04, 0], r: [0, q * .6, -q * .9] }); // 白い花びらに、株ごとの色をかける
  if (v) { h.ball(.115, '#fff', { gr: [1, 1.05], p: [0, .36, 0], s: [1, 1.15, 1], g: '#e8d8e0' }, 8); for (let i = 0; i < 3; i++) h.ball(.075, '#fff', { gr: [1, 1.05], p: [Math.cos(i * 2.1) * .06, .42, Math.sin(i * 2.1) * .06], s: [1, 1.5, 1] }, 6); } else { for (let i = 0; i < 5; i++) h.ball(.085, '#fff', { gr: [1, 1.05], p: [Math.cos(i * 1.257) * .095, .32 + Math.sin(i * 1.257) * .035, Math.sin(i * 1.257) * .085], s: [1, .5, 1] }, 7); s.ball(.06, '#ffd24a', { p: [0, .355, .01], s: [1, .75, 1] }, 8); } return [s.geo(), h.geo()]; };
// ---------------------------------------------------------------- things in the square
export function popFountain() {
  const b = new PB(), w = new PB(); b.add(new T.LatheGeometry([[0, 0], [2.18, 0], [2.32, .1], [2.34, .42], [2.3, .6], [2.16, .7], [2.0, .66], [1.94, .5], [1.94, .2], [0, .2]].map(p => V2(...p)), 40), '#f6ecdf', { g: '#d8c6bd' });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.add(leaf(.44, .26, .09), i % 2 ? '#8ccfb4' : '#b8e2c6', { m: at(Math.sin(a) * 2.31, .1, Math.cos(a) * 2.31, a) }); }
  b.add(new T.LatheGeometry([[0, 0], [.5, 0], [.44, .14], [.26, .34], [.24, .8], [.34, 1.0], [.9, 1.2], [1.08, 1.38], [1.06, 1.47], [.96, 1.45], [.8, 1.32], [0, 1.24]].map(p => V2(...p)), 28), '#fff6ea', { p: [0, .3, 0], g: '#dccabf' });
  w.cyl(1.96, 1.96, .06, '#7fdcea', { p: [0, .53, 0] }, 32).cyl(.92, .92, .06, '#a4ecf3', { p: [0, 1.66, 0] }, 24); for (let i = 0; i < 8; i++) { const m = new T.Matrix4().makeRotationY(i / 8 * TAU); w.add(tube([[.92, 1.74, 0], [1.18, 1.82, 0], [1.38, 1.5, 0], [1.46, .56, 0]], .05, .075, 8, 7), '#d2f7fa', { m }).ball(.13, '#fff', { m, p: [1.47, .57, 0], s: [1, .4, 1] }, 8); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4; w.cyl(.24, .24, .04, '#8ed46a', { p: [Math.cos(a) * 1.7, .58, Math.sin(a) * 1.7] }, 14).ball(.09, i ? '#ffc0d4' : '#fff', { p: [Math.cos(a) * 1.7, .65, Math.sin(a) * 1.7], s: [1, .8, 1] }, 8); } return [b, w];
}
export function popEmblem() { // ふきだしに葉っぱ：ことばの島のしるし
  const b = new PB(), s = new T.Shape(); s.absellipse(0, 0, .56, .44, -Math.PI * .5 + .32, Math.PI * 1.5 - .12, false); s.lineTo(-.14, -.7); s.closePath(); b.add(puff(s, .26, .1, 28), '#ffd45e', { g: '#ffb347' }); for (const f of [0, Math.PI]) for (const q of [-1, 1]) b.add(leaf(.44, .25, .08), q > 0 ? '#fffdf4' : '#fff4d0', { m: at(0, 0, 0, f), p: [0, -.24, .15], r: [0, 0, -q * .62] }); return b;
}
export function popLamp() { // すずらんの街灯
  const b = new PB(), l = new B(), c = '#5fae92'; b.cyl(.2, .27, .2, '#f3e8da', { p: [0, .06, 0] }, 16).add(new T.TorusGeometry(.19, .06, 8, 18), '#fff6ea', { p: [0, .17, 0], r: [Math.PI / 2, 0, 0] });
  b.add(tube([[0, .1, 0], [.02, 1.2, 0], [-.03, 2.2, 0], [.04, 2.95, 0], [.3, 3.22, 0], [.52, 3.08, 0]], .075, .04, 18, 9), c, { g: '#3f8a78' }); for (const s of [-1, 1]) b.add(leaf(.85, .3, .08), s > 0 ? '#84cc78' : '#a2dc84', { p: [0, .2, 0], r: [0, s * .3, -s * .42] }); b.add(leaf(.42, .2, .06), '#a2dc84', { p: [-.02, 2.1, 0], r: [0, .4, .9] });
  b.add(new T.LatheGeometry([[0, .2], [.12, .18], [.2, .06], [.23, -.12], [.31, -.26], [.29, -.28], [.2, -.14], [.17, .02], [0, .12]].map(p => V2(...p)), 18), '#fff8ec', { p: [.52, 2.88, 0] }); l.ball(.15, '#fff', { p: [.52, 2.71, 0] }, 12); return [b, l, [.52, 2.7, 0]];
}
export function popStall(red = '#ff8577') {
  const b = new PB(); for (const x of [-1.3, 1.3]) for (const z of [-.7, .7]) b.cyl(.075, .085, 2.2, '#fff6ea', { p: [x, 1.1, z] }, 10); b.rbox(2.95, .84, 1.2, '#e3a878', { p: [0, .47, .2], g: '#c98a62' }, .16).rbox(3.1, .14, 1.34, '#fff3e2', { p: [0, .9, .2] }, .06);
  const n = 8, W = 3.2 / n; for (let i = 0; i < n; i++) b.add(new T.CapsuleGeometry(W * .52, 1.75, 3, 8), i % 2 ? '#fffaf0' : red, { p: [(i - 3.5) * W, 2.36, .12], r: [Math.PI / 2 + .24, 0, 0], s: [1, 1, .5] });
  const fr = ['#ff6f61', '#ffb347', '#a6dc5a', '#ff8fae', '#c28be6', '#ffdc5a']; for (let i = 0; i < 3; i++) { b.rbox(.9, .16, .8, '#f0c08c', { p: [(i - 1) * .97, 1.02, .22] }, .06); for (let k = 0; k < 6; k++) { const x = (i - 1) * .97 + (k % 3 - 1) * .27, z = .06 + (k / 3 | 0) * .32; b.ball(.145, fr[i * 2 + (k / 3 | 0)], { p: [x, 1.17, z], s: [1, .94, 1] }, 10).add(leaf(.12, .07, .025, 2), '#6fbf57', { p: [x, 1.29, z], r: [0, k, -.7] }); } } return b;
}
export function popPot() { const c = new PB(); c.ball(.66, '#7b7f9c', { p: [0, .74, 0], s: [1, .86, 1], g: '#585b78' }, 22).add(new T.TorusGeometry(.53, .11, 10, 26), '#9599b8', { p: [0, 1.14, 0], r: [Math.PI / 2, 0, 0] }).cyl(.5, .5, .06, '#ffbe62', { p: [0, 1.13, 0] }, 20); for (const [x, z, k] of [[.15, .1, '#ff8a6a'], [-.2, -.12, '#a6dc5a'], [-.05, .25, '#fff0c0']]) c.ball(.11, k, { p: [x, 1.16, z] }, 8); for (const s of [-1, 1]) c.add(new T.TorusGeometry(.14, .045, 8, 14), '#9599b8', { p: [s * .7, .92, 0], r: [0, 0, 0] }); for (let i = 0; i < 6; i++) c.add(new T.CapsuleGeometry(.09, .6, 4, 8), '#c08a62', { p: [Math.cos(i) * .32, .12, Math.sin(i) * .32], r: [1.35, i, 0] }); for (const [x, z, s, k] of [[.24, .36, 1, '#ff9a5a'], [-.22, .38, .8, '#ffd25e'], [0, .48, .65, '#ffe89a']]) c.add(new T.SphereGeometry(.17, 10, 8), k, { p: [x, .24, z], s: [s, s * 1.5, s] }); return c; }
export function popAnvil() { const a = new PB(); a.cyl(.44, .5, .52, '#d39a6c', { p: [0, .26, 0], g: '#b17a58' }, 18).cyl(.38, .38, .03, '#f0c79a', { p: [0, .53, 0] }, 16).rbox(.5, .26, .36, '#8287a6', { p: [0, .64, 0] }, .1).rbox(.95, .24, .44, '#a3a8c4', { p: [0, .84, 0] }, .1).add(new T.CapsuleGeometry(.11, .34, 5, 10), '#a3a8c4', { p: [.56, .86, 0], r: [0, 0, 1.57] }); return a; }
export function popBoard() { const d = new PB(); for (const s of [-1, 1]) d.add(new T.CapsuleGeometry(.1, 1.95, 5, 10), '#c98f62', { p: [s * 1.02, 1, 0], g: '#a8714f' }); d.rbox(2.25, 1.3, .16, '#e9b98a', { p: [0, 1.36, 0] }, .1).rbox(2.0, 1.06, .18, '#f8dfb8', { p: [0, 1.36, .01] }, .07); const n = 7; for (let i = 0; i < n; i++) d.add(new T.CapsuleGeometry(.2, .34, 4, 10), i % 2 ? '#fffaf0' : '#ff8577', { p: [(i - 3) * .38, 2.15, .02], r: [Math.PI / 2 + .3, 0, 0], s: [1, 1, .55] }); for (const [x, y, c, k] of [[-.58, 1.42, '#fff', '#ff8fae'], [.06, 1.3, '#fff3b8', '#7cc9e8'], [.64, 1.42, '#e6f7d8', '#ffb347']]) d.rbox(.48, .62, .05, c, { p: [x, y, .11], r: [0, 0, x * .14] }, .02).ball(.055, k, { p: [x, y + .25, .15] }, 8).rbox(.3, .035, .02, '#c9b8b0', { p: [x, y + .06, .14], r: [0, 0, x * .14] }, .009).rbox(.3, .035, .02, '#c9b8b0', { p: [x, y - .08, .14], r: [0, 0, x * .14] }, .009); sprout(d, [0, 2.3, 0], .9); return d; }
export const popBarrel = b => (x, z, y = 1.66) => { b.add(new T.LatheGeometry([[0, 0], [.3, 0], [.36, .08], [.42, .4], [.36, .74], [.3, .82], [0, .82]].map(p => V2(...p)), 16), '#dba272', { p: [x, y, z], g: '#bd8460' }); for (const q of [.2, .62]) b.add(new T.TorusGeometry(.395, .035, 6, 20), '#fff1dc', { p: [x, y + q, z], r: [Math.PI / 2, 0, 0] }); };
export function popFence(b, x, z, y, a, L, last) { b.add(new T.CapsuleGeometry(.105, .62, 5, 10), '#fffaf0', { p: [x, y + .4, z], g: '#e9dccf' }); if (last) return; for (const h of [.34, .62]) b.add(new T.CapsuleGeometry(.05, L - .1, 4, 8), '#f3e6d6', { p: [x + Math.sin(a) * L / 2, y + h, z + Math.cos(a) * L / 2], r: [Math.PI / 2, a, 0], o: 'YXZ' }); }
export function popFlags(pts, h) { // 街灯から街灯へ渡す、葉っぱの旗
  const b = new PB(), cs = ['#ff9fb0', '#ffe07a', '#9fdc8a', '#8fd3ee', '#d3b0f0', '#fffaf0']; let q = 0; for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], y0 = h(x0, z0), y1 = h(x1, z1), D = Math.hypot(x1 - x0, z1 - z0), n = Math.round(D / .6), a = Math.atan2(-(z1 - z0), x1 - x0), f = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 2.95 - Math.sin(t * Math.PI) * .42, z0 + (z1 - z0) * t]; b.add(tube([0, .2, .4, .6, .8, 1].map(f), .016, .016, 16, 5), '#fff6ea'); for (let k = 1; k < n; k++) b.add(leaf(.3, .125, .03, 6), cs[q++ % 6], { p: f(k / n), r: [Math.PI, a, 0], o: 'YXZ' }); } return b;
}
// ---------------------------------------------------------------- ground
export function popPaths(dist) { // 道までの距離の表（64m四方、1目もり25cm、4mで打ち切り）
  const n = 256, d = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = Math.min(255, dist(((i + .5) / n - .5) * 64, ((j + .5) / n - .5) * 64) / 4 * 255); const t = new T.DataTexture(d, n, n, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const g3 = h => { const c = new C(h); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join(',')})`; };
export const POPG = `
float leafD(vec2 q,float l,float w){float r=(l*l+w*w)/(2.*w);return length(vec2(abs(q.x)+r-w,q.y))-r;} // 葉の形。l: 半分の長さ, w: 半分の幅
vec3 popGround(vec2 p,float px,out float k){
 float R=length(p);k=1.-smoothstep(${(POPR - 2).toFixed(1)},${(POPR + 2).toFixed(1)},R+(n2(p*.5)-.5)*3.);if(k<=0.)return vec3(0.);
 float aa=px*1.2+.004,pd=texture2D(popMap,p/64.+.5).r*4.+(n2(p*.7)-.5)*.22;
 float a=n2(p*.16),b=n2(p*.33+9.);vec3 g=mix(${g3('#86d05c')},${g3('#a5de68')},smoothstep(.44,.56,a));g=mix(g,${g3('#76c65a')},smoothstep(.60,.70,b)*.7);
 {vec2 c=p/.92,i=floor(c),f=fract(c)-.5;float h=h2(i),an=h2(i+3.)*6.283;f+=(vec2(h2(i+5.),h2(i+8.))-.5)*.36;f*=.92;for(int s=0;s<2;s++){float t=an+(s==0?.55:-.55);vec2 q=vec2(f.x*cos(t)-f.y*sin(t),f.x*sin(t)+f.y*cos(t));q.y-=.11;g=mix(g,h>.5?g*1.34:g*.72,smoothstep(aa,-aa,leafD(q,.11,.045))*.8*step(.38,h2(i+1.)));}}
 vec3 s=mix(${g3('#f4dcae')},${g3('#f9e8c4')},smoothstep(.4,.62,n2(p*.8+4.)));{vec2 c=p/.62,i=floor(c),f=fract(c)-.5;float h=h2(i+2.);f+=(vec2(h2(i+4.),h2(i+6.))-.5)*.5;s=mix(s,h>.5?${g3('#e6c792')}:${g3('#fff3d8')},smoothstep(aa,-aa,(length(f*vec2(1.,1.35))-.10*h2(i+7.)-.04)*.62)*step(.55,h2(i+9.)));}
 float e=pd-1.62;vec3 c=mix(s*mix(.80,1.,smoothstep(0.,-.32,e)),g*mix(1.20,1.,smoothstep(.0,.22,e)),smoothstep(-aa,aa,e)); // 草のふちを明るく、道のきわを少し暗くして、ふっくら見せる
 float q=R-7.35;if(q<.5){ // 広場：角の丸い石を輪に並べ、葉っぱの輪をひとつ入れる
  float w=.7,rr=floor(R/w),nn=max(6.,floor(6.283*(rr+.5)*w/.98)),A=atan(p.y,p.x)/6.2832+.5+rr*.137,cc=fract(A)*nn,id=floor(cc);vec2 f=vec2((fract(cc)-.5)*6.2832*(rr+.5)*w/nn,(fract(R/w)-.5)*w),hs=vec2(3.1416*(rr+.5)*w/nn,w*.5)-.045;float sd=length(max(abs(f)-hs+.14,0.))-.14,h=h2(vec2(rr,id));
  vec3 st=h<.3?${g3('#f2cfae')}:h<.62?${g3('#fae6c8')}:h<.84?${g3('#ecc3b4')}:${g3('#dfd3c2')};vec3 pl=mix(${g3('#c9a686')},st*mix(.90,1.03,smoothstep(0.,-.16,sd)),smoothstep(aa,-aa,sd));
  if(R>2.76&&R<4.6){float n=22.,t=(atan(p.y,p.x)/6.2832+.5)*n,u=(fract(t)-.5)*6.2832*3.68/n;vec2 v=vec2(u,R-3.68);float tt=mod(floor(t),2.)*2.-1.;float an=.42*tt;v=vec2(v.x*cos(an)-v.y*sin(an),v.x*sin(an)+v.y*cos(an));float l=leafD(v,.62,.27);vec3 lc=tt>0.?${g3('#8fcf9c')}:${g3('#bbe09a')};vec3 bg=mix(${g3('#c9a686')},${g3('#fbecd2')},smoothstep(aa,-aa,abs(R-3.68)-.87));pl=mix(bg,lc,smoothstep(aa,-aa,l));pl=mix(pl,lc*1.25,smoothstep(aa,-aa,abs(v.x)-.018)*step(l,-.05));}
  float ed=smoothstep(aa,-aa,abs(q+.13)-.15);pl=mix(pl,${g3('#fdeed6')},ed);c=mix(c,pl,smoothstep(aa,-aa,q));}
 return max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.22))*vec3(.56,.52,.50);}
`;
