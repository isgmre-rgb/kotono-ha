// 画質「最高」のときの、形の作りこみ。丸いものの面を細かくし、木には葉を1枚ずつ、地面には草を1本ずつ生やす
import * as T from 'three';
import { HD } from './look.js'; import { SKY, DETP, time } from './real.js';
export { HD };
const V = (x, y, z) => new T.Vector3(x, y, z), TAU = Math.PI * 2;
const same = (a, b) => { const p = a.attributes.position?.array, q = b.attributes.position.array; if (!p || p.length !== q.length) return false; for (let i = 0; i < p.length; i += 1) if (Math.abs(p[i] - q[i]) > 1e-6) return false; return true; };
const MK = { // 部品の種類ごとの、作り直し方 [面を増やす条件, k倍で作る]
  CylinderGeometry: (p, k) => [p.radialSegments, () => new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, Math.round(p.radialSegments * k), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength)],
  ConeGeometry: (p, k) => [p.radialSegments, () => new T.ConeGeometry(p.radius, p.height, Math.round(p.radialSegments * k), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength)],
  SphereGeometry: (p, k) => [p.widthSegments, () => new T.SphereGeometry(p.radius, Math.round(p.widthSegments * k), Math.round(p.heightSegments * k), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength)],
  TorusGeometry: (p, k) => [p.tubularSegments, () => new T.TorusGeometry(p.radius, p.tube, Math.min(16, Math.round(p.radialSegments * k)), Math.round(p.tubularSegments * k), p.arc)],
  CapsuleGeometry: (p, k) => [p.radialSegments, () => new T.CapsuleGeometry(p.radius, p.height, Math.round(p.capSegments * 1.5), Math.round(p.radialSegments * k), p.heightSegments || 1)],
  LatheGeometry: (p, k) => [p.segments, () => new T.LatheGeometry(p.points, Math.round(p.segments * k), p.phiStart, p.phiLength)],
};
// 丸い部品なら、面を増やしたものを返す。とがった形（面数の少ない柱など）と、作ったあとで曲げた形は、そのまま返す
export function refine(g, size = 1) {
  if (!HD || !g.parameters || !MK[g.type]) return g; g.computeBoundingBox(); const s = g.boundingBox.getSize(V()).length() * size; if (s < .16) return g; const [n, ] = MK[g.type](g.parameters, 1); if (n < 5 || n > 44) return g; const k = Math.min(2.2, 52 / n, s < .5 ? 1.6 : 2.2); if (n < 8 && (g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') && s > .8) return g;
  const o = MK[g.type](g.parameters, 1)[1](); const ok = same(g, o); o.dispose(); return ok ? MK[g.type](g.parameters, k)[1]() : g;
}
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 葉のあつまり。at(R) は [場所, 外向き, 垂れる向き] を返す。l: 長さ、w: 幅
export function foliage(n, at, o = {}) {
  const R = rnd(o.seed || 7), l0 = o.l || .26, w0 = o.w || .5, P = new Float32Array(n * 18), N = new Float32Array(n * 18), I = [], K = new Float32Array(n * 6), x = V(), y = V(), z = V(), p = V(), nn = V();
  for (let i = 0; i < n; i++) { const [c, d, dn] = at(R), l = l0 * (.7 + R() * .6), w = l * w0, lift = (o.lift ?? .42) + R() * .5; x.set(R() - .5, R() - .5, R() - .5).cross(d).normalize(); if (dn) { y.copy(dn); x.copy(d).cross(y).normalize(); y.addScaledVector(x, (R() - .5) * .9).normalize(); x.copy(d).cross(y).normalize(); } else y.copy(d).cross(x).normalize(); y.multiplyScalar(Math.cos(lift)).addScaledVector(d, Math.sin(lift)).normalize(); z.copy(x).cross(y); if (z.dot(d) < 0) { z.negate(); x.negate(); }
    const b = i * 6, jit = .82 + R() * .36; [[0, 0, 0], [-.42, .3, .1], [.42, .3, .1], [-.36, .66, .07], [.36, .66, .07], [0, 1, -.12]].forEach(([a, t, h], j) => { p.copy(c).addScaledVector(x, a * w).addScaledVector(y, t * l).addScaledVector(z, h * l); P.set([p.x, p.y, p.z], (b + j) * 3); nn.copy(d).addScaledVector(z, .35).addScaledVector(x, a * .5).normalize(); N.set([nn.x, nn.y, nn.z], (b + j) * 3); K[b + j] = jit * (.74 + .34 * t); }); I.push(b, b + 2, b + 1, b + 1, b + 2, b + 4, b + 1, b + 4, b + 3, b + 3, b + 4, b + 5); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(I); const ng = g.toNonIndexed(), kk = I.map(i => K[i]); g.dispose(); ng.userData.k = kk; return ng;
}
// 丸い茂み（blob の形）の表面に葉をつける
export const crownLeaves = (q, n, o = {}) => foliage(n, R => { const y = 1 - R() * (o.span || 1.72), a = R() * TAU, r = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(a) * r, y, Math.sin(a) * r), t = q.rad(d.x, d.y, d.z), e = .06, u = V(-Math.sin(a), 0, Math.cos(a)), v = d.clone().cross(u), S = (k, m) => { const w = d.clone().addScaledVector(u, k).addScaledVector(v, m).normalize(); return w.multiplyScalar(q.rad(w.x, w.y, w.z)); }, n0 = S(e, 0).sub(S(-e, 0)).cross(S(0, e).sub(S(0, -e))).normalize(); if (n0.dot(d) < 0) n0.negate(); return [d.multiplyScalar(t * (.94 + R() * .07)).add(V(...q.c)), n0]; }, o);
// ---------------------------------------------------------------- 草原。主人公のまわりにだけ生え、風でゆれ、歩くとよける
export function meadow(n = 24000, L = 46) {
  const g = new T.InstancedBufferGeometry(), P = [], N = [], K = [], I = [];
  for (let i = 0; i < 6; i++) { const t = i * 2.4 + .4, r = .04 + (i % 3) * .06, l = .15 + (i * 7 % 5) * .035, w = .017 + (i % 2) * .005, lean = .05 + (i % 3) * .05, cx = Math.cos(t) * r, cz = Math.sin(t) * r, d = t + 1.1, o = P.length / 3; for (const [k, y] of [[0, 0], [.5, .56], [1, 1]]) { const X = cx + Math.cos(d) * lean * k * k * 1.6, Z = cz + Math.sin(d) * lean * k * k * 1.6, W = w * (1 - k * k * .9); for (const s of k === 1 ? [0] : [-1, 1]) { P.push(X - Math.sin(d) * W * s, l * y, Z + Math.cos(d) * W * s); N.push(Math.cos(d) * .22 - Math.sin(d) * s * .25, 1, Math.sin(d) * .22 + Math.cos(d) * s * .25); K.push(y); } } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setIndex(I);
  const O = new Float32Array(n * 4), R = rnd(7), m0 = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) O.set([(i % m0 + R()) / m0, ((i / m0 | 0) + R()) / m0, R() * TAU, R()], i * 4); { for (let i = n - 1; i > 0; i--) { const j = R() * (i + 1) | 0; for (let k = 0; k < 4; k++) { const t = O[i * 4 + k]; O[i * 4 + k] = O[j * 4 + k]; O[j * 4 + k] = t; } } } g.setAttribute('aO', new T.InstancedBufferAttribute(O, 4)); g.instanceCount = n;
  const u = { gMap: { value: null }, gH: { value: null }, gP: { value: null }, gS: { value: new T.Vector4(150, 301, 128, 1.62) }, gI: { value: 1 }, gC: { value: new T.Vector2() }, gU: { value: V(0, 0, 0) }, uT: time, skD: SKY.skD, skC: SKY.skC, skS: SKY.skS }, m = new T.MeshStandardMaterial({ roughness: .78, side: T.DoubleSide, envMapIntensity: .8 }), l = L.toFixed(1), col = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
  m.onBeforeCompile = z => { Object.assign(z.uniforms, u); z.vertexShader = `attribute vec4 aO;attribute float aK;uniform sampler2D gMap,gP;uniform highp sampler2D gH;uniform vec4 gS;uniform float gI,uT;uniform vec2 gC;uniform vec3 gU;varying vec3 vTi;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
` + z.vertexShader.replace('#include <begin_vertex>', `vec3 transformed;{vec2 c=aO.xy*${l},w=c+floor((gC-c)/${l}+.5)*${l};float d=distance(w,gC);vec2 uv=w/gS.x+.5;vec3 k=texture2D(gMap,vec2(uv.x,1.-uv.y)).rgb;vec2 tx=(uv*(gS.y-1.)+.5)/gS.y;float hh=texture2D(gH,tx).r,e=1./gS.y,sl=length(vec2(texture2D(gH,tx+vec2(e,0.)).r-hh,texture2D(gH,tx+vec2(0.,e)).r-hh))/(gS.x*e);
float in1=step(abs(uv.x-.5),.49)*step(abs(uv.y-.5),.49),pd=texture2D(gP,w/gS.z+.5).r*4.+(n2(w*.7)-.5)*.22,g=in1*smoothstep(gS.w+.02,gS.w+.45,pd)*step(sl,.72);vec3 cl;
if(gI>.5){g*=step(.86+(n2(w*.6)-.5)*.3,hh)*step(7.75,length(w))*smoothstep(10.4,11.4,length(w-vec2(26.,-26.))+(n2(w*.45)-.5)*3.);cl=mix(${col('#93bf72')},${col('#a6cb7e')},smoothstep(.44,.56,n2(w*.16)));float b=n2(w*.33+9.);cl=mix(cl,${col('#86b56e')},smoothstep(.60,.70,b)*.7);cl=mix(cl,${col('#6fa46c')},(1.-smoothstep(9.,18.,length(w-vec2(-31.,-7.))+b*3.))*.75);}
else{g*=smoothstep(.05,.12,k.g-max(k.r,k.b))*step(.5,hh);cl=k;if(gI<-.5)g*=step(52.,length(w-vec2(0.,70.)))*(1.-step(abs(w.x),34.5)*step(117.5,w.y)*step(w.y,139.5));}
float pt=n2(w*.21+3.),s=g*smoothstep(${(L * .5).toFixed(1)},${(L * .36).toFixed(1)},d)*(.55+.5*aO.w+.75*pt);float a=aO.z,ca=cos(a),sa=sin(a);vec3 q=position*vec3(1.+d*.045,1.,1.+d*.045);q=vec3(q.x*ca-q.z*sa,q.y,q.x*sa+q.z*ca)*s;
float gu=sin(uT*.9+w.x*.13+w.y*.09)*.5+.5,sw=q.y*aK*(.35+.75*gu*gu);q.x+=(sin(uT*1.7+w.x*.5+w.y*.35)+.45*sin(uT*4.6+w.x*2.1))*sw*.55+sw*.25;q.z+=cos(uT*1.3+w.x*.4)*sw*.35;
vec2 hv=w-gU.xz;float hd=length(hv),pu=smoothstep(.62,.12,hd)*step(abs(gU.y-hh),1.);q.xz+=hv/max(hd,.01)*pu*.22*aK;q.y*=1.-.55*pu;transformed=vec3(w.x,hh-.015,w.y)+q;
vTi=cl*mix(.80,1.40,aK)*(.88+.26*fract(aO.w*7.3))*mix(vec3(1.),vec3(1.16,1.05,.72),step(.86,fract(aO.w*13.7))*aK)*vec3(.55,.53,.52);}`);
    z.fragmentShader = 'varying vec3 vTi;uniform vec3 skD,skC,skS;\n' + z.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vTi;').replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);').replace('#include <opaque_fragment>', `{vec3 v=normalize(vViewPosition),l=normalize((viewMatrix*vec4(skS,0.)).xyz);float b=pow(max(0.,dot(-v,l)*.5+.5),3.),lt=dot(reflectedLight.directDiffuse,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33)));outgoingLight+=diffuseColor.rgb*((skD*.5+skC*.1)*.30+vec3(1.1,1.15,.5)*skC*b*.5*smoothstep(0.,.4,lt));}\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'meadow1';
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.full = n;
  o.region = (map, size, N, HM, pop) => { if (!map.isTexture) { map = new T.Texture(map); map.colorSpace = T.SRGBColorSpace; map.needsUpdate = true; } const d = new Uint16Array(HM.length); for (let i = 0; i < d.length; i++) d[i] = T.DataUtils.toHalfFloat(HM[i]); const t = new T.DataTexture(d, N + 1, N + 1, T.RedFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { map, t, size, n: N + 1, pop }; };
  o.use = r => { u.gMap.value = r.map; u.gH.value = r.t; u.gP.value = r.pop.map; u.gS.value.set(r.size, r.n, r.pop.size, r.pop.w); u.gI.value = r.pop.isle ? 1 : r.pop.city ? -1 : 0; }; o.at = (x, z, h) => { u.gC.value.set(x, z); if (h) u.gU.value.copy(h); }; return o;
}
// ---------------------------------------------------------------- 面の細かい質感。色から素材を見分けて、木目・しっくい・石・うわぐすりを描き足す
export const DETAIL = `
float hg=0.,rgA=0.;
{ vec3 cs=sqrt(max(diffuseColor.rgb,vec3(0.)));float mx=max(cs.r,max(cs.g,cs.b)),mn=min(cs.r,min(cs.g,cs.b)),st=(mx-mn)/max(mx,.01);float px=length(fwidth(vO));float far=clamp(1.5-px*22.,0.,1.);
 if(far>0.){vec3 n=normalize(cross(dFdx(vO),dFdy(vO)));vec3 w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;
 float gn=smoothstep(.02,.07,cs.g-max(cs.r,cs.b)),kind=float(int(vM+.5)/4),wd=(1.-step(10.5,kind))*smoothstep(.27,.33,(cs.g-cs.b)/max(.02,cs.r-cs.b))*smoothstep(.28,.40,st)*step(cs.b,cs.g)*step(cs.g,cs.r)*smoothstep(.84,.76,cs.r)*(1.-gn),gy=(1.-smoothstep(.10,.18,st))*smoothstep(.80,.70,mx),pl=(1.-wd)*(1.-gy)*(1.-gn)*smoothstep(.66,.76,mx)*(1.-smoothstep(.22,.34,st));
 int ax=int(vM+.5)&3;vec3 q=vO;float L=wd>.5?6.:gy>.5?2.:5.;float sc=wd>.5?.9:gy>.5?.55:1.1;
 vec2 a=ax==0?q.xz:ax==1?q.yz:q.zx,b=ax==0?q.xy:ax==1?q.yx:q.zy,e=ax==0?q.yz:ax==1?q.xy:q.zx;vec2 ux=wd>.5?(ax==1?q.yz:ax==2?q.zy:q.zy):q.zy,uy=wd>.5?(ax==2?q.zx:q.xz):q.xz,uz=wd>.5?(ax==1?q.yx:q.xy):q.xy;
 vec4 t=texture(tA,vec3(ux*sc,L))*w.x+texture(tA,vec3(uy*sc,L))*w.y+texture(tA,vec3(uz*sc,L))*w.z;vec3 tm=t.rgb/tMean[int(L)];float lu=dot(tm,vec3(.3,.59,.11));
 float k=(wd*.85+gy*.75+pl*.42+.16*(1.-gn))*far;k=min(k,.9);diffuseColor.rgb*=mix(1.,clamp(lu,.35,1.7),k);
 float ma=n2(q.xz*.9+q.y*.7)*.6+n2(q.zy*2.3)*.4;diffuseColor.rgb*=1.+(ma-.5)*.14*far;
 hg=t.a*(wd*.006+gy*.016+pl*.0045)*clamp(1.6-px*40.,0.,1.);float glz=(1.-wd)*(1.-gy)*(1.-pl)*(1.-gn);rgA=wd*-.06+gy*.1+pl*.1-glz*.30+(t.a-.5)*.14; }}
`;
// ---------------------------------------------------------------- 木の描き分け。影は葉を減らした形で落とし、遠い木も葉を減らす
// 花箱の花と、つた。花は花びらを1枚ずつ作る
export function bloom5(b, p, r, col, m, n = 5, mid = '#ffd24a') { const f = V(...p); for (let i = 0; i < n; i++) { const a = i / n * TAU + p[0] * 9; b.add(new T.SphereGeometry(r * .62, 7, 5), col, { m, p: [f.x + Math.cos(a) * r * .62, f.y + Math.sin(a) * r * .62, f.z], s: [1, 1, .38], r: [0, 0, a] }); } return b.add(new T.SphereGeometry(r * .36, 7, 5), mid, { m, p: [f.x, f.y, f.z + r * .24] }); }
export const shadeM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); const LOD = []; let lt = 0; export const near = { k: 1 }; // 重いときは k を下げ、細かい形で描く範囲をせばめる
// 影のときだけ描く形。ふだんの描画では0枚にする。頂点は元の形と共有する
const SHG = new WeakMap(), onlySh = g => { let c = SHG.get(g); if (!c) { c = new T.BufferGeometry(); c.setAttribute('position', g.attributes.position); if (g.index) c.setIndex(g.index); c.boundingSphere = g.boundingSphere?.clone() || null; SHG.set(g, c); } return c; };
export function treeLod(o, hi, lo, sh) { // o: 描くメッシュ、sh: 影だけの形
  if (!HD) return; if (sh && o.castShadow) { sh = onlySh(sh); const s = o.isInstancedMesh ? new T.InstancedMesh(sh, shadeM, o.count) : new T.Mesh(sh, shadeM); if (o.isInstancedMesh) { s.instanceMatrix = o.instanceMatrix; s.computeBoundingSphere(); } s.castShadow = true; s.receiveShadow = false; s.renderOrder = -9; s.onBeforeShadow = () => { sh.drawRange.count = Infinity; }; s.onBeforeRender = () => { sh.drawRange.count = 0; }; o.castShadow = false; o.add(s); o.shadeOf = s; } if (lo) { o.hi2 = hi; o.lo2 = lo; LOD.push(o); }
}
export function lodTick(p, dt) { if ((lt -= dt) > 0) return; lt = .3; const c = V(); for (const o of LOD) { const b = o.boundingSphere || o.geometry.boundingSphere; if (!b) { o.geometry.computeBoundingSphere(); continue; } c.copy(b.center).applyMatrix4(o.matrixWorld); const r = o.isInstancedMesh ? b.radius : 1; o.geometry = Math.hypot(c.x - p.x, c.z - p.z) - r < 24 * near.k ? o.hi2 : o.lo2; } }
