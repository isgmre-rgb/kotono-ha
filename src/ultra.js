// パソコンの画質「最高」だけで使う描画。HDR で描いてから、すきまの陰、光のにじみ、光のすじ、会話のときのぼかし、色の仕上げを足す。
// 影は近くと遠くの2枚に分け、水面には1つ前の画面を映す。スマホと「きれい」以下では、このファイルの描画は動かない。
import * as T from 'three';
import { SunLight } from 'three/examples/jsm/lights/SunLight.js';
import { SKY, time } from './real.js';
export const WU = { uPC: { value: null }, uPV: { value: new T.Matrix4() }, uPW: { value: new T.Matrix4() }, uOn: { value: 0 } }; // 水面が読む、1つ前の画面とカメラ
// 影のふちを、12点で取ってやわらかくする（2枚の影を使うときだけ。ほかの画質は元のまま）
{ const k = 'shadowmap_pars_fragment', c = T.ShaderChunk[k], a = c.indexOf('shadow = (\n'), b = c.indexOf(') * 0.2;', a); if (a > 0 && b > a) T.ShaderChunk[k] = c.slice(0, a) + `
#if NUM_SUN_LIGHT_SHADOWS > 0
				shadow = 0.; for ( int i = 0; i < 12; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 12, phi ) * radius, shadowCoord.z ) );
				shadow /= 12.;
#else
				` + c.slice(a, b + 8) + '\n#endif\n' + c.slice(b + 8); else console.warn('shadow patch'); }
