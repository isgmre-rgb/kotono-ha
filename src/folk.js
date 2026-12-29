// 絵本風の住人。部品 (people.bin) を組み合わせて、1人につき描画1回のモデルを作る。
import * as T from 'three';
import raw from './people.bin';
import { rng, ss } from './geo.js'; import { HD as FINE } from './look.js'; import { TX, DETP, SKY } from './real.js';
const SLOT = ['skin', 'cheek', 'eye', 'white', 'hair', 'mouth', 'a', 'b', 'c', 'd', 'p', 'shoe', 'sole', 'hat', 'band', 'metal', 'brow', 'iris', 'pupil', 'gear', 'geart'];
// 部品ファイルを読む。1つの部品は [頂点の始まり, 頂点数, 面の始まり, 面数, 遠くの面の始まり, 遠くの面数, 元データ]
export function readParts(raw) {
  const n = new DataView(raw.buffer, raw.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + n))), cut = l => { const b = raw.slice(at, at + l).buffer; at += l; return b; }; let at = 4 + n;
  const D = { pos: new Int16Array(cut(h.nv * 6)), idx: new Uint16Array(cut(h.ni * 2)), nor: new Int8Array(cut(h.nv * 3)), slot: new Uint8Array(cut(h.nv)) }; for (const k in h.parts) h.parts[k].push(D); return h.parts;
}
export const PT = readParts(raw);
export const MM = 1.6 / 1018.7;
import { weaponB } from './people.js'; import { M } from './geo.js';
const [ROOT, BODY, HEAD, EYES, MOUTH, AL, FL, AR, FR, LL, SL, LR, SR] = Array.from({ length: 13 }, (_, i) => i);
// 服ごとの、首・肩・腰の位置と、合わせる腕と脚 (mm)
export const BODIES = {
  tunic: { arm: 'a_long', legs: ['l_boot', 'l_trouser'] }, overall: { sh: [116, 575], neck: 648, arm: 'a_roll', legs: ['l_farm', 'l_boot'], hip: [62, 335] }, dress: { sh: [96, 560], arm: 'a_puff', legs: ['l_shoe'], hip: [58, 270], long: 1 }, child: { neck: 450, sh: [68, 392], hip: [46, 205], arm: 'a_child', legs: ['l_child'], kid: 1, long: 1 },
  sweater: { sh: [96, 572], arm: 'a_long', legs: ['l_trouser', 'l_boot'] }, vest: { arm: 'a_long', legs: ['l_trouser', 'l_boot'] }, robe: { arm: 'a_wide', legs: ['l_trouser'], long: 2 }, coat: { sh: [98, 572], arm: 'a_long', legs: ['l_trouser', 'l_boot'], long: 1 }, skirt: { arm: 'a_puff', legs: ['l_sock', 'l_shoe'], long: 1, bodyB: 1 }, yukata: { arm: 'a_wide', legs: ['l_geta'], long: 2 }, tee: { arm: 'a_tee', legs: ['l_short', 'l_trouser'] }, jacket: { sh: [98, 572], arm: 'a_long', legs: ['l_trouser', 'l_boot'] },
};
const TALL = new Set(['spiky', 'afro', 'buns', 'topknot', 'curly', 'quiff']), FULL = new Set(['chef', 'straw', 'beret', 'knit', 'cap', 'captain', 'bandana', 'sun', 'bowler', 'helmet', 'wizard', 'mush', 'turban']);
const SKIN = [['#f9d9be', '#f3a08f'], ['#f6cfae', '#f0a08c'], ['#eebf98', '#e2917a'], ['#dba67a', '#cf7f66'], ['#b97f57', '#a9604a'], ['#94603f', '#8a4a3a'], ['#6f4630', '#7a3d33']];
const HAIRC = ['#8a4f2a', '#5b3423', '#33262a', '#2a2c3a', '#c98a3c', '#e6b657', '#b5482a', '#a8683c', '#74503a', '#d99a6a'], GREY = ['#d9d5d2', '#b9b4b3', '#efece6', '#a39c9a'];
const EYEC = ['#2d3b36', '#4a2e25', '#2f4a6b', '#33291f', '#3d5a34', '#4b3a63'];
// 服の配色 [主, 縁, 差し色, 革, ズボン, 靴]
const CLOTH = [['#2f918b', '#f4e6c4', '#dd4b3e', '#7a4a2a', '#6a5542', '#8a5530'], ['#cf6b80', '#fbf0e6', '#f0b85a', '#a5662f', '#5a4a5c', '#7b3f34'], ['#7da453', '#f3ecc8', '#d98a3a', '#6b4326', '#4c6a99', '#6e5a3a'], ['#f2bf45', '#fff6df', '#4a90c9', '#8f5727', '#4a5a78', '#cf4a42'], ['#4c74b8', '#f1ead8', '#f0a94a', '#7a4a2a', '#3f4560', '#5a3b2a'], ['#d9683f', '#fbe9cf', '#3f7f86', '#6b4326', '#5b4a3e', '#4f3526'], ['#8a6cb8', '#f2e8f4', '#f3c95a', '#7a5136', '#4b4360', '#5a3b4a'], ['#b8473d', '#f6e6cc', '#4f7f5a', '#5f3d26', '#454a5c', '#4a2f24'], ['#e8dfc8', '#7f9bb0', '#c9566f', '#8f5727', '#7a6a55', '#6b4a32'], ['#5e9fb5', '#fdf6e6', '#e8705a', '#8a5a34', '#53617a', '#7a5a3c'], ['#3f5a4a', '#e6d7a8', '#c97b3a', '#5a3b24', '#5c5244', '#4a3626'], ['#e59aa8', '#fff4ea', '#6fa58a', '#a06a44', '#8a6a7c', '#a8574c'], ['#4a5468', '#d8cbb0', '#d8a13a', '#6b4a34', '#3a3f4c', '#3a2d28'], ['#a8c46a', '#fffbe6', '#e58a4a', '#80562f', '#6b5a48', '#7d5233']];
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
export const lighten = (h, k) => '#' + new T.Color(h).lerp(new T.Color(k < 0 ? '#201820' : '#ffffff'), Math.abs(k)).getHexString();
// 名簿の1人から見た目を決める。同じ人はいつも同じ姿になる
const used = new Set();
export function lookOf(r) {
  if (r.look) return r.look; const n = +r.id.slice(1);
  for (let tr = 0; ; tr++) {
    const q = rng(n * 977 + 13 + tr * 7919), pick = a => a[Math.min(a.length - 1, q() * a.length | 0)], { o, age } = r, kid = age === 'b' || age === 'g', old = age === 'M' || age === 'F', fem = age === 'f' || age === 'g' || age === 'F', B = BODIES[o.body], sk = pick(SKIN), cl = CLOTH[(n * 5 + (tr * 3)) % CLOTH.length], full = FULL.has(o.hat);
    let hair = o.hair || pick(age === 'F' ? ['part', 'bob', 'wavy', 'buns'] : age === 'M' ? ['bald', 'side', 'buzz', 'bowl'] : age === 'g' ? ['braids', 'tails', 'bob', 'buns', 'pony', 'sidebraid'] : age === 'b' ? ['spiky', 'bowl', 'side', 'curly', 'quiff', 'buzz'] : age === 'f' ? ['part', 'bob', 'long', 'pony', 'wavy', 'sidebraid', 'buns', 'curly', 'braids'] : ['spiky', 'side', 'buzz', 'quiff', 'curly', 'bowl', 'afro', 'topknot']);
    if (full && TALL.has(hair)) hair = fem ? pick(['bob', 'long', 'braids', 'wavy']) : pick(['side', 'buzz', 'bowl']);
    if (r.en === 'Maisie') return r.look = { ...lookOf(RESIDENTS_BY.Mabel), hat: 'flower', c: { ...lookOf(RESIDENTS_BY.Mabel).c, a: '#e59aa8' } };
    const hc = old ? pick(GREY) : pick(HAIRC), beard = o.beard || (age === 'M' && q() < .35 ? pick(['stache', 'goatee']) : age === 'm' && q() < .12 ? pick(['stache', 'goatee', 'beard']) : null), hatC = pick([cl[0], cl[2], '#f7efe0', '#c94f45', '#4a6a99', '#5a8a5a', '#d9a441']);
    const L = { body: o.body, arm: B.arm, leg: pick(kid && !B.kid && !B.long ? ['l_short', ...B.legs] : B.legs), hair, hat: o.hat || (fem && q() < .12 && !TALL.has(hair) ? 'bow' : q() < .05 ? 'leaf' : null), beard, glasses: !!o.glasses || (old && q() < .2), eyes: old && q() < .45 ? 'eyes2' : 'eyes', lash: fem && !kid && q() < .75, mouth: pick(['mouth', 'mouth', 'mouth', 'mouth2', 'mouth3']), brow: fem || kid ? 'brows' : pick(['brows', 'brow2']), freckle: q() < (kid ? .35 : .1), acc: o.acc,
      h: (kid ? (B.kid ? .95 : .73) + q() * .11 : (old ? .92 : fem ? .95 : 1) + q() * .13), w: kid ? .98 + q() * .1 : .9 + q() * (old || !fem ? .32 : .22), hd: kid ? (B.kid ? 1 : 1.2) : .94 + q() * .09, stoop: old ? .05 + q() * .1 : 0, ew: .86 + q() * .26, eh: .8 + q() * .28, eyU: (q() - .5) * 8, kid, old,
      c: { skin: sk[0], cheek: sk[1], eye: pick(EYEC), white: '#ffffff', hair: hc, mouth: '#a8433c', a: cl[0], b: cl[1], c: cl[2], d: cl[3], p: cl[4], shoe: cl[5], sole: lighten(cl[5], -.45), hat: hatC, band: hatC === cl[2] ? cl[1] : cl[2], metal: '#e8b84a', brow: old ? lighten(hc, -.35) : lighten(hc, -.25) } };
    const c = L.c; if (o.hat === 'chef') { c.hat = '#fbf4e6'; c.band = cl[0]; } if (o.hat === 'straw' || o.hat === 'sun') { c.hat = o.hat === 'sun' ? pick(['#f3dfa8', '#f7f0de', '#e9c46a']) : '#e9c46a'; } if (o.hat === 'helmet') { c.hat = pick(['#e8b13a', '#d8d4c8', '#d9683f']); } if (o.hat === 'leaf' || L.hat === 'leaf') c.band = '#7cc04b'; if (o.hat === 'flower') { c.hat = pick(['#ffffff', '#f7a9b8', '#f6d45a', '#c9a4e8']); c.band = '#6fa84f'; } if (o.hat === 'captain') { c.hat = '#f7f2e4'; c.band = '#34466b'; } if (L.hat === 'bow') c.hat = cl[2];
    if (o.glasses || L.glasses) c.metal = pick(['#e8b84a', '#4a3a34', '#7a8a96']); if (/doctor|scientist|veterinarian|chef$|nurse/.test(r.job)) { c.a = '#f7f4ec'; c.b = cl[2]; if (o.body === 'coat') c.b = '#c9c4b8'; } if (o.body === 'dress' && /florist|teacher|singer|countess/.test(r.job)) c.b = lighten(cl[2], .55); if (o.body === 'overall') c.p = pick(['#4c6a99', '#6a5542', '#57745c', '#7a4d55', '#3f4e6e']);
    const key = [L.body, L.hair, L.hat, L.beard, c.a, c.hair, c.skin].join(); if (used.has(key) && tr < 20) continue; used.add(key); return r.look = L;
  }
}
const RESIDENTS_BY = {}; export const enroll = list => list.forEach(r => { RESIDENTS_BY[r.en] = r; });
export const folkMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 });
folkMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vColor.rgb;').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*.22;\n#include <opaque_fragment>'); };
// 「最高」のとき: 肌・目・髪・布・革・金具を見分けて、それぞれの質感を描く
if (FINE) { const f0 = folkMat.onBeforeCompile; folkMat.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, TX, { skS: SKY.skS, skC: SKY.skC }); s.vertexShader = 'attribute float aS;flat varying float vS;varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aS;vO=position;');
  s.fragmentShader = 'flat varying float vS;varying vec3 vO;uniform vec3 skS,skC;\n' + DETP + s.fragmentShader.replace('diffuseColor.rgb*=vColor.rgb;', `diffuseColor.rgb*=vColor.rgb;
float hg=0.,rg=.82,mt=0.,kSk=0.,kHr=0.,kCl=0.;{int k=int(vS+.5);float px=length(fwidth(vO)),far=clamp(1.5-px*110.,0.,1.);vec3 n=normalize(cross(dFdx(vO),dFdy(vO))),w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;
if(k<2||k==5){kSk=1.;rg=.50;float m=n2(vO.xy*60.)*.5+n2(vO.zy*95.)*.5;diffuseColor.rgb*=1.+(m-.5)*.05*far;}
else if(k==2||k==3||k==17||k==18){rg=.07;}
else if(k==4||k==16){kHr=1.;rg=.44;float a=atan(vO.x,vO.z+.02),s=n2(vec2(a*46.+vO.y*9.,vO.y*5.))*.6+n2(vec2(a*120.-vO.y*14.,vO.y*9.))*.4;float s2=n2(vec2(a*17.,vO.y*2.5));diffuseColor.rgb*=mix(1.,(.62+.62*s)*(.86+.28*s2),max(far,.35));hg=s*.0013*far;}
else if(k==9||k==11||k==12){rg=.46;vec4 t=texture(tA,vec3(vO.zy*5.,2.))*w.x+texture(tA,vec3(vO.xz*5.,2.))*w.y+texture(tA,vec3(vO.xy*5.,2.))*w.z;diffuseColor.rgb*=mix(1.,.72+.56*t.a,far);hg=t.a*.0028*far;rg+=.22*(t.a-.5);}
else if(k==15||k==19){rg=.30;mt=.72;float s=n2(vO.xy*26.)*.6+n2(vO.zy*70.)*.4;diffuseColor.rgb*=.86+.28*s;rg+=.16*(s-.5);}
else{kCl=1.;rg=.92;vec4 t=texture(tA,vec3(vO.zy*7.,7.))*w.x+texture(tA,vec3(vO.xz*7.,7.))*w.y+texture(tA,vec3(vO.xy*7.,7.))*w.z;float wr=n2(vec2(vO.x*13.+vO.z*9.,vO.y*7.))*.6+n2(vO.xy*24.+vO.z*11.)*.4;diffuseColor.rgb*=mix(1.,t.r/tMean[7]*.35+.65,far*.9)*(.88+.24*wr);hg=(t.a*.0016+wr*.0065)*far;}}`)
  .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rg;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(hg>0.)normal=bumpN(-vViewPosition,normal,hg,faceDirection);')
  .replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition),l=normalize((viewMatrix*vec4(skS,0.)).xyz),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float lt=dot(reflectedLight.directDiffuse,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33))),nl=dot(normal,l),rm=1.-abs(dot(normal,V));
