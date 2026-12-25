import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const time = { value: 0 };
const gd = new Uint8Array([120, 120, 175, 215, 255, 255]);
export const ramp = new T.DataTexture(gd, 6, 1, T.RedFormat);
ramp.minFilter = ramp.magFilter = T.LinearFilter; ramp.needsUpdate = true;
export function toon(o = {}, sway = 0, rim = .22) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.uT = time;
    if (sway) s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      #else
        vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
      #endif
      float sw=${sway.toFixed(3)}*max(0.,position.y);
      transformed.x+=sin(uT*1.7+wp.x*.45+wp.z*.35)*sw; transformed.z+=cos(uT*1.3+wp.x*.3)*sw*.6;`);
    if (rim) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float rm=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=diffuseColor.rgb*rm*${rim.toFixed(2)};
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + sway + '_' + rim;
  return m;
}
export const M = { prop: toon(), leaf: toon({}, .018), grass: toon({ side: T.DoubleSide }, .16, 0), char: toon({}, 0, .3) };
export function outlineMat(w = .012, color = 0x3a2a3f) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+normalize(normal)*${w.toFixed(4)};`)
      .replace('#include <common>', '#include <common>\n'); };
  m.customProgramCacheKey = () => 'ol' + w; m.defines = { USE_OL: 1 };
  return m;
}
const c1 = new T.Color(), c2 = new T.Color(), c3 = new T.Color();
export class B {
  constructor() { this.p = []; }
  // o: p position, r euler, s scale, g second colour at the bottom, m extra matrix, ao(x, y, z) colour factor in local space
  add(geo, color, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (o.flat) { g.deleteAttribute('normal'); g.computeVertexNormals(); }
    const pos = g.attributes.position, n = pos.count, col = new Float32Array(n * 3);
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
    c1.set(color); c2.set(o.g ?? color);
    for (let i = 0; i < n; i++) { const t = o.g === undefined ? 1 : T.MathUtils.smoothstep((pos.getY(i) - y0) / (y1 - y0 || 1), 0, 1); c3.lerpColors(c2, c1, t); if (o.ao) c3.multiplyScalar(o.ao(pos.getX(i), pos.getY(i), pos.getZ(i))); col.set([c3.r, c3.g, c3.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    const s = o.s ?? 1, m = new T.Matrix4().compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]), o.o || 'XYZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
    g.applyMatrix4(m); if (o.m) g.applyMatrix4(o.m);
    this.p.push(g); return this;
  }
  box(w, h, d, c, o) { return this.add(new T.BoxGeometry(w, h, d), c, o); }
  cyl(a, b, h, c, o, n = 14) { return this.add(new T.CylinderGeometry(a, b, h, n), c, o); }
  ball(r, c, o, n = 14) { return this.add(new T.SphereGeometry(r, n, Math.max(8, n * .7 | 0)), c, o); }
  cone(r, h, c, o, n = 12) { return this.add(new T.ConeGeometry(r, h, n), c, o); }
  geo() { const g = mergeGeometries(this.p); this.p.forEach(x => x.dispose()); return g; }
  mesh(mat = M.prop, ol) {
    const g = this.geo(), m = new T.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true;
    if (ol) { const o = new T.Mesh(g, ol); m.add(o); } return m;
  }
}
// one closed skin around overlapping ellipsoids [x, y, z, rx, ry, rz], seen from the centre c. k: sharpness of the creases
export function blob(lobes, o = {}) {
  const { c = [0, 0, 0], k = 14, det = 10, bump } = o, E = lobes.map(([x, y, z, rx, ry = rx, rz = rx]) => ({ o: [(c[0] - x) / rx, (c[1] - y) / ry, (c[2] - z) / rz], r: [rx, ry, rz], p: [x, y, z] })), ts = new Float64Array(E.length);
  const hit = (x, y, z) => { let m = 0; E.forEach((e, i) => { const [a, b, d] = [x / e.r[0], y / e.r[1], z / e.r[2]], A = a * a + b * b + d * d, B2 = e.o[0] * a + e.o[1] * b + e.o[2] * d, O = e.o[0] ** 2 + e.o[1] ** 2 + e.o[2] ** 2, D = B2 * B2 - A * (O - 1); ts[i] = Math.max(0, -B2 / A + (D >= 0 ? Math.sqrt(D) / A : -(Math.sqrt(Math.max(0, O - B2 * B2 / A)) - 1) * 3 / Math.sqrt(A))); if (ts[i] > ts[m]) m = i; }); return m; };
  const rad = (x, y, z) => { const m = hit(x, y, z), t = ts[m]; let s = 0; for (const v of ts) s += Math.exp(k * (v - t)); return (t + Math.log(s) / k) * (bump ? 1 + bump(x, y, z) : 1); };
  const g0 = new T.IcosahedronGeometry(1, det); g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4), p = g.attributes.position; g0.dispose();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = rad(x, y, z); p.setXYZ(i, c[0] + x * r, c[1] + y * r, c[2] + z * r); } g.computeVertexNormals();
  const ao = (X, Y, Z) => { const x = X - c[0], y = Y - c[1], z = Z - c[2], l = Math.hypot(x, y, z) || 1, e = E[hit(x / l, y / l, z / l)], a = (X - e.p[0]) / e.r[0], b = (Y - e.p[1]) / e.r[1], d = (Z - e.p[2]) / e.r[2], q = (a * x + b * y + d * z) / (l * (Math.hypot(a, b, d) || 1)); return 1 - (o.dark ?? .3) * (1 - ss(.35, .92, q)); };
  return { g, ao, rad, c };
}
// round bar along a path, radius r0 -> r1, closed at both ends
export function tube(pts, r0, r1 = r0, n = 5, s = 6) {
  const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), fr = cv.computeFrenetFrames(n), p = [], ix = [];
  const ring = (q, i, r) => { for (let j = 0; j < s; j++) { const a = j / s * Math.PI * 2, v = q.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); p.push(v.x, v.y, v.z); } };
  for (let i = 0; i <= n; i++) ring(cv.getPoint(i / n), i, r0 + (r1 - r0) * i / n); const q = cv.getPoint(1).addScaledVector(fr.tangents[n], r1 * .62); ring(q, n, r1 * .62); const R = n + 2;
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < s; j++) { const a = i * s + j, b = i * s + (j + 1) % s; ix.push(a, b, a + s, b, b + s, a + s); }
  const e = cv.getPoint(1).addScaledVector(fr.tangents[n], r1 * .85), b0 = cv.getPoint(0), k = p.length / 3; p.push(b0.x, b0.y, b0.z, e.x, e.y, e.z); for (let j = 0; j < s; j++) { ix.push(k, (j + 1) % s, j); ix.push(k + 1, (R - 1) * s + j, (R - 1) * s + (j + 1) % s); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// noise
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v;
}
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3 + 1, y * 4.3 + 9) * .15;
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
