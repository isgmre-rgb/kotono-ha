// こだま山（ヒビキ島の火山）の形。南がくずれて口をあけた、後ろの高い火山。高さ、地面のしま模様、溶岩、がけの柱、煙を作る
import * as T from 'three';
import { noise, rng, ss, time } from './geo.js';
import { PLACES3 } from './data4.js';
import { HD } from './look.js';
const C0 = PLACES3.volcano, TAU = Math.PI * 2, lerp = T.MathUtils.lerp, wrap = a => a - TAU * Math.round(a / TAU);
export const VENT = { x: 14, z: -67, r: 5.2 }; // 火口の溶岩の池
const FLOOR = 13, RF = 12, RR = 19.5; // 火口の底の高さ、底の半径、ふちの半径
// 溶岩の川。a は向き、w は幅の半分、end はふもとの終わり（中心からの距離）
const FLOWS = [{ a: 2.42, w: 1.35, end: 38, s: 1.3 }, { a: .5, w: 1.15, end: 36, s: 3.1 }, { a: -2.86, w: 1.5, end: 44, s: 5.2 }, { a: -.62, w: 1.6, end: 47, s: 7.7 }];
const flowA = (f, r) => f.a + (Math.sin(r * .21 + f.s) * .085 + Math.sin(r * .47 + f.s * 2.3) * .035) * ss(RR, RR + 7, r);
const flowW = (f, r) => f.w * (.72 + .28 * Math.sin(r * .33 + f.s)) * (1 + 1.1 * ss(f.end - 7, f.end - 1.5, r));
const south = a => .5 + .5 * Math.sin(a); // 南で1、北で0
const foot = a => lerp(52, 39, south(a)) + Math.sin(a * 3 + 1) * 1.6;
const rim = a => { const c = Math.cos(a), s = Math.sin(a); return lerp(41, 23.5, ss(.02, .96, south(a))) + (noise(c * 2.1 + 9, s * 2.1 + 4) - .5) * 9 + (noise(c * 6.5 + 3, s * 6.5 + 8) - .5) * 5 - c * 1.8; };
const FALL = -Math.PI / 2; // 溶岩の滝がある向き（奥のがけ）
export const volR = (x, z) => Math.hypot(x - C0.x, z - C0.z);
export const volK = (x, z) => { const a = Math.atan2(z - C0.z, x - C0.x), f = foot(a); return ss(f + 1, f - 9, volR(x, z)); };
export function volcanoH(h, x, z) {
  const dx = x - C0.x, dz = z - C0.z, r0 = Math.hypot(dx, dz), a = Math.atan2(dz, dx), F = foot(a); if (r0 >= F) return h;
  const r = r0 + (noise(x * .13, z * .13) - .5) * 3.4 * ss(RF + 1, RF + 4, r0) * ss(F, F - 8, r0), top = rim(a);
  let y; if (r < RR) { // 火口のがけ。3段の岩だな
    const q = ss(0, 1, Math.max(0, (r - RF) / (RR - RF))), t = Math.max(0, Math.min(1, (r - RF) / (RR - RF))) * 3, l = Math.floor(t), st = (l + ss(.12, .72, t - l)) / 3; y = lerp(FLOOR, top, lerp(q, Math.min(1, st), .72));
  } else { const t = Math.max(0, (F - r) / (F - RR)); y = h + (top - h) * t ** 1.62;
    let nf = 1; for (const f of FLOWS) nf = Math.min(nf, ss(2.2, 6, Math.abs(wrap(a - flowA(f, r0))) * r0)); // 尾根と谷。溶岩の川のそばでは浅くする
    const w = a + (noise(r * .16, 3) - .5) * .22, g = Math.abs(2 * noise(Math.cos(w) * 5.2 + 20, Math.sin(w) * 5.2 + 11) - 1), g2 = Math.abs(2 * noise(Math.cos(w) * 12 + 5, Math.sin(w) * 12 + 31) - 1); y -= ((1 - g) ** 2 * 4.2 + (1 - g2) ** 2 * 1.5 - 1.3) * ss(0, .3, t) * ss(1, .82, t) * nf; }
  for (const f of FLOWS) { if (r0 < RR - 3.5 || r0 > f.end + 3) continue; const d = Math.abs(wrap(a - flowA(f, r0))) * r0, w = flowW(f, r0), k = ss(f.end + 2.5, f.end - 1, r0) * ss(RR - 3.5, RR - .5, r0); y += k * (-1.5 * ss(w + .7, w * .55, d) + .75 * ss(w + .1, w + .9, d) * ss(w + 2.9, w + 1.2, d) - 3 * ss(4.4, 1.2, d) * ss(3.4, .6, Math.abs(r0 - RR))); }
  if (r0 < RR + 1) { const d = Math.abs(wrap(a - FALL)) * r0; y -= 1.3 * ss(2.6, 1.1, d) * ss(RF - 1, RF + 1.5, r0); } // 滝のみぞ
  { const v = Math.hypot(x - VENT.x, z - VENT.z) + (noise(x * .5, z * .5) - .5) * 1.3; y += r0 < RF + 1.5 ? .85 * ss(8.6, 6.1, v) * ss(4.8, 5.7, v) - .7 * ss(5.7, 4.6, v) : 0; } // 池のふち
  if (z > -57 && z < -18) { const c = lerp(Math.min(h, 3.4), FLOOR, ss(-23, -48, z)), d = Math.abs(x - 14) + (noise(x * .24, z * .24) - .5) * 1.8; y = lerp(c, y, ss(3.6, 10.5, d)); } // 南のくずれた口。登り道
  return y;
}
// 地面の絵の色（0〜255）。k は火山でないときの色
export function volcanoCol(k, x, z, h, sl, w, mix, col) {
  const v = volK(x, z); if (v <= .02 || h < 1.4) return k; const n = noise(x * .16 + 7, z * .16), r = volR(x, z), m = ss(.42, .60, v * .8 + (n - .5) * .55 + sl * .16); if (m <= 0) return k;
  const c = mix(mix(col('#8d7f86', 1), col('#75686f', 1), ss(.35, .65, noise(x * .31, z * .31))), col('#96665c', 1), ss(28, 19, r + (n - .5) * 9) * .75); return mix(k, r < RF ? mix(c, col('#6b5b60', 1), .5) : c, m);
}
// 地面のシェーダーに足す。がけのしま模様、縦のひび、いおうの黄色、溶岩の照り返し。g は地面の色、e は道のふちまでの距離
export const VOLG = (() => { const g = h => { const c = new T.Color(h); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join(',')})`; }; return ` {vec2 v=p-vec2(${C0.x}.,${C0.z}.);float r=length(v);if(r<56.&&y>1.2){float a=atan(v.y,v.x),st=smoothstep(.84,.55,up),m=(1.-smoothstep(.02,.08,c0.g-max(c0.r,c0.b)))*smoothstep(1.2,3.2,y)*smoothstep(56.,45.,r)*smoothstep(-.4,.2,e);
 float b=y*.21+n2(p*.21)*.55+n2(p*1.3)*.09,q=fract(b),id=h2(vec2(floor(b),3.));vec3 c=mix(${g('#75656e')},${g('#a27a70')},step(.45,id));c=mix(c,${g('#c9a994')},smoothstep(.70,.74,q)*smoothstep(.93,.89,q)*step(.3,id));c*=mix(1.,.66,smoothstep(.10,.0,q));c*=.82+.36*n2(vec2(a*34.+n2(p*.4)*2.,y*.32));
 float inn=smoothstep(21.5,18.5,r);vec3 o=mix(${g('#6d5f69')},${g('#8b6a66')},smoothstep(.42,.62,n2(vec2(a*9.,r*.12+y*.07))));o=mix(o,${g('#a86f5c')},smoothstep(33.,20.,r+n2(p*.3)*9.)*.55);o*=.72+.5*n2(vec2(a*44.+n2(p*.5)*1.5,r*.22));o=mix(o,c,.16);
 g=mix(g,mix(o,c,inn),m*mix(.55+.4*st,st*.9,inn));g*=1.-.20*m*(1.-st)*smoothstep(.45,.7,n2(p*.55+9.));
 g=mix(g,${g('#e0cf84')},m*.30*smoothstep(.62,.80,n2(vec2(a*11.,y*.42+3.))*.7+n2(p*1.1+y*.6)*.35)*smoothstep(25.,19.,r)*smoothstep(10.,13.,r));
 float t=length(p-vec2(${VENT.x}.,${VENT.z}.));g=mix(g,${g('#ff7a34')},m*.55*smoothstep(8.6,5.2,t));
 float k2=smoothstep(56.,46.,r)*smoothstep(3.1,4.6,y)*smoothstep(.25,-.15,e);g=mix(g,mix(${g('#a08d8a')},${g('#c4aea2')},n2(p*1.1))*(.9+.2*n2(p*3.7)),k2*.9);}}
`; })();
function lavaMat(flow) { // 冷えた黒い皮のすき間が光る溶岩。flow は流れる川と滝
  const m = new T.MeshBasicMaterial({ side: T.DoubleSide }), hot = HD ? '1.4' : '1.'; m.onBeforeCompile = s => { s.uniforms.uT = time; s.vertexShader = 'attribute vec3 aF;varying vec3 vF,vLp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;vLp=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = `uniform float uT;varying vec3 vF,vLp;float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}\n` + s.fragmentShader.replace('#include <color_fragment>', `float u=abs(vF.x),L=vF.z;vec2 q=${flow ? 'vec2(vF.x*1.3,vF.y*mix(.42,.20,L)-uT*mix(.55,1.5,L)*(1.-.35*u*u))' : 'vLp.xz*.55+vec2(uT*.05,-uT*.03)'};float w=ln(q*1.3+4.),a=ln(q*vec2(1.6,1.)+w*1.4),b=ln(q*vec2(3.7,2.1)+w*2.);