const OK = 'vec3 ok(vec3 c){return c.r+c.g+c.b<1e4?clamp(c,vec3(0.),vec3(12.)):vec3(.5);}\n';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', LIN = `uniform float uN,uF;float lin(float d){return uN*uF/(uF-d*(uF-uN));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const pass = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + f, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending }), U = v => ({ value: v }), V2 = () => new T.Vector2();
export class Ultra {
  constructor(rd, scene, cam, sun) {
    Object.assign(this, { rd, scene, cam, sun, on: false, lv: 0, dof: 0, focus: 5 });
    const L = this.sl = new SunLight('#fff', 1); L.castShadow = true; L.shadow.mapSize.set(3072, 3072); L.shadow.camera.far = 110; L.shadow.radius = 2.1; L.shadow.normalBias = .035; L.shadow.bias = -.00012; L.visible = false; scene.add(L);
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.q); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const nf = { uN: U(.1), uF: U(100) }; this.nf = nf;
    // 1つ前の画面: 色と、カメラからの距離
    this.mHist = pass({ tC: U(null), tD: U(null), uP: U(V2()), ...nf }, LIN + OK + `uniform sampler2D tC,tD;uniform vec2 uP;void main(){vec3 c=vec3(0.);float d=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*uP;c+=ok(texture2D(tC,v+o).rgb);}d=lin(texture2D(tD,v).r);gl_FragColor=vec4(c*.25,min(d,6e4));}`);
    // すきまの陰。深さだけから面の向きを出し、近い範囲と広い範囲の2つで調べる
    this.mAO = pass({ tD: U(null), uP: U(V2()), uI: U(new T.Matrix4()), uK: U(1), ...nf }, LIN + `uniform sampler2D tD;uniform vec2 uP,uK2;uniform mat4 uI;uniform float uK;
vec3 pos(vec2 u){float d=texture2D(tD,u).r;vec4 p=uI*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
void main(){float d0=texture2D(tD,v).r;if(d0>=.99999){gl_FragColor=vec4(1.,1.,1.,1.);return;}vec3 P=pos(v);float z=-P.z;if(z>140.){gl_FragColor=vec4(1.,1.,0.,1.);return;}
vec3 r=pos(v+vec2(uP.x,0.))-P,l=P-pos(v-vec2(uP.x,0.)),u=pos(v+vec2(0.,uP.y))-P,b=P-pos(v-vec2(0.,uP.y));vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
float ph=ign(gl_FragCoord.xy)*6.2832,occ=0.,oc2=0.;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;bool big=i%2==1;float R=big?1.5:.38;float a=float(i)*2.39996+ph;vec2 o=vec2(cos(a),sin(a))*sqrt(f)*R*uK/z;o=clamp(o,-.12,.12);o.x*=uP.x/uP.y;vec3 q=pos(v+o)-P;float dd=dot(q,q),vn=dot(q,N)-.012-z*.0012;float w=max(0.,1.-dd/(R*R*1.6));float k=max(0.,vn)*inversesqrt(dd+1e-4)*w;if(big)oc2+=k;else occ+=k;}
float ao=clamp(1.-occ/7.*2.3,0.,1.)*clamp(1.-oc2/7.*1.9,0.,1.);ao=mix(ao,1.,smoothstep(70.,140.,z));gl_FragColor=vec4(ao,fract(z*4.),floor(z*4.)/255./3.,1.);}`);
    this.mBlur = pass({ tA: U(null), uD: U(V2()) }, `uniform sampler2D tA;uniform vec2 uD;float z(vec4 c){return (c.b*765.+c.g)*.25;}void main(){vec4 c=texture2D(tA,v);float z0=z(c),s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(tA,v+uD*float(i));float k=exp(-float(i*i)*.12)*max(0.,1.-abs(z(q)-z0)/(.12+z0*.03));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.gb,1.);}`);
    // 光のにじみ
    this.mDown = pass({ tC: U(null), uP: U(V2()), uT: U(0) }, `uniform sampler2D tC;uniform vec2 uP;uniform float uT;vec3 s(float x,float y){return texture2D(tC,v+vec2(x,y)*uP).rgb;}void main(){vec3 c=s(0.,0.)*.125+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125+(s(0.,2.)+s(0.,-2.)+s(2.,0.)+s(-2.,0.))*.0625+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125;if(uT>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-uT)/max(l,1e-3);c/=1.+l*.06;}gl_FragColor=vec4(c,1.);}`);
    this.mUp = pass({ tC: U(null), tB: U(null), uP: U(V2()), uK: U(1) }, `uniform sampler2D tC,tB;uniform vec2 uP;uniform float uK;vec3 s(float x,float y){return texture2D(tC,v+vec2(x,y)*uP).rgb;}void main(){vec3 c=s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.);gl_FragColor=vec4(texture2D(tB,v).rgb+c/16.*uK,1.);}`);
    // 太陽からの光のすじ
    this.mRay = pass({ tH: U(null), uS: U(V2()), uL: U(1), uA: U(1) }, `uniform sampler2D tH;uniform vec2 uS;uniform float uL,uA;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 d=(uS-v);vec2 dl=d*uL/20.;float j=ign(gl_FragCoord.xy),s=0.,w=1.,W=0.;vec2 p=v+dl*j;for(int i=0;i<20;i++){vec4 h=texture2D(tH,p);float sky=step(900.,h.a)*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);s+=sky*w*(.25+.75*min(1.,dot(h.rgb,vec3(.33))));W+=w;w*=.955;p+=dl;}vec2 e=d*vec2(uA,1.);gl_FragColor=vec4(vec3(s/W*exp(-dot(e,e)*1.6)),1.);}`);
    // 仕上げ
    this.mOut = pass({ tC: U(null), tD: U(null), tA: U(null), tB: U(null), tR: U(null), tH: U(null), tM: U(null), uP: U(V2()), uB: U(.05), uR: U(0), uRC: U(new T.Color()), uAO: U(1), uDof: U(0), uFo: U(5), uE: U(.95), uNi: U(0), uMi: U(new T.Color()), uMk: U(0), uSV: U(new T.Vector3()), uI: U(new T.Matrix4()), uSh: U(.35), ...nf }, LIN + OK + `uniform sampler2D tC,tD,tA,tB,tR,tH,tM;uniform vec2 uP;uniform float uB,uR,uAO,uDof,uFo,uE,uNi,uMk,uSh;uniform vec3 uRC,uMi,uSV;uniform mat4 uI;
vec3 fit(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c*(uE/.6);vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
vec3 enc(vec3 c){return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));}
void main(){float d=texture2D(tD,v).r,z=lin(d);vec3 c=ok(texture2D(tC,v).rgb);
 float sky=step(.99999,d),ao=texture2D(tA,v).r;
 {vec3 n=(ok(texture2D(tC,v+vec2(uP.x,0.)).rgb)+ok(texture2D(tC,v-vec2(uP.x,0.)).rgb)+ok(texture2D(tC,v+vec2(0.,uP.y)).rgb)+ok(texture2D(tC,v-vec2(0.,uP.y)).rgb))*.25;vec3 q=c+(c-n)*uSh*(1.-sky);float m=max(c.r,max(c.g,c.b));c=clamp(q,c*.72,c*1.3+m*.02);}
 {float l=dot(c,vec3(.3,.59,.11));float k=mix(1.,ao,uAO*(1.-sky));vec3 t=pow(vec3(k),vec3(.92,1.,1.06));c*=mix(t,vec3(1.),smoothstep(.9,2.4,l)*.7);} // 陰には、少しだけ暖かい色を残す
 if(uDof>.01){float co=clamp((z-uFo*1.25)/(uFo*2.2+1.),0.,1.)*uDof;vec3 b=mix(texture2D(tH,v).rgb,texture2D(tM,v).rgb,smoothstep(.25,.9,co));c=mix(c,b,smoothstep(.02,.4,co));}
 {vec4 p=uI*vec4(v*2.-1.,1.,1.);vec3 r=normalize(p.xyz/p.w);float s=max(0.,dot(r,uSV));float f=1.-exp(-max(0.,z-14.)*.0021);c+=uMi*uMk*f*(1.-sky)*(.25+.75*pow(s,4.));} // 遠くほど、日ざしの色の空気がかかる
 c+=texture2D(tB,v).rgb*uB;c+=uRC*texture2D(tR,v).r*uR;
 vec3 o=enc(fit(c));float l=dot(o,vec3(.3,.59,.11));
 o=mix(vec3(l),o,1.09-.05*uNi);o=mix(o,o*o*(3.-2.*o),.34*(1.-.6*uNi));vec2 e=(v-.5)*vec2(1.05,.95);o*=1.-dot(e,e)*.26;
 o+=(ign(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(o,1.);}`);
    this.black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true; this.white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true;
  }
  // 夜は、近くの街灯3つが、まわりを本当に照らす
  lamps(gl, p, night, dt) { if (!this.pl) { this.pl = [0, 1, 2].map(() => { const l = new T.PointLight('#ffc27a', 0, 12, 1.5); this.scene.add(l); return l; }); this.lt = 0; } if ((this.lt -= dt) < 0) { this.lt = .4; const w = this.tv ||= new T.Vector3(); this.near = gl.filter(g => g.night && g.sp.parent?.visible !== false).map(g => { g.sp.getWorldPosition(w); return [w.distanceTo(p), w.x, w.y, w.z]; }).sort((a, b) => a[0] - b[0]).slice(0, 3); } this.pl.forEach((l, i) => { const n = this.near?.[i]; if (!n) { l.intensity = 0; return; } if (l.position.x !== n[1] || l.position.z !== n[3]) { if (l.intensity > .3) l.intensity *= .8; else l.position.set(n[1], n[2] - .8, n[3]); } else l.intensity += (night * 20 * Math.max(0, 1 - n[0] / 42) - l.intensity) * .1; }); }
  static can(rd) { return !!(rd.extensions.has('EXT_color_buffer_float') || rd.extensions.has('EXT_color_buffer_half_float')); }
  free() { for (const k of ['main', 'hist', 'a1', 'a2', 'ray']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); this[k] = null; } this.dn?.forEach(t => t.dispose()); this.up?.forEach(t => t.dispose()); this.dn = this.up = null; this.sz = ''; WU.uOn.value = 0; }
  set(on, lv = 0) { // lv: 重いときに下げる段階。0 全部、1 なめらかさと影の細かさを下げる、2 光のすじと水の映りこみもやめる
    if (this.on === on && this.lv === lv) return; this.on = on; this.lv = lv; this.sl.visible = on; this.sun.visible = !on; const s = lv > 1 ? 1536 : lv ? 2048 : 3072, S = this.sl.shadow; if (S.mapSize.x !== s) { S.mapSize.set(s, s); S.map?.depthTexture?.dispose(); S.map?.dispose(); S.map = null; } this.free(); if (!on) { S.map?.depthTexture?.dispose(); S.map?.dispose(); S.map = null; }
  }
  alloc(w, h) {
    const k = w + 'x' + h; if (this.sz === k) return; this.free(); this.sz = k; const hf = { type: T.HalfFloatType, depthBuffer: false, magFilter: T.LinearFilter, minFilter: T.LinearFilter, generateMipmaps: false }, H = v => Math.max(1, v >> 1);
    this.main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: this.lv ? 2 : 4, magFilter: T.LinearFilter, minFilter: T.LinearFilter }); const d = this.main.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); d.minFilter = d.magFilter = T.NearestFilter;
    let a = H(w), b = H(h); this.hist = new T.WebGLRenderTarget(a, b, hf); const ob = { ...hf, type: T.UnsignedByteType }; this.a1 = new T.WebGLRenderTarget(a, b, ob); this.a2 = new T.WebGLRenderTarget(a, b, ob); this.ray = new T.WebGLRenderTarget(H(a), H(b), hf);
    this.dn = []; this.up = []; for (let i = 0; i < 6 && Math.min(a, b) > 8; i++) { a = H(a); b = H(b); this.dn.push(new T.WebGLRenderTarget(a, b, hf)); this.up.push(new T.WebGLRenderTarget(a, b, hf)); }
  }
  go(m, rt) { this.q.material = m; this.rd.setRenderTarget(rt); this.rd.render(this.qs, this.qc); }
  // k: { night, hk (霧などの濃さ), dof, focus }
  render(k = {}) {
    const { rd, cam, sun, sl } = this, sz = rd.getDrawingBufferSize(V2()), w = sz.x, h = sz.y; this.alloc(w, h); const px = (t, x, y) => t.value.set(1 / x, 1 / y), hw = this.hist.width, hh = this.hist.height;
    sl.color.copy(sun.color); sl.intensity = sun.intensity; sl.position.copy(sun.position).sub(sun.target.position); sl.castShadow = sun.castShadow; this.nf.uN.value = cam.near; this.nf.uF.value = cam.far;
    const tm = rd.toneMapping, ac = rd.info.autoReset; rd.info.autoReset = false; rd.info.reset(); const S0 = rd.shadowMap, au = S0.autoUpdate; if ((this.fn = (this.fn || 0) + 1) % 2 && this.sl.shadow.map && !k.now) S0.autoUpdate = false; rd.setRenderTarget(this.main); rd.clear(); rd.render(this.scene, cam); S0.autoUpdate = au; rd.info.autoReset = ac; this.calls = rd.info.render.calls; this.tris = rd.info.render.triangles; rd.toneMapping = T.NoToneMapping; const sh = rd.shadowMap.autoUpdate; rd.shadowMap.autoUpdate = false;
    const C = this.main.texture, D = this.main.depthTexture; let u = this.mHist.uniforms; u.tC.value = C; u.tD.value = D; px(u.uP, w, h); this.go(this.mHist, this.hist);
    WU.uPC.value = this.hist.texture; WU.uPW.value.copy(cam.matrixWorldInverse); WU.uPV.value.copy(cam.projectionMatrix); WU.uOn.value = this.lv > 1 ? 0 : 1;
    u = this.mAO.uniforms; u.tD.value = D; px(u.uP, hw, hh); u.uI.value.copy(cam.projectionMatrixInverse); u.uK.value = cam.projectionMatrix.elements[5] * .5; this.go(this.mAO, this.a1);
    u = this.mBlur.uniforms; u.tA.value = this.a1.texture; u.uD.value.set(1 / hw, 0); this.go(this.mBlur, this.a2); u.tA.value = this.a2.texture; u.uD.value.set(0, 1 / hh); this.go(this.mBlur, this.a1);
    let s = this.hist; u = this.mDown.uniforms; this.dn.forEach((t, i) => { u.tC.value = s.texture; px(u.uP, s.width, s.height); u.uT.value = 0; this.go(this.mDown, t); s = t; });
    const n = this.dn.length; u = this.mUp.uniforms; s = this.dn[n - 1]; for (let i = n - 2; i >= 0; i--) { u.tC.value = s.texture; u.tB.value = this.dn[i].texture; px(u.uP, s.width, s.height); u.uK.value = .92; this.go(this.mUp, this.up[i]); s = this.up[i]; }
    // 太陽の画面上の位置
    const S = SKY.skS.value, p = this.tv ||= new T.Vector3(); p.copy(S).multiplyScalar(1000).add(cam.position).project(cam); const f = this.tf ||= new T.Vector3(); cam.getWorldDirection(f); const fr = f.dot(S), night = k.night || 0; let R = fr > 0 ? Math.min(1, fr * 2.2) * (1 - night * .85) * (1 - (k.hk || 0)) : 0; if (this.lv > 1) R = 0; const o = this.mOut.uniforms;
    if (R > .02) { u = this.mRay.uniforms; u.tH.value = this.hist.texture; u.uS.value.set(p.x * .5 + .5, p.y * .5 + .5); u.uL.value = .9; u.uA.value = w / h; this.go(this.mRay, this.ray); }
    o.tC.value = C; o.tD.value = D; o.tA.value = this.a1.texture; o.tB.value = s.texture; o.tR.value = R > .02 ? this.ray.texture : this.black; o.tH.value = this.dn[0].texture; o.tM.value = this.up[1]?.texture || s.texture; px(o.uP, w, h); o.uB.value = .012 + .020 * night; o.uR.value = R * .34; o.uRC.value.copy(SKY.skC.value).multiplyScalar(.7); this.dof += ((k.dof || 0) - this.dof) * .08; o.uDof.value = this.dof; if (k.focus) o.uFo.value += (k.focus - o.uFo.value) * .12; o.uE.value = rd.toneMappingExposure; o.uNi.value = night; o.uMi.value.copy(SKY.skC.value); o.uMk.value = .085 * (1 - night) * (1 - (k.hk || 0)); o.uSV.value.copy(S).transformDirection(cam.matrixWorldInverse); o.uI.value.copy(cam.projectionMatrixInverse);
    this.go(this.mOut, null); rd.toneMapping = tm; rd.shadowMap.autoUpdate = sh;
  }
}
// 水面の映りこみ。1つ前の画面の中で、反射した光の道すじをたどる
export const SSR = `uniform sampler2D uPC;uniform mat4 uPV,uPW;uniform float uOn;
float ssj(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 ssr(vec3 o,vec3 d){if(uOn<.5)return vec4(0.);float t=.25*(1.+ssj(gl_FragCoord.xy)),pt=0.;for(int i=0;i<26;i++){vec3 q=(uPW*vec4(o+d*t,1.)).xyz;if(q.z>-.1)return vec4(0.);vec4 c=uPV*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);float z=textureLod(uPC,u,0.).a,df=-q.z-z;if(df>0.&&df<(t-pt)*1.15+.15){float a=pt,b=t;for(int k=0;k<5;k++){float m=(a+b)*.5;q=(uPW*vec4(o+d*m,1.)).xyz;c=uPV*vec4(q,1.);u=c.xy/c.w*.5+.5;if(-q.z>textureLod(uPC,u,0.).a)b=m;else a=m;}if(abs(-q.z-textureLod(uPC,u,0.).a)>.12+t*.03)return vec4(0.);vec2 e=smoothstep(vec2(0.),vec2(.12,.08),u)*smoothstep(vec2(0.),vec2(.12,.03),1.-u);return vec4(min(textureLod(uPC,u,0.).rgb,vec3(4.)),e.x*e.y);}pt=t;t*=1.24;}return vec4(0.);}
`;