outgoingLight+=kSk*diffuseColor.rgb*vec3(.55,.17,.09)*skC*(smoothstep(-.45,.15,nl)*(1.-smoothstep(.15,.75,nl))*.34+pow(max(0.,dot(-V,l)),4.)*rm*.6);
vec3 h=normalize(l+V),tg=normalize(up-normal*dot(up,normal));float th=dot(tg,h),sp=pow(sqrt(max(0.,1.-th*th)),70.)*smoothstep(-.1,.5,nl);outgoingLight+=kHr*(diffuseColor.rgb*1.6+.05)*skC*sp*.55*smoothstep(0.,.3,lt+.1);outgoingLight+=kCl*diffuseColor.rgb*(skC*.2+.2)*pow(rm,2.6)*.55;}
#include <opaque_fragment>`); }; folkMat.customProgramCacheKey = () => 'folkh'; }
function rig(L) { const B = BODIES[L.body], sh = B.sh || [94, 572], hip = B.hip || [56, 335], neck = B.neck || 640, w = L.w, k = B.kid ? .76 : 1; return { sh: [sh[0] * w, sh[1]], hip: [hip[0] * w, hip[1]], neck, el: [45 * k, -105 * k], knee: hip[1] > 300 ? -175 : hip[1] > 220 ? -130 : -90, k, hd: L.hd * (B.kid ? 1.02 : 1) }; }
function buildGeo(L) {
  const G = rig(L), S = L.h * MM, hd = G.hd, jobs = [], add = (n, f, flip, w, own) => { if (!PT[n]) throw new Error('no part ' + n); jobs.push([PT[n], f, flip, w, own]); };
  const inBody = (x, y, z) => [x * L.w, y, z * L.w], inHead = (x, y, z) => [x * hd, G.neck + y * hd, z * hd], eyeAt = (x, y, z) => { const cx = x > 0 ? 63 : -63; return inHead(cx + (x - cx) * L.ew, 136 + L.eyU + (y - 136) * L.eh, z + (L.eh > 1 ? 1 : 0)); };
  const underHat = (x, y, z) => { const k = ss(196, 246, y); if (k) { const r = Math.hypot(x / 171, (y - 166) / 156, (z + 14) / 157); if (r > 1) { x += (x / r - x) * k; y += ((y - 166) / r + 166 - y) * k; z += ((z + 14) / r - 14 - z) * k; } } return inHead(x, y, z); }; // 帽子から髪がはみ出さないように
  add('b_' + L.body, inBody, 0, () => [[BODY, 1]]); for (const a of L.acc) add('x_' + a, BODIES[L.body].kid ? (x, y, z) => inBody(x * .74, y * .703, z * .8) : a === 'satchel' && L.body !== 'tunic' ? (x, y, z) => inBody(x * 1.07, y, z * 1.09) : inBody, 0, () => [[BODY, 1]]);
  for (const v of L.over || []) add(v === 'plate' ? 'hg_guard' : 'x_' + v, v === 'plate' ? (x, y, z) => inBody(x * 1.05, y - 150, z * 1.12) : v === 'bib' ? (x, y, z) => inBody(x, y, z * 1.05) : inBody, 0, () => [[BODY, 1]], L.oc[v]); // 物語の人の重ね着
  const H1 = () => [[HEAD, 1]]; add('skull', inHead, 0, H1); add('cheeks', inHead, 0, H1); add(L.brow, inHead, 0, H1); if (L.freckle) add('freckle', inHead, 0, H1);
  add(L.eyes, L.eyes === 'eyes' ? eyeAt : inHead, 0, () => [[EYES, 1]]); if (L.lash && L.eyes === 'eyes') add('lash', eyeAt, 0, () => [[EYES, 1]]); if (L.beard !== 'beard' && L.beard !== 'longbeard') add(L.mouth, inHead, 0, () => [[MOUTH, 1]]);
  if (L.beard) add(L.beard, inHead, 0, H1); if (L.glasses) add('glasses', inHead, 0, H1); add('h_' + L.hair, FULL.has(L.hat) ? underHat : inHead, 0, H1); if (L.hair === 'braids') add('braidtie', inHead, 0, H1); if (L.hair === 'tails') add('tailtie', inHead, 0, H1); if (L.hat) add('t_' + L.hat, inHead, 0, H1);
  const ey = G.sh[1] + G.el[1], ky = G.hip[1] + G.knee, bend = (A, y0, e) => y => { const t = ss(y0 + e, y0 - e, y); return [[A, 1 - t], [A + 1, t]]; };
  const armS = 1;
  for (const [s, A] of [[1, AL], [-1, AR]]) { add(L.arm, (x, y, z) => [s * (G.sh[0] + x * armS), G.sh[1] + y * armS, z * armS], s < 0, bend(A, ey, 28 * G.k)); if (L.over?.includes('plate')) add('hg_cap', (x, y, z) => [s * (G.sh[0] + x), G.sh[1] + y, z], s < 0, () => [[A, 1]], L.oc.plate); } for (const [s, A] of [[1, LL], [-1, LR]]) add(L.leg, (x, y, z) => [s * (G.hip[0] + x), G.hip[1] + y * legK(L, G), z], s < 0, bend(A, ky, 30 * G.k));
  return assemble(jobs, L.c, S);
}
// 部品をひとつの形にまとめる。jobs = [部品, 位置の関数, 左右反転, 骨の重み (y, x, z), 色の差しかえ]
export function assemble(jobs, colors, S) {
  let nv = 0, hi = 0, lo = 0; for (const [p] of jobs) { nv += p[1]; hi += p[3]; lo += p[5]; } const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), J = new Uint8Array(nv * 4), W = new Uint8Array(nv * 4), SL = FINE && new Uint8Array(nv), I = new (nv > 65535 ? Uint32Array : Uint16Array)(hi + lo), palOf = c => SLOT.map(k => lin(c[k] || '#ffffff').map(v => Math.round(Math.sqrt(v) * 255))), base = palOf(colors);
  let v = 0, a = 0, b = hi; for (const [p, f, flip, w, own] of jobs) { const [v0, n, i0, ni, j0, nj, { pos: POS, idx: IDX, nor: NOR, slot: SLT }] = p, pal = own ? palOf({ ...colors, ...own }) : base; for (let i = 0; i < n; i++) { const s = v0 + i, d = v + i, q = f(POS[s * 3] / 10, POS[s * 3 + 1] / 10, POS[s * 3 + 2] / 10); P[d * 3] = q[0] * S; P[d * 3 + 1] = q[1] * S; P[d * 3 + 2] = q[2] * S; N[d * 4] = flip ? -NOR[s * 3] : NOR[s * 3]; N[d * 4 + 1] = NOR[s * 3 + 1]; N[d * 4 + 2] = NOR[s * 3 + 2]; const c = pal[SLT[s]]; if (SL) SL[d] = SLT[s]; C[d * 4] = c[0]; C[d * 4 + 1] = c[1]; C[d * 4 + 2] = c[2]; C[d * 4 + 3] = 255; const r = w(q[1], q[0], q[2]); J[d * 4] = r[0][0]; W[d * 4] = Math.round(r[0][1] * 255); let left = 255 - W[d * 4]; for (let k = 1; k < r.length; k++) { J[d * 4 + k] = r[k][0]; left -= W[d * 4 + k] = k === r.length - 1 ? left : Math.min(left, Math.round(r[k][1] * 255)); } }
    const put = (o, m, t) => { for (let i = 0; i < m; i += 3) { I[t + i] = IDX[o + i] + v; I[t + i + 1] = IDX[o + i + (flip ? 2 : 1)] + v; I[t + i + 2] = IDX[o + i + (flip ? 1 : 2)] + v; } }; put(i0, ni, a); put(j0, nj, b); a += ni; b += nj; v += n; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); if (SL) g.setAttribute('aS', new T.BufferAttribute(SL, 1)); g.setIndex(new T.BufferAttribute(I, 1)); g.userData.lod = [[0, hi], [hi, lo]]; return g;
}
const legK = (L, G) => { const ref = L.leg === 'l_shoe' ? 270 : L.leg === 'l_child' ? 205 : 335; return G.hip[1] / ref; };
export class Folk {
  constructor(r) {
    const L = this.look = lookOf(r), G = this.rig = rig(L), S = L.h * MM; this.o = { h: L.h * (L.kid ? .8 : .92) }; this.res = r; this.root = new T.Group(); this.t = Math.random() * 9; this.speed = 0; this.act = null; this.actT = 0; this.em = null; this.emT = 0; this.blink = 1 + Math.random() * 4; this.ph = Math.random() * 6; this.talking = false;
    const w = [[0, 0, 0, -1], [0, G.hip[1], 0, 0], [0, G.neck, 0, 1], [0, G.neck + (136 + L.eyU) * G.hd, 135 * G.hd, 2], [0, G.neck + 84 * G.hd, 150 * G.hd, 2]]; for (const s of [1, -1]) { const k = w.length; w.push([s * G.sh[0], G.sh[1], 0, 1], [s * (G.sh[0] + G.el[0]), G.sh[1] + G.el[1], 0, k]); } for (const s of [1, -1]) { const k = w.length; w.push([s * G.hip[0], G.hip[1], 0, 0], [s * G.hip[0], G.hip[1] + G.knee, 0, k]); }
    const B = this.b = w.map(() => new T.Bone()); w.forEach((q, i) => { const p = q[3] < 0 ? [0, 0, 0] : w[q[3]]; B[i].position.set((q[0] - p[0]) * S, (q[1] - p[1]) * S, (q[2] - p[2]) * S); if (q[3] >= 0) B[q[3]].add(B[i]); }); this.root.add(B[0]); this.root.updateMatrixWorld(true); this.y0 = B[BODY].position.y; this.S = S;
    const m = this.bind = new T.SkinnedMesh(buildGeo(L), folkMat); this.skel = new T.Skeleton(B); m.bind(this.skel, new T.Matrix4()); m.boundingSphere = new T.Sphere(new T.Vector3(0, .85, 0), 1.5); m.boundingBox = new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2, 1)); m.castShadow = true; this.root.add(m); this.ol = { visible: false }; this.face = { lod: near => this.lod(near) }; this.lod(true);
    { const P = m.geometry.attributes.position; let y = 0; for (let i = 0; i < P.count; i += 4) y = Math.max(y, P.getY(i)); this.top = y; } this.hand = new T.Group(); this.hand.position.set(-26 * S, -104 * S, 14 * S); this.hand.rotation.x = 1.45; B[FR].add(this.hand); if (r.tool) this.tool(r.tool);
  }
  lod(near) { const k = near ? 0 : 1; if (this.lk === k) return; this.lk = k; const [a, n] = this.bind.geometry.userData.lod[k]; this.bind.geometry.setDrawRange(a, n); }
  play(a) { if (a === 'wave' || a === 'joy') { this.act = a; this.actT = 0; } }
  emote(e, t = 1.5) { this.em = e; this.emT = t; }
  tool(k) { this.held?.geometry.dispose(); this.held?.removeFromParent(); this.held = null; if (!(this.cur = k)) return; const m = this.held = new T.Mesh(weaponB(k).geo(), M.char); m.castShadow = true; m.scale.setScalar({ pan: .72, rod: .84, staff: .8 }[k] || .76); this.hand.add(m); }
  update(dt) {
    this.t += dt; const L = this.look, B = this.b, t = this.t, w = Math.min(1, this.speed / 1.2), D = BODIES[L.body], sk = D.long === 2 ? .42 : D.long ? .72 : 1, k = Math.min(1, dt * 12), go = (b, ax, v) => { const r = B[b].rotation; r[ax] += (v - r[ax]) * k; };
    this.ph += dt * (L.kid ? 9 : L.old ? 5.4 : 7) * w; const s = Math.sin(this.ph), c = Math.cos(this.ph), br = Math.sin(t * 1.8);
    let bx = L.stoop + w * .05, by = w * (.016 * Math.abs(c) - .008) * (L.kid ? 1.8 : 1), byw = s * .1 * w, bz = c * .04 * w + Math.sin(t * .8) * .018 * (1 - w), hx = -L.stoop * .7 + br * .02, hy = Math.sin(t * .37) * .16 * (1 - w) - byw * .8, hz = 0, aL = s * .55 * w + br * .02, aR = -aL, zL = .07, zR = -.07, eL = -.12 - w * .16, eR = eL, fz = 0, mo = 1, ey = 1;
    if (this.talking) { const q = .5 - .5 * Math.cos(t * 2.4); aR = -(.25 + .45 * q); eR = -(.2 + .9 * q); zR = -.14; aL = -.12 * q; hx += Math.sin(t * 6) * .04; hz = Math.sin(t * 2.1) * .05; mo = 1 + .8 * Math.abs(Math.sin(t * 9)) + .4 * Math.sin(t * 5.3); }
    if (this.act) { const a = this.actT += dt; if (this.act === 'wave') { const q = ss(0, .3, a) * (1 - ss(1.5, 1.9, a)); aR = -.24 * q; zR = -.07 - (L.kid ? 1.5 : 1.7) * q; eR = 0; fz = (-.33 + .38 * Math.sin(a * 11)) * q; hz = -.11 * q; mo = 1 + .8 * q; if (a > 1.9) this.act = null; } else { const j = Math.abs(Math.sin(a * 6.4)); by = j * .13; zL = 2; zR = -2; aL = aR = -.2; mo = 2; if (a > 1.4) this.act = null; } }
    let fzL = 0; if (this.cur) { if (this.talking || this.act === 'wave') { aL = aR; eL = eR; zL = -zR; fzL = -fz; } else if (!this.act) { aL = Math.max(-.3, aL); } fz = 0; aR = -.32; eR = -.75; zR = -.1; } // 右手に道具があるときは、左手で身ぶりをする
    if (this.emT > 0) { this.emT -= dt; const e = this.em; if (e === 'happy') mo = Math.max(mo, 1.6); if (e === 'wow') { ey = 1.12; mo = Math.max(mo, 1.9); } if (e === 'sad') { ey = .78; hx += .12; } if (e === 'angry') ey = .72; }
    if ((this.blink -= dt) < 0) { ey = L.eyes === 'eyes' ? .08 : 1; if (this.blink < -.11) this.blink = 1.6 + Math.random() * 3.6; }
    go(BODY, 'x', bx); go(BODY, 'y', byw); go(BODY, 'z', bz); B[BODY].position.y = this.y0 + by; go(HEAD, 'x', hx); go(HEAD, 'y', hy); go(HEAD, 'z', hz); go(AL, 'x', aL); go(AR, 'x', aR); go(AL, 'z', zL); go(AR, 'z', zR); go(FL, 'x', eL); go(FR, 'x', eR); go(FR, 'z', fz); go(FL, 'z', fzL);
    go(LL, 'x', -s * .47 * w * sk); go(LR, 'x', s * .47 * w * sk); go(SL, 'x', .66 * w * sk * Math.max(0, c)); go(SR, 'x', .66 * w * sk * Math.max(0, -c)); B[EYES].scale.y = ey; const ms = B[MOUTH].scale; ms.y += (mo - ms.y) * Math.min(1, dt * 22); ms.x = 1 - (ms.y - 1) * .12;
  }
  dispose() { this.tool(null); this.bind.geometry.dispose(); this.skel.dispose(); }
}