float crk=smoothstep(.16,.02,abs(a-.5))+.55*smoothstep(.12,.0,abs(b-.5));float ed=smoothstep(.62,1.,u+(b-.5)*.35);float heat=clamp(${flow ? 'mix(.60,.78,L)-ed*.8+(a-.5)*1.25' : '.30+smoothstep(.42,.75,w)*.8-ed*.25'}+crk*.42,0.,1.);
vec3 lc=mix(vec3(.045,.018,.018),vec3(.62,.045,.008),smoothstep(.08,.42,heat));lc=mix(lc,vec3(1.,.24,.02),smoothstep(.36,.68,heat));lc=mix(lc,vec3(1.,.66,.16),smoothstep(.70,1.,heat));diffuseColor.rgb=lc*mix(1.,${hot},smoothstep(.35,.8,heat));`); }; m.customProgramCacheKey = () => 'lava' + flow; return m;
}
const crag = (seed, sharp) => { const g = new T.CylinderGeometry(sharp ? .16 : .5, 1, sharp ? 2.6 : 1.3, 7, sharp ? 4 : 2), p = g.attributes.position, k = q => Math.round(q * 50) / 50; for (let i = 0; i < p.count; i++) { const x = k(p.getX(i)), y = k(p.getY(i)), z = k(p.getZ(i)), n = q => noise(x * 1.7 + seed * 3 + q, z * 1.7 + y * 1.3 + q * 2) - .5; p.setXYZ(i, x + n(1) * .75 + (sharp ? .18 : 0) * y, y + n(5) * .5, z + n(9) * .75); } g.parameters = null; return g; };
export const cragGeo = () => { const g = crag(4, 0); g.translate(0, .45, 0); return g; }; // ふもとに転がる、角ばった岩
// 溶岩、柱のがけ、岩の先、煙を置く
export function buildVolcano({ scene, W, X, Y, solid, glow, puff }) {
  const R = rng(515), CX = C0.x, CZ = C0.z, RK = ['#75676f', '#83747a', '#665a63', '#8f7672'];
  const ribbon = (n, fn, L) => { const pos = [], f = [], ix = [], S = 6; let len = 0, px, py, pz; for (let i = 0; i <= n; i++) { const { x, y, z, nx, nz, w } = fn(i / n); if (i) len += Math.hypot(x - px, y - py, z - pz); [px, py, pz] = [x, y, z]; for (let s = 0; s <= S; s++) { const u = s / S * 2 - 1; pos.push(x + nx * w * u, y - Math.abs(u) ** 3 * .16, z + nz * w * u); f.push(u, len, L); } if (i < n) for (let s = 0; s < S; s++) { const k = i * (S + 1) + s; ix.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(f, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
  const lm = lavaMat(0), fm = lavaMat(1), y0 = FLOOR + .12;
  { // 池
    const n = 56, pos = [0, 0, 0], f = [0, 0, 0], ix = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = VENT.r + 1.1; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); f.push(1, 0, 0); ix.push(0, (i + 1) % n + 1, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(f, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, lm); m.position.set(VENT.x, y0, VENT.z); scene.add(m); solid(VENT.x, VENT.z, VENT.r + .7);
    glow(VENT.x, y0 + 2.4, VENT.z, 24, '#ff5a1c', 0, .42); for (let i = 0; i < 4; i++) glow(VENT.x + Math.cos(i * 1.6) * 3, y0 + .8, VENT.z + Math.sin(i * 1.6) * 3, 6, '#ff8a2c', 0, .3);
  }
  scene.add(new T.Mesh(ribbon(40, t => { const r = lerp(17.6, 9.9, t), z = CZ - r, g = Math.max(Y(CX - .6, z), Y(CX, z), Y(CX + .6, z)); return { x: CX + Math.sin(t * 7) * .12, y: Math.max(y0 + .05, g + .4), z, nx: 1, nz: 0, w: lerp(.95, 1.7, t) * (1 + .22 * Math.sin(t * 9 + 1) + .1 * Math.sin(t * 23)) }; }, 1), fm));
  for (const [o, t0, w] of [[-2.5, .3, .3], [2.2, .12, .36], [3.5, .5, .2]]) scene.add(new T.Mesh(ribbon(30, t => { const r = lerp(lerp(17.4, 10.6, t0), 10.6, t), x = CX + o * (1 - t * .35) + Math.sin(t * 8 + o) * .25, z = CZ - r; return { x, y: Math.max(y0 + .04, Y(x, z) + .22), z, nx: 1, nz: 0, w: w * (.4 + .6 * ss(0, .2, t)) }; }, .8), fm));
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, x = CX + u * 2.5, z = CZ - 17.7 + Math.abs(u) * .5, s = 1.1 + R() * .5; X.at(x, z).add(crag(90 + i, 0), RK[i % 4], { raw: 1, flat: 1, g: '#4c4148', p: [x, Y(CX, CZ - 17.7) + 1.9 - u * u * 2.3, z], s: [s, s * .8, s], r: [0, R() * 6, 0] }); } // 滝の出口の岩
  for (const [t, s] of [[17.4, 7], [13.4, 9], [11, 10]]) glow(CX, Y(CX, CZ - t) + 1, CZ - t + 1, s, '#ff6a20', 0, .34); // 奥のがけから落ちる滝
  for (const f of FLOWS) { const at = r => { const a = flowA(f, r); return [CX + Math.cos(a) * r, CZ + Math.sin(a) * r, a]; }; scene.add(new T.Mesh(ribbon(64, t => { const r = lerp(RR - 1.2, f.end, t), [x, z, a] = at(r); return { x, y: Math.max(Y(x, z) + .62, .12), z, nx: -Math.sin(a), nz: Math.cos(a), w: flowW(f, r) * (.55 + .45 * ss(0, .05, t)) * (1 - .8 * ss(.95, 1, t)) + .12 }; }, 0), fm)); for (let r = RR; r < f.end; r += 2.6) { const [x, z] = at(r); solid(x, z, flowW(f, r) + .3); } for (let r = RR + 2; r < f.end; r += 5.5) { const [x, z] = at(r); glow(x, Y(x, z) + 1, z, 6, '#ff6a20', 0, .26); }
    for (let i = 0; i < 7; i++) { const a = flowA(f, f.end) + (i - 3) * .062, r = f.end + .9 - Math.abs(i - 3) * .75, x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r; X.at(x, z).add(crag(20 + i, 0), i % 2 ? '#4c4148' : '#5a4b50', { raw: 1, flat: 1, p: [x, Math.max(Y(x, z), -.3) + .25, z], s: .55 + R() * .5, r: [0, R() * 6, 0] }); } }
  const notch = a => Math.abs(wrap(a - Math.PI / 2)); // 火口のがけの、六角の柱
  for (let row = 0; row < 3; row++) { const rr = RF - 1.2 + row * .92, n = Math.floor(rr * TAU / 1.02); for (let i = 0; i < n; i++) { const a = (i + row * .5) / n * TAU; if (notch(a) < .78 || Math.abs(wrap(a - FALL)) < .19) continue; const k = noise(Math.cos(a) * 3.4 + 8, Math.sin(a) * 3.4 + 2); if (k < .40) continue; const x = CX + Math.cos(a) * rr, z = CZ + Math.sin(a) * rr, h = (1.2 + (k - .40) * 17 + row * 2.1) * (.8 + R() * .4) * ss(.78, 1.25, notch(a)) + .5, b = X.at(x, z), c = RK[(i * 7 + row) % 4], s = .56 + R() * .06; b.add(new T.CylinderGeometry(s * .96, s, h + 1, 6), c, { raw: 1, flat: 1, g: '#5b4d56', p: [x, FLOOR + h / 2 - .5, z], r: [0, .5 * i, 0] }).add(new T.CylinderGeometry(s * .8, s * .97, .1, 6), '#a3929a', { raw: 1, flat: 1, p: [x, FLOOR + h + .04, z], r: [0, .5 * i, 0] }); if (!row && i % 2) solid(x, z, .8); } }
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + R() * .1; if (notch(a) < .5 || FLOWS.some(f => Math.abs(wrap(a - f.a)) < .2) || Math.abs(wrap(a - FALL)) < .16) continue; const r = RR + (R() - .5) * 1.6, x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r, s = .6 + R() * R() * 1.3; X.at(x, z).add(crag(i, i % 3 > 0), RK[i % 4], { raw: 1, flat: 1, g: '#5b4d56', p: [x, Y(x, z) + s * .1, z], s: [s, s * (.7 + R() * .5), s], r: [(R() - .5) * .3, R() * 6, (R() - .5) * .3] }); } // ふちのとがった岩
  for (let i = 0; i < 60; i++) { const a = R() * TAU, r = 23 + R() * 20; if (notch(a) < .42 || r > foot(a) - 3 || FLOWS.some(f => Math.abs(wrap(a - flowA(f, r))) * r < 3.6)) continue; const x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r, s = .5 + R() * R() * 1.7; X.at(x, z).add(crag(i + 60, i % 4 === 0), RK[i % 4], { raw: 1, flat: 1, g: '#5b4d56', p: [x, Y(x, z) + s * .1, z], s, r: [(R() - .5) * .5, R() * 6, (R() - .5) * .5] }); } // 斜面からつき出た岩
  for (let i = 0; i < 22; i++) puff(VENT.x + (R() - .5) * 6, y0 + 9, VENT.z + (R() - .5) * 6, 17 + R() * 12, { c: i % 3 ? '#b9aeb4' : '#8d8088', far: 500, h: 62, v: .026, a: .95 });
  W.embers = []; for (let i = 0; i < 18; i++) { const sp = glow(VENT.x, y0, VENT.z, .5, '#ffb040', 0, .85); W.embers.push({ sp, a: R() * TAU, r: 1 + R() * 5, k: R(), y: y0 }); }
}
