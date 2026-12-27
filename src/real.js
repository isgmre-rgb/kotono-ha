// physically based look: textures, sky, water, ground, buildings, plants, grass. Every texture comes from tools/bake_tex.mjs
import * as T from 'three';
export const time = { value: 0 };
const C = T.Color, TAU = Math.PI * 2, V = (x, y, z) => new T.Vector3(x, y, z);
const NAMES = ['grass', 'dirt', 'rock', 'sand', 'pave', 'plaster', 'wood', 'cloth', 'water'];
export const TX = { tA: { value: null }, tN: { value: null }, tMean: { value: [] } }, PL = new T.DataTexture(new Uint8Array(4), 1, 1); export const SKY = { skA: { value: new C('#2b62b0') }, skB: { value: new C('#bcd6ea') }, skS: { value: V(.4, .6, .3).normalize() }, skC: { value: new C('#fff') }, skD: { value: new C('#fff') }, skT: { value: 0 }, skR: { value: 0 }, skK: { value: 1 }, skM: { value: null } };
const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, px = (i, w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
export async function loadTex() {
  const D = window.TEX, n = 512, L = NAMES.length, a = new Uint8Array(n * n * 4 * L), b = new Uint8Array(n * n * 4 * L), I = await Promise.all(NAMES.flatMap(k => [img(D[k]), img(D[k + 'N'])]));
  NAMES.forEach((k, q) => { const A = px(I[q * 2], n), N = px(I[q * 2 + 1], n), o = q * n * n * 4; let m = 0; for (let i = 0; i < A.length; i += 4) { a[o + i] = A[i]; a[o + i + 1] = A[i + 1]; a[o + i + 2] = A[i + 2]; a[o + i + 3] = N[i + 2]; if (!(i & 60)) m += ((A[i] * .3 + A[i + 1] * .59 + A[i + 2] * .11) / 255) ** 2.2; } b.set(N, o); TX.tMean.value.push(m / (n * n / 16)); });
  const arr = (d, s) => { const t = new T.DataArrayTexture(d, n, n, L); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (s) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; }; TX.tA.value = arr(a, 1); TX.tN.value = arr(b);
  const P = px(await img(D.plant), 1024), Q = px(await img(D.plantA), 1024); for (let i = 0; i < P.length; i += 4) P[i + 3] = Q[i]; PL.image = { data: new Uint8Array(P.buffer), width: 1024, height: 1024 }; PL.colorSpace = T.SRGBColorSpace; PL.minFilter = T.LinearMipmapLinearFilter; PL.magFilter = T.LinearFilter; PL.generateMipmaps = true; PL.anisotropy = 4; PL.needsUpdate = true;
  const t = SKY.skM.value = new T.Texture(await img(D.cloud)); t.flipY = false; t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; delete window.TEX;
}
// ---- fog before tone mapping, thinning like real air
T.ShaderChunk.tonemapping_fragment = `#ifdef USE_FOG
{ float fd=max(0.,vFogDepth-fogNear)/(fogFar-fogNear); float ff=1.-exp(-2.1*pow(fd,1.15)); gl_FragColor.rgb=mix(gl_FragColor.rgb,pow(max(fogColor,vec3(0.)),vec3(2.2)),ff); }
#endif
` + T.ShaderChunk.tonemapping_fragment; T.ShaderChunk.fog_fragment = '';
// painted colours -> believable surface colours
const lum = c => c.r * .2126 + c.g * .7152 + c.b * .0722;
export function grade(c, s = .66, v = .74) { const l = lum(c), g = c.g > c.r && c.g > c.b; c.r = (l + (c.r - l) * s) * v; c.g = (l + (c.g - l) * s * (g ? .8 : 1)) * v; c.b = (l + (c.b - l) * s) * v; return c; }
// ---------------------------------------------------------------- shared shader pieces
export const DETP = `uniform mediump sampler2DArray tA;uniform mediump sampler2DArray tN;uniform float tMean[${NAMES.length}];
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ed(float f,float w,float a){return smoothstep(w+a,w-a,min(f,1.-f));}
vec3 bumpN(vec3 vp,vec3 n,float h,float fd){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*fd;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
`, SWAY = s => s ? `
#ifdef USE_INSTANCING
 vec3 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
#else
 vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
#endif
 float sw=${s.toFixed(3)}*max(0.,position.y);transformed.x+=(sin(uT*1.3+wp.x*.35+wp.z*.25)+.35*sin(uT*4.1+wp.x*2.3+position.y*3.))*sw;transformed.z+=(cos(uT*1.05+wp.x*.3)+.35*cos(uT*3.7+wp.z*2.1))*sw*.6;` : '';
export const PLASTER = 1, BRICK = 2, WOOD = 3, STONE = 4, TILE = 5, PLANK = 6, ASH = 7, METAL = 8, ROCK = 9, GOLD = 10, FRUIT = 11;
const byCol = {}, reg = (id, s) => s.split(' ').forEach(c => byCol['#' + c] = id);
reg(STONE, '9d938c a39a92 a99 cbbfb2 c2b5a8 ddd2c4 d3c7b9 a89c92 cfc4b6 d8cdbf c0b3a6 b8aca0 cfc6ba c9bfb4 a99688 d8cfc4 efe6d8 a9968c efe8dc cfc6b8 aaa098');
reg(WOOD, '8a5a3c 6b4a3a 7a4f45 9a6a45 c98a55 8a5f3c b98a5c a87a50 7d5a40 6b4630 c79a68 d9b07c b9804f 7a4a35 7a4f34 8f6844 a9784c c98d5c 6b3f35 c9935c 8a5a38 6b432c a87444 b98652');
reg(PLASTER, 'f7ead0 f6ecd9 f0d8c4 f7e6d2 f3e4cc fff3e0 fbeed6 e2d3ba fff3df fbf3e4 f3e2c2'); reg(PLANK, 'c0563f d9a878'); reg(ASH, 'cfd8e4'); reg(METAL, '54505e 6b6f7c 4a4d5c 5d6172 7f8497 4a4650 8d9bab 7c8797 aeb8c4 b4bfcc dfe6ee 93a1b2 c9d4df 8f97a8'); reg(GOLD, 'c9a24a e9b84a e6b84a ffd25e e0b040 e8b04a'); reg(ROCK, 'a9a1a6 a39aa0 978d95 9a94ac');
export const matId = c => byCol[typeof c === 'string' ? c : ''] ?? 0;
// one material that draws wood, plaster, bricks, stonework, tiles, rock and metal in object space. attribute aM = kind * 4 + grain axis
export function real(o = {}, sway = 0, soft = 0) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, TX, { uT: time }); s.vertexShader = 'attribute float aM;flat varying float vM;varying vec3 vO;uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vO=position;' + SWAY(sway));
    s.fragmentShader = 'flat varying float vM;varying vec3 vO;\n' + DETP + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float hg=0.,rg=roughness,mt=metalness;
{ int kk=int(vM+.5),k=kk/4,ax=kk-k*4;vec3 n=normalize(cross(dFdx(vO),dFdy(vO)));vec3 an=abs(n);int pl=an.y>an.x&&an.y>an.z?1:an.x>an.z?0:2;vec2 q0=pl==1?vO.xz:pl==0?vO.zy:vO.xy;
 vec3 t=an.y>.985?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n));vec3 b=cross(n,t);vec2 q=vec2(dot(vO,t),dot(vO,b));float px=length(fwidth(q));float far=clamp(1.45-px*9.,0.,1.);
 vec3 uv=vec3(q0*.6,5.);float tk=.55,bh=.004,pat=0.;float d=1.;vec3 tint=vec3(1.);rg=.82;
 if(k==1){uv=vec3(q*.45,5.);tk=.9;bh=.006;rg=.92;float c=n2(q*.55+9.);d-=.16*smoothstep(.5,.85,c);d*=.86+.18*n2(vec2(q.x*2.6,q.y*.35));float pt=smoothstep(.76,.79,n2(q*.42+31.)+n2(q*3.)*.05);vec2 g=q/vec2(.34,.13);float r=floor(g.y);g.x+=mod(r,2.)*.5;float w=max(ed(fract(g.x),.045,px*3.),ed(fract(g.y),.09,px*7.));vec3 br=mix(vec3(.30,.13,.08),vec3(.20,.085,.055),h2(floor(g)));br=mix(br,vec3(.36,.32,.27),w);diffuseColor.rgb=mix(diffuseColor.rgb,br,pt*far);pat=-pt*(.012+.01*w)*far;}
 if(k==2){uv=vec3(q*.7,2.);tk=.5;rg=.9;bh=.005;vec2 g=q/vec2(.36,.14);float r=floor(g.y);g.x+=mod(r,2.)*.5;float w=max(ed(fract(g.x),.045,px*3.),ed(fract(g.y),.09,px*7.));d=mix(1.,.72+.5*h2(floor(g)),far);diffuseColor.rgb=mix(diffuseColor.rgb*d,vec3(.34,.31,.27),w*far);d=1.;pat=-.012*w*far;}
 if(k==3){vec2 g=pl==1?(ax==0?vO.xz:vO.zx):pl==0?(ax==1?vO.yz:vO.zy):(ax==0?vO.xy:vO.yx);uv=vec3(g*vec2(.55,.8)+h2(floor(vO.xz*.7))*.37,6.);tk=1.;bh=.007;rg=.74;}
 if(k==4){uv=vec3(q*.55,2.);tk=.85;bh=.012;rg=.88;vec2 g=q/vec2(.78,.38);float r=floor(g.y);g.x+=h2(vec2(r,3.))*.8;vec2 c=floor(g),f=fract(g);float ww=h2(c+7.);float w=max(ed(f.x,.022,px*1.6),ed(f.y,.045,px*3.));d=.78+.34*ww;d*=1.-.45*w*far;tint=mix(vec3(1.),vec3(.80,.92,.66),smoothstep(.55,.85,n2(q*.7))*.7);pat=-.014*w*far;}
 if(k==5){uv=vec3(q*.9,5.);tk=.8;bh=.004;rg=.72;vec2 g=q/vec2(.30,.25);float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 c=floor(g),f=fract(g);float e=length(vec2((f.x-.5)*1.05,max(0.,.42-f.y)*1.15));float sm=smoothstep(.40,.50+px*3.,e);d=mix(.8,(.62+.5*h2(c))*(1.-.62*sm)*(1.05-.3*smoothstep(.55,1.,f.y)),far);tint=mix(vec3(1.),vec3(.62,.72,.5),smoothstep(.55,.9,n2(q*.9+4.))*.6);pat=(.03*(1.-f.y)*(1.-sm)+.012*cos((f.x-.5)*3.))*far;}
 if(k==6){uv=vec3(q.yx*vec2(.5,.9),6.);tk=1.;bh=.006;rg=.78;float g=q.x/.24;float w=ed(fract(g),.05,px*4.);d=.78+.36*h2(vec2(floor(g),1.));d*=1.-.6*w*far;uv.x+=h2(vec2(floor(g),2.));pat=-.012*w*far;}
 if(k==7||k==8||k==10){rg=k==10?.32:.46;mt=k==10?.95:.75;tk=.35;bh=.0008;uv.xy*=1.6;d=.9+.2*n2(q0*5.);rg+=.2*n2(q0*3.);}
 if(k==9){uv=vec3(q0*.42,2.);tk=1.;bh=.045;rg=.9;tint=mix(vec3(1.),vec3(.62,.74,.42),smoothstep(.5,.85,n2(q0*1.3))*smoothstep(-.1,.6,n.y)*.55);}
 if(k==11){tk=.12;rg=.38;bh=.0005;}
 vec4 tx=texture(tA,uv);int L=int(uv.z);vec3 tm=tx.rgb/tMean[L];diffuseColor.rgb*=mix(vec3(1.),min(tm,vec3(2.4)),tk)*d*tint;hg=tx.a*bh*clamp(1.6-px*30.,0.,1.)+pat; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rg,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumpN(-vViewPosition,normal,hg,faceDirection);')
      .replace('#include <opaque_fragment>', (soft ? `{float rm=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*rm*${soft.toFixed(2)};}\n` : '') + '#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'real' + sway + '_' + soft; return m;
}
export const glassMat = () => new T.MeshStandardMaterial({ color: '#141d24', roughness: .07, metalness: .35, emissive: '#000', envMapIntensity: 1.5 });
// leaves: textured cards that glow a little when the sun is behind them
export function leafMat() { const m = new T.MeshStandardMaterial({ map: PL, vertexColors: true, color: '#d6d2c0', roughness: .7, side: T.DoubleSide, alphaTest: .45, alphaToCoverage: true, envMapIntensity: .62 }); m.shadowSide = T.DoubleSide; m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: time, skS: SKY.skS, skC: SKY.skC }); s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY(.009)); s.fragmentShader = 'uniform vec3 skS,skC;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);').replace('#include <opaque_fragment>', `{vec3 v=normalize(vViewPosition),l=normalize((viewMatrix*vec4(skS,0.)).xyz);float b=pow(max(0.,dot(-v,l)*.5+.5),3.);float lt=dot(reflectedLight.directDiffuse,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33)));outgoingLight+=diffuseColor.rgb*vec3(1.1,1.2,.45)*skC*(.02+.42*b)*smoothstep(0.,.35,lt+.06);}
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'leaf3'; return m; }
export function bladeMat() { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: T.DoubleSide, envMapIntensity: .8 }); m.onBeforeCompile = s => { s.uniforms.uT = time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY(.12)); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);'); }; m.customProgramCacheKey = () => 'blade2'; return m; }
// ---------------------------------------------------------------- sky
const SKYG = `uniform vec3 skA,skB,skS,skC,skD;uniform float skT,skR,skK;uniform sampler2D skM;
vec3 skyBase(vec3 d){float y=max(d.y,0.);vec3 c=mix(skB,skA,1.-exp(-y*3.6));float s=max(dot(d,skS),0.);c+=skC*(pow(s,5.)*.05+pow(s,40.)*.16)*(.4+.6*exp(-y*2.));return c;}
vec4 cloudAt(vec3 d,float lod){float el=asin(clamp(d.y,0.,1.))/.9076;vec4 k=textureLod(skM,vec2(atan(d.z,d.x)*.1591549+skR,1.-min(el,.999)),lod);float a=smoothstep(.04,.80,k.g)*k.g*smoothstep(.012,.07,el)*(1.-smoothstep(.40,.95,el))*skK;float s=max(dot(d,skS),0.);vec3 c=skD*(.50+.12*k.b)+skC*(k.r*.80+pow(s,8.)*(1.-k.g)*.5);return vec4(mix(skB*1.02,c,smoothstep(.0,.30,el)*.72+.26),a);}
`;
export function skyDome(r = 230) {
  const u = { ...SKY, env: { value: 0 } }, m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform float env;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}
${SKYG}void main(){vec3 d=normalize(v);vec3 c=skyBase(d);float s=dot(d,skS);vec4 k=cloudAt(d,.6+env*2.4);if(env<.5){float disc=smoothstep(.99955,.99975,s);c+=skC*disc*14.*(1.-skT);vec3 q=floor(d*150.);float r=h(q);if(r>.9968)c+=skT*vec3(.8,.9,1.)*smoothstep(.02,.25,d.y)*(1.-smoothstep(.08,.45,length(fract(d*150.)-.5)))*.9;}c=mix(c,k.rgb,k.a);if(env>.5&&d.y<0.)c=mix(skB*.55,vec3(.10,.11,.075)*(skD+skC*.8),smoothstep(0.,-.18,d.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); const o = new T.Mesh(new T.SphereGeometry(r, 48, 32), m); o.renderOrder = -5; o.frustumCulled = false; return o;
}
let pm, es, rt; export function envLight(rd, scene) { if (!pm) { pm = new T.PMREMGenerator(rd); es = new T.Scene(); const d = skyDome(10); d.material.uniforms.env.value = 1; es.add(d); } const tm = rd.toneMapping; rd.toneMapping = T.NoToneMapping; const n = pm.fromScene(es, 0, .1, 40, { size: 64 }); rd.toneMapping = tm; rt?.dispose(); rt = n; scene.environment = n.texture; }
// ---------------------------------------------------------------- water
export function waterReal(size, hgt, shallow = '.115,.30,.27', dense = '.34') { // shallow, dense: 浅いところの水の色と濃さ
  const hn = size > 200 ? 512 : 256, hd = new Uint8Array(hn * hn); for (let j = 0; j < hn; j++) for (let i = 0; i < hn; i++) hd[j * hn + i] = Math.max(0, Math.min(255, (hgt(((i + .5) / hn - .5) * size, ((j + .5) / hn - .5) * size) + 3) / 4 * 255));
  const ht = new T.DataTexture(hd, hn, hn, T.RedFormat); ht.magFilter = ht.minFilter = T.LinearFilter; ht.unpackAlignment = 1; ht.needsUpdate = true;
  return new T.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...SKY, ...TX, uT: time, hm: { value: ht }, day: { value: new C('#fff') } },
    vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `varying vec3 vW;uniform float uT;uniform sampler2D hm;uniform mediump sampler2DArray tN;
#include <fog_pars_fragment>
${SKYG}
void main(){vec2 uv=vW.xz/${size.toFixed(1)}+.5;float d=3.-texture2D(hm,uv).r*4.;vec2 e=abs(uv-.5);d=mix(d,3.,smoothstep(.47,.5,max(e.x,e.y)));
vec3 V=cameraPosition-vW;float ds=length(V);V/=ds;vec2 p=vW.xz;
vec2 a=texture(tN,vec3(p*.045+uT*vec2(.010,.006),8.)).xy+texture(tN,vec3(p.yx*.11-uT*vec2(.012,.017),8.)).xy-1.;vec3 r3=texture(tN,vec3(p*.37+uT*vec2(-.03,.024),8.)).xyz;vec2 b=r3.xy-.5;
float cl=smoothstep(.1,1.4,d);vec2 g=(a*.34+b*.30*exp(-ds*.02))*mix(.45,1.,cl);vec3 N=normalize(vec3(g.x,1.,g.y)*vec3(1.,1.+ds*.004,1.));
float nv=max(dot(N,V),.0);float F=.02+.98*pow(1.-nv,5.);F=min(F,.86);vec3 R=reflect(-V,N);R.y=abs(R.y)+.012;R=normalize(R);vec3 rf=skyBase(R);vec4 k=cloudAt(R,2.5);rf=mix(rf,k.rgb,k.a*.75);
vec3 lit=skD*.75+skC*.55*max(skS.y,.1);vec3 body=mix(vec3(${shallow}),vec3(.010,.060,.098),smoothstep(-.1,2.2,d))*lit;vec3 c=mix(body,rf,F);
float sp=max(dot(R,skS),0.);c+=skC*(pow(sp,900.)*26.+pow(sp,130.)*1.3)*(1.-skT*.8);
float fl=d+sin(uT*.9+a.x*9.)*.07;float fo=smoothstep(.30,.02,fl)*smoothstep(.36,.62,r3.z+fl*-.35+.12)+smoothstep(.055,.0,abs(d-.52-sin(uT*.55+a.y*7.)*.16))*smoothstep(.45,.62,r3.z)*.6;c=mix(c,vec3(.86)*lit,clamp(fo,0.,.85));
gl_FragColor=vec4(c,clamp(mix(${dense},.97,smoothstep(0.,1.5,d))+F*.4+fo*.4,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
// ---------------------------------------------------------------- ground: the painted map only says what grows where, the textures do the rest
export function groundMat(map, city) {
  const m = new T.MeshStandardMaterial({ map, roughness: .95, metalness: 0, envMapIntensity: .75 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, TX, city ? { cityMap: { value: city } } : {}); s.vertexShader = 'varying vec3 vWp;varying float vUp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position;vUp=normal.y;'); s.fragmentShader = 'varying vec3 vWp;varying float vUp;\n' + (city ? 'uniform sampler2D cityMap;\n' : '') + DETP + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
vec2 p=vWp.xz;float mac=n2(p*.11)*.6+n2(p*.43+7.)*.4;float cm=0.;
${city ? 'vec2 cu=(p-vec2(0.,82.))/118.+.5;vec3 cc=texture2D(cityMap,vec2(cu.x,1.-cu.y),3.5).rgb;vec2 ce=smoothstep(vec2(0.),vec2(.02),cu)*smoothstep(vec2(0.),vec2(.02),1.-cu);cm=ce.x*ce.y;diffuseColor.rgb=mix(diffuseColor.rgb,cc,cm);' : ''}
vec3 c0=diffuseColor.rgb;float mx=max(c0.r,max(c0.g,c0.b)),mn=min(c0.r,min(c0.g,c0.b)),sat=(mx-mn)/max(mx,.01),lu=dot(c0,vec3(.3,.59,.11));
float wg=smoothstep(.0,.10,c0.g-max(c0.r,c0.b*.9)),gy=(1.-smoothstep(.34,.50,sat))*(1.-wg),sn=gy*smoothstep(.50,.64,lu)*smoothstep(-.03,.03,c0.b-c0.r)*(1.-cm);float stp=smoothstep(.90,.72,vUp);gy*=1.-sn;float pv=gy*(1.-stp),rk=gy*stp+ (1.-gy)*(1.-sn)*stp*.75;float w0=1.-sn;wg*=1.-stp*.75;pv*=w0;float dr=max(0.,1.-wg-pv-rk-sn);float br=smoothstep(.42,.62,lu)*dr;
float ph=n2(p*3.1)*.5+n2(p*9.)*.25;wg=smoothstep(.30,.62,wg+(ph-.37)*.5);dr=max(0.,1.-wg-pv-rk-sn);
vec4 G=texture(tA,vec3(p*.46,0.)),D=texture(tA,vec3(p*.40,1.)),K=texture(tA,vec3((stp>.5?vec2(p.x+p.y,vWp.y*1.2):p)*(stp>.5?.16:.68),stp>.5?2.:4.));vec4 G2=texture(tA,vec3(p.yx*.093+.3,0.));
vec3 gn=texture(tN,vec3(p*.46,0.)).xyz,dn=texture(tN,vec3(p*.40,1.)).xyz,kn=texture(tN,vec3((stp>.5?vec2(p.x+p.y,vWp.y*1.2):p)*(stp>.5?.16:.68),stp>.5?2.:4.)).xyz;
vec3 gt=mix(vec3(1.),c0/max(lu,.02)*vec3(1.05,.86,.8),.42)*mix(.70,1.18,mac);vec3 ga=G.rgb*gt*mix(vec3(1.),G2.rgb/tMean[0],.35)*vec3(1.30,1.04,1.25);ga=mix(ga,ga*vec3(1.35,1.08,.75),smoothstep(.52,.8,n2(p*.23+3.))*.6);
vec3 da=D.rgb*mix(.82,1.12,mac)*mix(vec3(1.),c0/max(lu,.02),.35);vec3 sa=texture(tA,vec3(p*.5,3.)).rgb;da=mix(da,sa*.95*mix(vec3(1.),c0/max(lu,.02),.25),br*.9);
vec3 ka=K.rgb*mix(vec3(1.),c0/max(lu,.02),.4)*mix(.8,1.12,mac)*(stp>.5?.95:1.);ka=mix(ka,c0*c0*1.05*(.72+.56*K.a),cm*.8);
diffuseColor.rgb=ga*wg+da*dr+ka*(pv+rk)+vec3(.80,.85,.92)*(.93+.07*ph)*sn;
vec3 dtn=(gn*wg+dn*dr+kn*(pv+rk)*(1.-cm*.5)+vec3(.5,.5,.5)*sn)*2.-1.;float rgh=.96-.10*(pv+rk)-.25*sn;float wetk=smoothstep(.42,.05,vWp.y)*(1.-wg);diffuseColor.rgb*=1.-.45*wetk;rgh=mix(rgh,.35,wetk*.8);`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rgh;').replace('#include <normal_fragment_maps>', '{vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz);nw=normalize(nw+vec3(dtn.x,0.,dtn.y)*1.05);normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}'); }; m.customProgramCacheKey = () => 'ground' + (city ? 1 : 0); return m;
}
// ---------------------------------------------------------------- grass that follows the player
export function grassField(n, L = 46) {
  const g = new T.InstancedBufferGeometry(), P = [], N = [], CL = [], I = []; const a = new C('#26330f'), b = new C('#98a052'), q = new C();
  for (let i = 0; i < 7; i++) { const t = i * 2.4 + .4, r = .03 + (i % 3) * .045, l = .17 + (i % 4) * .055, w = .0085, lean = .05 + (i % 3) * .05, cx = Math.cos(t) * r, cz = Math.sin(t) * r, d = t + 1.1, o = P.length / 3; for (const [k, y] of [[0, 0], [.4, .5], [1, 1]]) { const X = cx + Math.cos(d) * lean * k * k * 1.6, Z = cz + Math.sin(d) * lean * k * k * 1.6, W = w * (1 - k * k); q.copy(a).lerp(b, y * (.75 + (i % 3) * .14)); for (const s of k === 1 ? [0] : [-1, 1]) { P.push(X - Math.sin(d) * W * s, l * y, Z + Math.cos(d) * W * s); N.push(Math.cos(d) * .3, 1, Math.sin(d) * .3); CL.push(q.r, q.g, q.b); } } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(CL, 3)); g.setIndex(I);
  const O = new Float32Array(n * 4); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) O.set([R(), R(), R() * TAU, R()], i * 4); g.setAttribute('aO', new T.InstancedBufferAttribute(O, 4)); g.instanceCount = n;
  const u = { gMap: { value: null }, gH: { value: null }, gS: { value: new T.Vector2(150, 301) }, gC: { value: new T.Vector2() }, uT: time }, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide, envMapIntensity: .75 });
  m.onBeforeCompile = z => { Object.assign(z.uniforms, u); z.vertexShader = 'attribute vec4 aO;uniform sampler2D gMap;uniform highp sampler2D gH;uniform vec2 gS,gC;uniform float uT;varying vec3 vTi;\n' + z.vertexShader.replace('#include <begin_vertex>', `vec3 transformed;{vec2 c=aO.xy*${L.toFixed(1)};vec2 w=c+floor((gC-c)/${L.toFixed(1)}+.5)*${L.toFixed(1)};float d=distance(w,gC);vec2 uv=w/gS.x+.5;vec3 k=texture2D(gMap,vec2(uv.x,1.-uv.y)).rgb;float hh=texture2D(gH,(uv*(gS.y-1.)+.5)/gS.y).r;float g=smoothstep(.05,.13,k.g-max(k.r,k.b*.9))*step(.78,hh)*step(abs(uv.x-.5),.5)*step(abs(uv.y-.5),.5);
float pt=sin(w.x*.31+w.y*.17)*.5+sin(w.y*.43-w.x*.21)*.5;float s=g*smoothstep(${(L * .5).toFixed(1)},${(L * .33).toFixed(1)},d)*(.62+.62*aO.w+.28*pt);float a=aO.z,ca=cos(a),sa=sin(a);vec3 q=position*vec3(1.+d*.05,1.,1.+d*.05);q=vec3(q.x*ca-q.z*sa,q.y,q.x*sa+q.z*ca)*s;float sw=q.y*.42;q.x+=(sin(uT*1.5+w.x*.4+w.y*.3)+.4*sin(uT*4.3+w.x*2.))*sw;q.z+=cos(uT*1.2+w.x*.33)*sw*.6;transformed=vec3(w.x,hh-.02,w.y)+q;vTi=mix(vec3(1.),k/max(.05,dot(k,vec3(.3,.59,.11)))*vec3(1.12,.84,.9),.42)*(.78+.5*fract(aO.w*7.3));if(aO.w>.93)vTi*=vec3(1.5,1.2,.9);}`); z.fragmentShader = 'varying vec3 vTi;\n' + z.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vTi;').replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);'); }; m.customProgramCacheKey = () => 'gfield1';
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = false; o.full = n;
  o.region = (map, size, N, HM) => { if (!map.isTexture) { map = new T.Texture(map); map.colorSpace = T.SRGBColorSpace; map.needsUpdate = true; } const d = new Uint16Array(HM.length); for (let i = 0; i < d.length; i++) d[i] = T.DataUtils.toHalfFloat(HM[i]); const t = new T.DataTexture(d, N + 1, N + 1, T.RedFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { map, t, size, n: N + 1 }; };
  o.use = r => { u.gMap.value = r.map; u.gH.value = r.t; u.gS.value.set(r.size, r.n); }; o.at = (x, z) => u.gC.value.set(x, z); return o;
}
// ---------------------------------------------------------------- trees: bark tubes and leaf cards in one geometry
export class Leafy { constructor() { this.P = []; this.N = []; this.U = []; this.K = []; this.I = []; }
  v(p, n, u, k) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.U.push(u[0], u[1]); this.K.push(k.r, k.g, k.b); return this.P.length / 3 - 1; }
  limb(pts, r0, r1, col, o = {}) { const n = o.n || 6, s = o.s || 8, cv = new T.CatmullRomCurve3(pts), fr = cv.computeFrenetFrames(n), k = new C(col), b = this.P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, q = cv.getPoint(t), r = (r0 + (r1 - r0) * t) * (1 + (o.flare || 0) * (1 - t) ** 6); for (let j = 0; j <= s; j++) { const a = j / s * TAU, d = V(0, 0, 0).addScaledVector(fr.normals[i], Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)), w = r * (1 + (o.flare ? .22 * Math.cos(a * 5) * (1 - t) ** 4 : 0)); this.v(q.clone().addScaledVector(d, w), d, [.01 + .48 * j / s, .98 - .46 * t * (o.v || 1)], k.clone().multiplyScalar(.7 + .3 * Math.min(1, t * 4))); } } for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) { const a = b + i * (s + 1) + j, c = a + s + 1; this.I.push(a, a + 1, c, a + 1, c + 1, c); } return this; }
  card(c, r, u, uv, n, k, nf) { const b = this.P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = c.clone().addScaledVector(r, x).addScaledVector(u, y); this.v(p, nf ? nf(p) : n, [x < 0 ? uv[0] : uv[2], y < 0 ? uv[3] : uv[1]], typeof k === 'function' ? k(p) : k); } this.I.push(b, b + 1, b + 2, b, b + 2, b + 3); return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.K, 3)); g.setIndex(this.I); return g; } }
const LEAF = [.004, .004, .496, .496], FIR = [.502, .02, .996, .48], FROND = [.752, .515, .974, .996], rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function broadleaf(seed, tint = [1, 1, 1], o = {}) { const L = new Leafy(), R = rnd(seed * 97 + 3), h = o.h || 2.3, cr = o.r || 1.75, bend = (R() - .5) * .5, top = V(bend, h, bend * .4), bark = o.bark || '#c9bba6'; L.limb([V(0, -.15, 0), V(bend * .25, h * .35, 0), V(bend * .7, h * .7, bend * .2), top], .2, .12, bark, { n: 7, s: 9, flare: 1.1 });
  const lobes = [[bend, h + cr * .62, 0, cr * .72]]; for (let i = 0; i < 6; i++) { const a = i * 1.05 + R() * .6, e = V(bend + Math.cos(a) * cr * .66, h + cr * (.18 + R() * .5), Math.sin(a) * cr * .66), m = top.clone().lerp(e, .5); m.y -= .12; L.limb([top.clone().setY(h - .5 + R() * .4), m, e], .075, .025, bark, { n: 3, s: 5, v: .6 }); lobes.push([e.x, e.y, e.z, cr * (.42 + R() * .14)]); }
  const c0 = V(bend, h + cr * .3, 0), n = o.n || 78; for (let i = 0; i < n; i++) { const [x, y, z, r] = lobes[i % 3 ? 1 + (i % 6) : 0], a = R() * TAU, e = Math.asin(R() * 1.75 - .75), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), p = V(x, y, z).addScaledVector(d, r * (.62 + R() * .4)), s = cr * (.27 + R() * .13); const nn = d.clone().add(V((R() - .5) * 1.1, (R() - .5) * .8 + .15, (R() - .5) * 1.1)).normalize(), t = V(0, 1, 0).cross(nn).normalize().applyAxisAngle(nn, R() * TAU), u = nn.clone().cross(t); const f = q => { const w = q.clone().sub(c0), l = Math.min(1, Math.hypot(w.x / cr, w.y / cr / .95, w.z / cr)); return new C().setRGB(...tint).multiplyScalar(.34 + .72 * l ** 1.8 * (.72 + .28 * Math.min(1, Math.max(0, w.y / cr + .6)))); }; L.card(p, t.multiplyScalar(s), u.multiplyScalar(s), LEAF, null, f, q => q.clone().sub(c0).multiply(V(1, 1.15, 1)).normalize().add(V(0, .22, 0)).normalize()); } return L.geo(); }
export function fir(seed, tint = [1, 1, 1], o = {}) { const L = new Leafy(), R = rnd(seed * 31 + 9), H = o.h || 5.6; L.limb([V(0, -.15, 0), V(.02, H * .5, 0), V(0, H * .97, 0)], .17, .02, '#b8a690', { n: 6, s: 7, flare: .7 }); const W = o.w || 12; for (let k = 0; k < W; k++) { const t = k / (W - 1), y = .75 + (H - 1.05) * t ** .92, l = (1.55 * (1 - t) ** .9 + .34), n = k > W - 3 ? 6 : 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + k * 1.3 + R() * .3, dr = .20 + (1 - t) * .22 + R() * .1, d = V(Math.cos(a) * Math.cos(dr), -Math.sin(dr) + t * .35, Math.sin(a) * Math.cos(dr)).normalize(), l2 = l * (.86 + R() * .24), r = V(-Math.sin(a), 0, Math.cos(a)).applyAxisAngle(d, (R() - .5) * .7), c = V(0, y, 0).addScaledVector(d, l2 * .5), up = V(Math.cos(a) * .7, .75, Math.sin(a) * .7).normalize(), kk = q => new C().setRGB(...tint).multiplyScalar(.38 + .75 * Math.min(1, Math.hypot(q.x, q.z) / (l + .01)) * (.75 + .25 * t)); L.card(c, d.clone().multiplyScalar(l2 * .5), r.multiplyScalar(l2 * .42), FIR, up, kk); } } return L.geo(); }
export function palm(seed) { const L = new Leafy(), R = rnd(seed + 40), top = V(.75, 4.6, 0); L.limb([V(0, -.2, 0), V(.12, 1.5, 0), V(.4, 3.1, 0), top], .17, .11, '#cdbb98', { n: 9, s: 8, flare: .5 }); for (let i = 0; i < 13; i++) { const a = i * 2.4, up = .75 - (i / 13) * 1.1, l = 1.95 + R() * .3; let p = top.clone(), e = up; const seg = 4, w = .34; let last = null; for (let k = 0; k <= seg; k++) { const d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), r = V(-Math.sin(a), 0, Math.cos(a)), n = r.clone().cross(d).normalize(); if (n.y < 0) n.negate(); const t = k / seg, v = FROND[3] + (FROND[1] - FROND[3]) * t, c = new C().setScalar(.55 + t * .5), A = L.v(p.clone().addScaledVector(r, -w).addScaledVector(n, -.07), n, [FROND[0], v], c), M = L.v(p, n, [(FROND[0] + FROND[2]) / 2, v], c), B = L.v(p.clone().addScaledVector(r, w).addScaledVector(n, -.07), n, [FROND[2], v], c); if (last) { const [a1, m1, b1] = last; L.I.push(a1, m1, A, m1, M, A, m1, b1, M, b1, B, M); } last = [A, M, B]; p = p.clone().addScaledVector(d, l / seg); e -= .38; } } return L.geo(); }
export function bush(seed, tint = [1, 1, 1], h = .8) { const L = new Leafy(), R = rnd(seed * 13 + 1), c0 = V(0, h * .2, 0); for (let i = 0; i < 20; i++) { const a = R() * TAU, e = Math.asin(R()), d = V(Math.cos(a) * Math.cos(e), Math.sin(e) * .85, Math.sin(a) * Math.cos(e)), p = V(0, h * .22, 0).addScaledVector(d, h * (.42 + R() * .3)), nn = d.clone().add(V(R() - .5, R() * .6, R() - .5)).normalize(), t = V(0, 1, 0).cross(nn).normalize().applyAxisAngle(nn, R() * TAU), u = nn.clone().cross(t), s = h * (.46 + R() * .16); L.card(p, t.multiplyScalar(s), u.multiplyScalar(s), LEAF, null, q => new C().setRGB(...tint).multiplyScalar(.38 + .72 * Math.min(1, Math.max(0, q.y / h))), q => q.clone().sub(c0).normalize().add(V(0, .4, 0)).normalize()); } return L.geo(); }
export const clump = (col = '#fff', h = .55, n = 3) => { const L = new Leafy(), k = new C(col); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .3; L.card(V(0, h * .5 - .03, 0), V(Math.cos(a) * h * .36, 0, Math.sin(a) * h * .36), V(0, h * .5, 0), [.504, .504, .746, .996], V(0, 1, 0), k); } return L.geo(); };
