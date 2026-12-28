import * as T from 'three';
import { B, M, outlineMat, toon, blob, tube } from './geo.js';
const OL = outlineMat(.011), OLS = outlineMat(.02, 0x2b2148);
const TAU = Math.PI * 2;
export const EX = { normal: 0, blink: 1, happy: 2, wow: 3, sad: 4, angry: 5, talk: 6, smile: 7 };
function faceTex(eye, o = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const W = .68, H = .553, hex = '#' + new T.Color(eye).getHexString(), dark = '#' + new T.Color(eye).multiplyScalar(.32).getHexString(), lite = '#' + new T.Color(eye).lerp(new T.Color('#fff'), .45).getHexString();
  const line = o.line || '#3b2430', brow = o.brow || line;
  for (let e = 0; e < 8; e++) {
    x.save(); x.beginPath(); x.rect((e % 4) * 256 + 2, (e >> 2) * 256 + 2, 252, 252); x.clip();
    x.translate((e % 4) * 256 + 128, (e >> 2) * 256 + 128); x.scale(256 / W, 256 / H); x.lineCap = 'round'; x.lineJoin = 'round';
    const ex = o.ex || .142, ey = o.ey ?? -.018, st = (w, col = line) => { x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
    for (const s of [-1, 1]) {
      const cx = s * ex;
      if (e === 1 || e === 2 || (e === 7 && s === 1 && o.wink)) { // closed
        x.beginPath(); if (e === 1) x.arc(cx, ey - .0, .05, .15 * Math.PI, .85 * Math.PI); else x.arc(cx, ey + .045, .055, 1.17 * Math.PI, 1.83 * Math.PI); st(.016);
      } else {
        const rx = e === 3 ? .062 : .06, ry = (e === 3 ? .096 : e === 5 ? .076 : .092) * (o.er || 1);
        x.save(); x.beginPath(); x.ellipse(cx, ey, rx, ry, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.clip();
        const g = x.createLinearGradient(0, ey - ry, 0, ey + ry); g.addColorStop(0, dark); g.addColorStop(.55, hex); g.addColorStop(1, lite);
        x.beginPath(); x.ellipse(cx - s * .004, ey + .006, e === 3 ? .04 : .052, e === 3 ? .066 : .085, 0, 0, TAU); x.fillStyle = g; x.fill();
        x.beginPath(); x.ellipse(cx - s * .004, ey + .004, .022, .038, 0, 0, TAU); x.fillStyle = dark; x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - .019, ey - .037, .019, .024, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(cx + .021, ey + .04, .01, 0, TAU); x.fill();
        x.restore();
        x.beginPath(); x.ellipse(cx, ey, rx, ry, 0, 1.1 * Math.PI, 1.9 * Math.PI); st(.017);
        if (o.lash) { x.beginPath(); x.moveTo(cx + s * .056, ey - .04); x.lineTo(cx + s * .08, ey - .06); st(.012); }
      }
      x.beginPath(); const by = ey - .118 - (e === 3 ? .025 : 0) - (e === 2 ? .012 : 0), t = e === 5 ? .024 : e === 4 ? -.022 : -.004;
      x.moveTo(cx - s * .038, by + t); x.quadraticCurveTo(cx, by - .012, cx + s * .042, by - t); st(o.bw || .013, brow);
      const bl = x.createRadialGradient(s * .185, ey + .105, 0, s * .185, ey + .105, .05); const a = e === 2 || e === 7 ? .6 : .38;
      bl.addColorStop(0, `rgba(255,110,110,${a})`); bl.addColorStop(1, 'rgba(255,110,110,0)'); x.fillStyle = bl; x.fillRect(s * .185 - .05, ey + .05, .1, .11);
    }
    const my = ey + .142; x.beginPath();
    if (e === 2 || e === 6) { const w = e === 2 ? .058 : .036, h = e === 2 ? .062 : .044; x.moveTo(-w, my); x.quadraticCurveTo(0, my - .008, w, my); x.quadraticCurveTo(w * .85, my + h, 0, my + h); x.quadraticCurveTo(-w * .85, my + h, -w, my); x.fillStyle = '#8c2f3c'; x.fill(); x.save(); x.clip(); x.beginPath(); x.ellipse(0, my + h, w * .7, h * .45, 0, 0, TAU); x.fillStyle = '#ee7f83'; x.fill(); x.restore(); }
    else if (e === 3) { x.ellipse(0, my + .02, .022, .029, 0, 0, TAU); x.fillStyle = '#8c2f3c'; x.fill(); }
    else if (e === 4) { x.arc(0, my + .045, .038, 1.22 * Math.PI, 1.78 * Math.PI); st(.012); }
    else if (e === 5) { x.moveTo(-.03, my + .013); x.lineTo(.03, my + .009); st(.013); }
    else { x.arc(0, my - .028, .042, .22 * Math.PI, .78 * Math.PI); st(.012); }
    x.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.repeat.set(.25, .5); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
}
const setEx = (t, e) => { t.offset.set((e % 4) * .25, e < 4 ? .5 : 0); };
function lock(b, col, a, el, len, w, tilt = 0, R = .415, g) {
  const m = new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0, Math.sin(el) * R, Math.cos(el) * R)).multiply(new T.Matrix4().makeRotationX(-(Math.PI / 2 - (Math.PI / 2 - el)) + .12)).multiply(new T.Matrix4().makeRotationZ(tilt));
  b.add(new T.SphereGeometry(1, 12, 10), col, { s: [w, len, .052], p: [0, -len * .45, 0], m, g });
}
function hairB(style, col) {
  const b = new B(), dk = '#' + new T.Color(col).multiplyScalar(.72).getHexString(), li = '#' + new T.Color(col).lerp(new T.Color('#fff'), .12).getHexString();
  b.add(new T.SphereGeometry(.43, 28, 18, 0, TAU, 0, Math.PI * .54), li, { r: [-.5, 0, 0], g: dk });
  b.ball(.385, dk, { p: [0, -.03, -.05], s: [1.03, 1, .95] }, 20);
  const bang = (list) => list.forEach(([a, l, w, t]) => lock(b, li, a, .52, l, w, t, .42, col));
  if (style === 'bob') { bang([[-.78, .2, .1, -.1], [-.4, .17, .105, -.15], [0, .15, .11, .1], [.4, .17, .105, .15], [.78, .2, .1, .1]]);
    for (const s of [-1, 1]) b.ball(1, li, { p: [s * .375, -.13, .03], s: [.085, .27, .15], g: dk }); b.ball(1, col, { p: [0, -.16, -.24], s: [.37, .27, .2], g: dk }, 20); }
  if (style === 'short') { bang([[-.9, .15, .1, -.35], [-.5, .18, .1, -.35], [-.1, .19, .11, -.4], [.32, .16, .11, .35], [.72, .16, .1, .3]]);
    [[0, .47, .02, .3], [-.18, .43, -.06, .7], [.18, .43, -.08, -.6], [0, .4, -.2, -.5], [-.27, .3, -.2, .9], [.27, .3, -.2, -.9]].forEach(([x, y, z, r]) => b.cone(.12, .24, li, { p: [x, y, z], r: [z < -.1 ? -.9 : -.25, 0, r], g: col }, 8));
    for (const s of [-1, 1]) b.ball(1, col, { p: [s * .385, -.05, .02], s: [.06, .17, .09] }); }
  if (style === 'pony') { bang([[-.85, .23, .085, -.12], [-.45, .17, .105, -.3], [-.05, .15, .11, -.35], [.4, .18, .11, .3], [.85, .23, .085, .12]]);
    b.ball(.1, '#e8604c', { p: [0, .2, -.43], s: [1, .8, .7] }); b.ball(1, li, { p: [0, .0, -.56], s: [.15, .33, .14], r: [.35, 0, 0], g: dk }, 16); b.cone(.1, .3, dk, { p: [0, -.36, -.68], r: [Math.PI + .3, 0, 0] }); }
  if (style === 'long') { bang([[-.8, .22, .1, -.1], [-.38, .18, .11, -.2], [.05, .16, .11, .2], [.45, .19, .1, .25], [.82, .22, .1, .1]]);
    b.ball(1, col, { p: [0, -.32, -.22], s: [.39, .52, .2], g: dk }, 20); for (const s of [-1, 1]) b.ball(1, li, { p: [s * .37, -.2, .06], s: [.075, .35, .1], g: dk }); }
  if (style === 'twin') { bang([[-.8, .2, .09, -.1], [-.42, .16, .11, -.2], [0, .16, .11, 0], [.42, .16, .11, .2], [.8, .2, .09, .1]]);
    for (const s of [-1, 1]) { b.ball(.075, '#ffd25e', { p: [s * .42, .13, -.1] }); b.ball(1, li, { p: [s * .53, -.1, -.1], s: [.12, .29, .13], r: [0, 0, s * .28], g: dk }, 14); } }
  if (style === 'elder') { for (const s of [-1, 1]) { b.ball(.13, li, { p: [s * .37, .0, -.03], g: dk }); b.ball(.1, li, { p: [s * .39, -.13, .0] }); } }
  return b;
}
export function hatB(h) {
  const b = new B(); if (!h) return null;
  const lathe = (p, c, o) => b.add(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 32), c, o);
  if (h === 'straw') { lathe([[.38, .02], [.5, -.012], [.62, -.055], [.645, -.05], [.62, -.03], [.5, .018], [.4, .05]], '#e9c979', { p: [0, .26, -.03], r: [-.18, 0, 0], g: '#cfa858' }); for (const [r, y] of [[.47, .034], [.55, .006]]) b.add(new T.TorusGeometry(r, .009, 5, 32), '#d3ad5c', { p: [0, .26 + y, -.03 - y * .2], r: [1.39, 0, 0] }); lathe([[.425, .0], [.424, .08], [.41, .16], [.375, .235], [.31, .295], [.22, .33], [.11, .347], [0, .35]], '#efd590', { p: [0, .26, -.035], r: [-.18, 0, 0], g: '#dcb968' }); for (const s of [-1, 1]) b.ball(1, '#d8604a', { p: [.4 + s * .02, .31 + s * .045, .08], s: [.03, .06, .08], r: [s * .5, 0, 0] }, 8); b.cyl(.43, .434, .075, '#d8604a', { p: [0, .352, -.052], r: [-.18, 0, 0] }, 24); }
  if (h === 'chef') { b.cyl(.36, .34, .2, '#ffffff', { p: [0, .42, -.05], g: '#e6e2ee' }, 20); for (let i = 0; i < 7; i++) b.ball(.17, '#ffffff', { p: [Math.cos(i / 7 * TAU) * .24, .58, Math.sin(i / 7 * TAU) * .24 - .05], g: '#ece8f2' }, 12); b.ball(.25, '#fff', { p: [0, .62, -.05] }); }
  if (h === 'helm') { b.add(new T.SphereGeometry(.47, 28, 14, 0, TAU, 0, Math.PI * .5), '#f2b63f', { p: [0, .06, -.03], r: [-.22, 0, 0], g: '#c77f25' }); lathe([[.46, -.012], [.54, -.034], [.548, -.022], [.52, -.008], [.462, .024]], '#d9952f', { p: [0, .06, -.03], r: [-.22, 0, 0] }); b.add(new T.TorusGeometry(.472, .022, 6, 26, Math.PI * .86), '#d9952f', { p: [0, .06, -.03], r: [-.22, Math.PI / 2, 0, 'YXZ'] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39; b.ball(.017, '#fff0b8', { p: [Math.sin(a) * .47, .1 + Math.cos(a) * .1, Math.cos(a) * .455 - .03] }, 6); } b.cyl(.1, .1, .08, '#fff6c9', { p: [0, .3, .39], r: [1.2, 0, 0] }); b.cyl(.13, .13, .05, '#7a5a3a', { p: [0, .29, .37], r: [1.2, 0, 0] }); }
  if (h === 'wizard') { lathe([[.38, .02], [.5, .0], [.63, -.03], [.66, -.018], [.63, .0], [.5, .032], [.4, .06]], '#4a4b9c', { p: [0, .25, -.04], r: [-.2, 0, 0], g: '#3b3c84' }); { const g = new T.CylinderGeometry(.02, .415, .8, 24, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.max(0, p.getY(i) / .8 + .5), w = 1 + Math.sin(t * 15) * .035 * (1 - t); p.setXYZ(i, p.getX(i) * w + t * t * .1, p.getY(i) - t ** 3 * .1, p.getZ(i) * w - t ** 2.2 * .2); } g.computeVertexNormals(); b.add(g, '#5b5fc0', { p: [0, .63, -.1], r: [-.12, 0, 0], g: '#43458f' }); } for (const [x, y, z, s] of [[.14, .52, .13, .05], [-.19, .43, .17, .038], [0, .7, .0, .034]]) b.add(new T.OctahedronGeometry(s), '#ffe48a', { p: [x, y, z], s: [1, 1.2, .5] }); b.cyl(.40, .425, .09, '#ffd25e', { p: [0, .32, -.055], r: [-.2, 0, 0] }, 24); b.ball(.06, '#ffd25e', { p: [.1, .91, -.34] }); }
  if (h === 'beret') { b.ball(.42, '#d4554f', { p: [.05, .31, -.06], s: [1.06, .42, 1.06], r: [-.2, 0, -.12], g: '#a83a43' }, 22); b.ball(.04, '#d4554f', { p: [.09, .5, -.1] }); }
  if (h === 'crown') { b.cyl(.27, .25, .12, '#ffd25e', { p: [0, .43, -.06] }, 20); for (let i = 0; i < 6; i++) { b.cone(.055, .15, '#ffd25e', { p: [Math.cos(i / 6 * TAU) * .245, .55, Math.sin(i / 6 * TAU) * .245 - .06] }, 6); } b.ball(.04, '#e3485c', { p: [0, .43, .2] }); }
  if (h === 'flower') { b.add(new T.TorusGeometry(.4, .035, 6, 24), '#5fae50', { p: [0, .2, -.03], r: [1.4, 0, 0] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.ball(.075, ['#ff8fa3', '#fff', '#ffd95e', '#b79bff'][i % 4], { p: [Math.cos(a) * .41, .2 + Math.sin(a) * .07, Math.sin(a) * .4 - .03], s: [1, .8, 1] }, 8); } }
  if (h === 'captain') { b.cyl(.43, .4, .2, '#fdfbf4', { p: [0, .3, -.05], r: [-.15, 0, 0] }, 24).cyl(.415, .42, .1, '#2f4a7a', { p: [0, .2, -.03], r: [-.15, 0, 0] }, 24).ball(1, '#22304e', { p: [0, .15, .36], s: [.27, .03, .16], r: [.3, 0, 0] }, 14).ball(.06, '#ffd25e', { p: [0, .27, .385] }, 8); }
  if (h === 'mush') { b.add(new T.SphereGeometry(.56, 24, 10, 0, TAU, 0, Math.PI / 2), '#d9563f', { p: [0, .16, -.04], s: [1, .8, 1], r: [-.12, 0, 0], g: '#a83a34' }); for (let i = 0; i < 7; i++) { const a = i * .9; b.ball(.075, '#fff', { p: [Math.cos(a) * .37, .42 + (i % 2) * .08, Math.sin(a) * .37 - .04], s: [1, .6, 1] }, 8); } }
  if (h === 'ribbon') { for (const s of [-1, 1]) b.ball(1, '#e8607a', { p: [s * .13 + .1, .43, -.02], s: [.13, .1, .06], r: [0, 0, s * .3] }); b.ball(.055, '#c94762', { p: [.1, .43, 0] }); }
  return b;
}
export function toolB(k) {
  const b = new B(), wd = '#9a6a3f';
  if (k === 'axe') { b.cyl(.022, .026, .72, wd, { p: [0, .22, 0] }, 8); const sp = (f, d, c, g) => { const s = new T.Shape(); f(s); const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .007, bevelSize: .006, bevelSegments: 1, curveSegments: 7 }); e.translate(0, 0, -d / 2); b.add(e, c, { m: new T.Matrix4().makeRotationY(-Math.PI / 2).setPosition(0, .5, 0), g }); }; sp(s => { s.moveTo(-.03, .05); s.quadraticCurveTo(.09, .05, .185, .13); s.quadraticCurveTo(.235, 0, .185, -.16); s.quadraticCurveTo(.09, -.075, -.03, -.055); }, .024, '#c9d4df', '#8ea0b3'); sp(s => { s.moveTo(.18, .136); s.quadraticCurveTo(.26, 0, .18, -.17); s.quadraticCurveTo(.222, 0, .18, .136); }, .006, '#f8fbfd'); b.box(.06, .13, .085, '#7c8ca0', { p: [0, .497, -.005] }).cone(.03, .07, '#c9a878', { p: [0, .6, 0] }, 8); for (let i = 0; i < 4; i++) b.cyl(.03, .03, .016, '#6b432c', { p: [0, -.09 + i * .03, 0] }, 8); }
  if (k === 'pick') { b.cyl(.022, .026, .72, wd, { p: [0, .22, 0] }, 8); for (const s of [-1, 1]) b.add(tube([[0, .56, 0], [0, .55, s * .11], [0, .515, s * .21], [0, .45, s * .3]], .036, .009, 7, 6), '#b9c6d4', { g: '#8798ab' }); for (let i = 0; i < 4; i++) b.cyl(.03, .03, .016, '#6b432c', { p: [0, -.09 + i * .03, 0] }, 8); b.box(.07, .09, .1, '#7c8ca0', { p: [0, .55, 0] }); }
  if (k === 'rod') { b.cyl(.01, .022, 1.5, '#c08a4c', { p: [0, .65, 0], g: '#7d5230' }, 8); b.cyl(.026, .028, .24, '#d9b98a', { p: [0, .0, 0], g: '#b98f5c' }, 10).cyl(.03, .03, .02, '#54505e', { p: [0, .125, 0] }, 10).box(.018, .05, .05, '#54505e', { p: [0, .16, .03] }).cyl(.05, .05, .035, '#e2574c', { p: [0, .16, .075], r: [0, 0, 1.57] }, 14).cyl(.03, .03, .045, '#f3e4cc', { p: [0, .16, .075], r: [0, 0, 1.57] }, 12).cyl(.006, .006, .05, '#c9d4df', { p: [.045, .16, .075], r: [0, 0, 1.57] }, 6).ball(.014, '#3a3040', { p: [.07, .175, .075] }, 6); for (const [y, r] of [[.5, .02], [.85, .017], [1.15, .014], [1.39, .012]]) b.add(new T.TorusGeometry(r, .004, 5, 10), '#8d9bab', { p: [0, y, r + .012], r: [1.57, 0, 0] }).cyl(.017, .017, .02, '#a8443c', { p: [0, y, 0] }, 8); }
  if (k === 'sword') { b.box(.035, .62, .085, '#eaf4ff', { p: [0, .5, 0], g: '#9fc4e8' }); b.cone(.055, .12, '#f4faff', { p: [0, .86, 0], s: [.42, 1, 1.05] }, 4); b.box(.06, .05, .24, '#f0b840', { p: [0, .17, 0] }); b.cyl(.024, .024, .2, '#6b4a86', { p: [0, .06, 0] }, 8); b.ball(.036, '#f0b840', { p: [0, -.06, 0] }); }
  if (k === 'staff') { b.cyl(.022, .028, 1.05, wd, { p: [0, .3, 0] }, 8); b.add(new T.TorusGeometry(.1, .022, 8, 16, 4.6), '#e9b84a', { p: [0, .93, 0], r: [0, 1.57, .8] }); b.add(new T.OctahedronGeometry(.07), '#7ff0e2', { p: [0, .93, 0], s: [1, 1.4, 1] }).cyl(.042, .026, .07, '#e9b84a', { p: [0, .8, 0] }, 10).add(new T.TorusGeometry(.03, .011, 6, 12), '#e9b84a', { p: [0, .7, 0], r: [1.57, 0, 0] }).cone(.028, .07, '#e9b84a', { p: [0, -.25, 0], r: [Math.PI, 0, 0] }, 8); for (let i = 0; i < 5; i++) b.cyl(.031, .031, .018, '#7a4a6a', { p: [0, -.06 + i * .03, 0] }, 8); }
  if (k === 'pan') { b.cyl(.17, .14, .05, '#4d5563', { p: [0, .42, 0], r: [1.57, 0, 0] }, 18); b.cyl(.02, .024, .28, '#6b4630', { p: [0, .15, 0] }, 8); }
  return b;
}
export class Char {
  constructor(o) {
    this.o = { skin: '#ffdcc0', hair: '#7a4b32', style: 'bob', eye: '#3f8a6b', top: '#4f9d8f', trim: '#f5ecd6', pants: '#6a5548', boots: '#7b4a2f', sleeve: null, h: 1, w: 1, ...o };
    this.root = new T.Group(); this.t = Math.random() * 9; this.act = null; this.actT = 0; this.speed = 0; this.ex = EX.normal; this.exT = 0; this.blink = 2 + Math.random() * 3; this.tools = {}; this.build();
  }
  build() {
    const o = this.o, R = this.root; R.clear(); this.tools = {};
    const mk = b => { const m = b.mesh(M.char, OL); m.receiveShadow = false; return m; };
    const G = this.body = new T.Group(); R.add(G);
    const b = new B(), tk = '#' + new T.Color(o.top).multiplyScalar(.75).getHexString();
    const hem = o.robe ? [[.31, -.3], [.28, -.1]] : [[.262, -.06], [.235, .03]];
    b.add(new T.LatheGeometry([...hem, [.185, .15], [.175, .24], [.165, .34], [.12, .42], [.06, .46], [0, .47]].map(p => new T.Vector2(...p)), 22), o.top, { g: tk });
    b.add(new T.CylinderGeometry(hem[0][0] + .006, hem[0][0] + .012, .045, 22, 1), o.trim, { p: [0, hem[0][1] + .02, 0] });
    b.cyl(.198, .206, .055, o.belt || '#7b4a2f', { p: [0, .13, 0] }, 20); b.box(.075, .065, .03, '#f0c14a', { p: [0, .13, .2] });
    if (o.scarf) { b.add(new T.TorusGeometry(.125, .052, 10, 20), o.scarf, { p: [0, .42, 0], r: [1.57, 0, 0], s: [1, 1, .9] }); b.ball(1, o.scarf, { p: [-.1, .32, .16], s: [.045, .12, .03], r: [.1, 0, -.2] }); }
    if (o.apron) { b.add(new T.CylinderGeometry(.19, .27, .3, 18, 1, true, -.8, 1.6), o.apron, { p: [0, .1, .012] }); b.box(.2, .17, .03, o.apron, { p: [0, .28, .168], r: [-.1, 0, 0] }); }
    if (o.armor) { b.ball(1, '#c6d2e0', { p: [0, .29, .03], s: [.19, .15, .17], g: '#8d9db2' }, 18); for (const s of [-1, 1]) b.ball(.095, '#d7e1ec', { p: [s * .2, .38, 0], s: [1, .75, 1], g: '#8d9db2' }); }
    if (o.cape) b.add(new T.CylinderGeometry(.16, .33, .62, 18, 1, true, Math.PI - 1.15, 2.3), o.cape, { p: [0, .1, -.03] }).add(new T.CylinderGeometry(.15, .32, .62, 18, 1, true, Math.PI - 1.15, 2.3).scale(-1, 1, 1), o.cape, { p: [0, .1, -.03] });
    const torso = mk(b); torso.position.y = .4; G.add(torso); this.torso = torso;
    const H = this.head = new T.Group(); H.position.y = 1.2; G.add(H);
    const hb = new B(); hb.ball(.4, o.skin, { s: [1, .95, .95] }, 30); for (const s of [-1, 1]) hb.ball(.075, o.skin, { p: [s * .395, -.05, 0], s: [.6, 1, .8] });
    if (o.beard) { hb.ball(1, o.beard, { p: [0, -.3, .2], s: [.27, .24, .19], g: '#cfc8d6' }, 18); for (const s of [-1, 1]) hb.ball(1, o.beard, { p: [s * .09, -.185, .37], s: [.1, .045, .05], r: [0, 0, s * -.25] }); }
    if (o.stubble) hb.ball(1, o.stubble, { p: [0, -.29, .13], s: [.29, .15, .245] }, 18);
    if (o.glasses) for (const s of [-1, 1]) hb.add(new T.TorusGeometry(.085, .011, 6, 22), '#d9a441', { p: [s * .14, -.05, .385], r: [0, s * .3, 0] });
    H.add(mk(hb));
    this.tex = faceTex(o.eye, { lash: o.lash, wink: 1, brow: '#' + new T.Color(o.brow || o.hair).multiplyScalar(.7).getHexString(), bw: o.bw });
    const f = new T.Mesh(new T.SphereGeometry(.4, 24, 18, Math.PI / 2 - .85, 1.7, Math.PI * .36, Math.PI * .44).scale(1.012, .962, .962), new T.MeshStandardMaterial({ map: this.tex, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -1 })); f.renderOrder = 2; H.add(f); this.setEx(0);
    if (o.style !== 'bald') H.add(mk(hairB(o.style, o.hair)));
    const hat = hatB(o.hat); if (hat) H.add(mk(hat));
    const limb = (arm, s) => {
      const p = new T.Group(), l = new B();
      if (arm) { l.add(new T.CapsuleGeometry(.062, .2, 4, 12), o.sleeve || o.top, { p: [0, -.13, 0], g: tk }); l.cyl(.071, .073, .04, o.trim, { p: [0, -.235, 0] }, 12); l.ball(.072, o.skin, { p: [0, -.3, .0] }); p.position.set(s * .2, .4 + .37, 0); }
      else { l.add(new T.CapsuleGeometry(.075, .16, 4, 12), o.pants, { p: [0, -.13, 0] }); l.cyl(.088, .085, .13, o.boots, { p: [0, -.27, 0] }, 12); l.ball(1, o.boots, { p: [0, -.34, .035], s: [.09, .065, .135], g: '#4b2d20' }); p.position.set(s * .1, .4, 0); }
      p.add(mk(l)); G.add(p); return p;
    };
    this.aL = limb(1, 1); this.aR = limb(1, -1); this.lL = limb(0, 1); this.lR = limb(0, -1);
    this.hand = new T.Group(); this.hand.position.set(0, -.3, .02); this.hand.rotation.x = 1.35; this.aR.add(this.hand);
    R.scale.set(o.h * o.w, o.h, o.h * o.w); if (o.tool) this.tool(o.tool);
  }
  tool(k) { for (const n in this.tools) this.tools[n].visible = false; if (!k) return; if (!this.tools[k]) { const m = toolB(k).mesh(M.char, OL); this.tools[k] = m; this.hand.add(m); } this.tools[k].visible = true; this.cur = k; }
  setEx(e) { this.shown = e; setEx(this.tex, e); }
  emote(e, t = 1.5) { this.ex = EX[e]; this.exT = t; }
  play(a) { this.act = a; this.actT = 0; }
  update(dt) {
    this.t += dt; const t = this.t, w = Math.min(1, this.speed / 3.2);
    const L = (o, k, v, s = 14) => { o.rotation[k] += (v - o.rotation[k]) * Math.min(1, dt * s); };
    const ph = t * (7 + this.speed * .75), sw = Math.sin(ph) * w;
    let aL = -sw * .9, aR = sw * .9, aLz = .16, aRz = -.16, bx = w * .13, by = Math.abs(Math.cos(ph)) * .05 * w, hx = -w * .08, lead = 14;
    if (w < .05) { by = Math.sin(t * 2.2) * .008; aL = Math.sin(t * 2.2) * .03; aR = this.cur ? -.35 : -aL; hx = Math.sin(t * 1.1) * .03; }
    if (this.act) {
      this.actT += dt; const a = this.actT;
      if (this.act === 'swing') { lead = 26; if (a < .22) { aR = -2.7; aL = -1.5; bx = -.18; } else if (a < .45) { aR = -.35; aL = -.3; bx = .4; lead = 40; } else if (a > .75) this.act = null; }
      else if (this.act === 'cast') { aL = aR = -2.75; aLz = -.25; aRz = .25; by = .05 + Math.sin(t * 6) * .03; hx = -.25; if (a > 1.7) this.act = null; }
      else if (this.act === 'chant') { aR = -1.45; aL = -1.2; aLz = -.35; hx = .1; }
      else if (this.act === 'hit') { bx = -.45; aL = aR = -.9; aLz = .7; aRz = -.7; lead = 24; if (a > .5) this.act = null; }
      else if (this.act === 'joy') { by = Math.abs(Math.sin(a * 7)) * .28; aL = aR = -2.8; aLz = .35; aRz = -.35; if (a > 1.35) this.act = null; }
      else if (this.act === 'wave') { aR = -2.7; aRz = -.3 + Math.sin(a * 11) * .35; if (a > 1.6) this.act = null; }
      else if (this.act === 'fish') { aR = -1.15; aL = -1; aLz = -.25; }
      else if (this.act === 'down') { bx = 1.35; aL = aR = -2.6; by = -.28; }
    }
    if (this.ride) { by = .74 + Math.abs(Math.sin(t * (6 + this.speed * .6))) * .06 * w; bx = w * .12; aL = aR = -.85; aLz = aRz = 0; hx = 0; }
    L(this.aL, 'x', aL, lead); L(this.aR, 'x', aR, lead); L(this.aL, 'z', aLz); L(this.aR, 'z', aRz);
    L(this.lL, 'x', this.ride ? -1.05 : sw * .95, 20); L(this.lR, 'x', this.ride ? -1.05 : -sw * .95, 20); L(this.lL, 'z', this.ride ? .55 : 0); L(this.lR, 'z', this.ride ? -.55 : 0); L(this.body, 'x', bx, lead); this.body.position.y += (by - this.body.position.y) * Math.min(1, dt * 18); L(this.head, 'x', hx);
    this.blink -= dt; if (this.blink < -.12) this.blink = 1.8 + Math.random() * 3.5;
    if (this.exT > 0) { this.exT -= dt; if (this.exT <= 0) this.ex = EX.normal; }
    let e = this.ex; if (this.talking && Math.sin(t * 15) > 0) e = EX.talk; else if (this.blink < 0 && (e === 0 || e === 7 || e === 5)) e = EX.blink;
    if (e !== this.shown) this.setEx(e);
  }
}
const KIND = { small: ['#7f73c9', '#574b9e', 1, '#ffd76a'], dusk: ['#5a93c9', '#3b5f9e', 1.12, '#fff2a0'], thorn: ['#c96f9f', '#8d4478', 1.25, '#ffe08a'], boss: ['#54468f', '#2c2358', 3.1, '#ff7d6a'], hay: ['#f0c65c', '#c98a35', 1.05, '#c0563f'], bloom: ['#f7a8c0', '#d8708f', 1.05, '#7a5ad0'], moss: ['#86bf6e', '#4a7f4f', 1.15, '#ffd76a'], frost: ['#c9ebf8', '#7fb4dc', 1.15, '#3f6fc0'], sand: ['#e8bd80', '#b87f48', 1.15, '#8a3f5a'], ink: ['#5a567c', '#26243c', 1.2, '#7ff0e2'], b_hay: ['#f0c65c', '#a8682a', 2.6, '#d84a3a'], b_moss: ['#6faf78', '#2a5a50', 2.7, '#d3e2ff'], b_frost: ['#c9ebf8', '#5f94c8', 2.8, '#2f5ad0'], b_sand: ['#e8a868', '#94502f', 2.9, '#ffcf3d'], silence: ['#f4f2fa', '#c4c0d8', 1, '#8a90b0'], rain: ['#9fb4e6', '#5a6fae', 1.15, '#fff2a0'], stone: ['#d3c8b2', '#8a7f6e', 1.2, '#7ff0e2'], b_rain: ['#8fa6e0', '#3d4f94', 3, '#fff2a0'], b_stone: ['#cfc4ae', '#6f6556', 3.1, '#7ff0e2'], vine: ['#7fc06a', '#3f7f48', 1.15, '#ffd76a'], tide: ['#6cc4e0', '#2f7fae', 1.15, '#fff2a0'], steam: ['#f3c9b6', '#d8907c', 1.15, '#7a4a6a'], ember: ['#ff8a4a', '#8a2f28', 1.2, '#fff0a0'], b_vine: ['#5fa858', '#24583a', 2.8, '#ffe27a'], b_tide: ['#4fb0d8', '#1f5a8c', 2.9, '#fff2a0'], b_steam: ['#f0c0ae', '#b8685c', 3, '#5a3a5a'], echo: ['#a58af0', '#4a3590', 3.3, '#fff0b0'], yarn: ['#efb09c', '#c9705f', 1.15, '#5a3a5a'], fold: ['#fbf1dc', '#d9b896', 1.15, '#c0563f'], glassy: ['#bfe9ea', '#7fb8c4', 1.15, '#5f5fae'], blot: ['#7f98cc', '#3a4a86', 1.2, '#fff2a0'], cog: ['#ecc87c', '#a8743c', 1.2, '#7a3a2a'], b_yarn: ['#e8937f', '#8f3f4a', 3, '#fff0b0'], b_fold: ['#fff6e6', '#c9a27c', 3, '#c0563f'], b_glassy: ['#a8dfe6', '#4f8fa8', 3.1, '#5a4aa0'], b_blot: ['#5f78b8', '#1f2858', 3.1, '#fff2a0'], b_cog: ['#e6b860', '#80502c', 3.2, '#ff6a4a'], endless: ['#5a5f9e', '#1c1c48', 3.7, '#ffe9a0'] };
const BIG = { boss: 1, b_hay: 1, b_moss: 1, b_frost: 1, b_sand: 1, b_vine: 1, b_tide: 1, b_steam: 1, b_rain: 1, b_stone: 1, echo: 1, b_yarn: 1, b_fold: 1, b_glassy: 1, b_blot: 1, b_cog: 1, endless: 1 };
const slimeM = toon({}, 0, .75), shineM = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
export class Moya {
  constructor(kind) {
    const [c, d, s, e] = KIND[kind]; this.kind = kind; this.root = new T.Group(); this.sc = s; this.t = Math.random() * 9; this.act = null; this.actT = 0; this.ex = 0; this.exT = 0;
    const b = new B(); if (kind === 'silence') { this.mask(b); return; } const L = [[0, .42, 0, .4725, .414, .45]];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .45, fr = Math.sin(a) > .5, r = fr ? .13 : .19 + (i % 3) * .025; L.push([Math.cos(a) * (fr ? .3 : .37), fr ? .1 : .17, Math.sin(a) * .33, r, r * .85, r]); }
    L.push([-.25, .72, -.08, .19], [.23, .75, -.1, .22], [0, .84, -.12, .2]); if (kind === 'boss') for (const s2 of [-1, 1]) L.push([s2 * .55, .22, .1, .15, .18, .15]);
    const skin = blob(L, { c: [0, .42, 0], k: 24, det: BIG[kind] ? 16 : 11 }); b.add(skin.g, c, { g: d });
    const acc = kind.replace('b_', '');
    if (acc === 'hay') for (let i = 0; i < 9; i++) { const a = i * .7; b.cone(.05, .42, i % 2 ? '#ffe08a' : '#e0a83f', { p: [Math.cos(a) * .2, .98, Math.sin(a) * .17 - .1], r: [Math.sin(a) * .6, 0, -Math.cos(a) * .6] }, 5); }
    if (acc === 'bloom') { for (let i = 0; i < 6; i++) b.ball(1, i % 2 ? '#fff0f5' : '#ffd0df', { p: [Math.cos(i * 1.047) * .2, .98, Math.sin(i * 1.047) * .2 - .1], s: [.17, .05, .11], r: [0, -i * 1.047, .4] }, 9); b.ball(.1, '#ffd25e', { p: [0, 1.0, -.1] }, 8); }
    if (acc === 'moss') for (const [x, z, k] of [[0, -.1, 1], [-.3, -.05, .7], [.28, -.15, .6]]) { b.cyl(.06 * k, .08 * k, .25 * k, '#fff1dc', { p: [x, .95, z] }, 7); b.add(new T.LatheGeometry([[.05, -.01], [.2, -.045], [.235, -.03], [.225, .03], [.16, .13], [.07, .18], [0, .19]].map(p => new T.Vector2(p[0] * k, p[1] * k)), 16), '#d9563f', { p: [x, 1.04 + .04 * k, z], g: '#a83a34' }); for (let i = 0; i < 5; i++) { const a = i * 1.257 + .5; b.ball(.034 * k, '#fff6e4', { p: [x + Math.cos(a) * .155 * k, 1.04 + .04 * k + .115 * k, z + Math.sin(a) * .155 * k], s: [1, .7, 1] }, 6); } b.ball(.03 * k, '#fff6e4', { p: [x, 1.23 * 1 + (k - 1) * .23, z], s: [1.2, .5, 1.2] }, 6); }
    if (acc === 'frost') for (let i = 0; i < 6; i++) b.add(new T.CylinderGeometry(0, .09, .45, 5), '#f2fcff', { p: [Math.cos(i * 1.047) * .25, .92, Math.sin(i * 1.047) * .22 - .12], r: [Math.sin(i * 1.047) * .5, 0, -Math.cos(i * 1.047) * .5], g: '#8fd0f0', flat: 1 });
    if (acc === 'sand') { for (const s2 of [-1, 1]) b.cone(.11, .5, '#c9714a', { p: [s2 * .3, .92, -.08], r: [0, 0, -s2 * .5], g: '#8a4530' }, 7); b.cone(.1, .4, '#c9714a', { p: [0, 1.0, -.15] }, 7); }
    if (acc === 'ink') for (let i = 0; i < 5; i++) b.ball(1, '#2f2c48', { p: [Math.cos(i * 1.257 + .94) * .5, .15 + (i % 2) * .08, Math.sin(i * 1.257 + .94) * .47], s: [.1, Math.sin(i * 1.257 + .94) > .5 ? .13 : .24, .1] }, 10);
    if (acc === 'vine') { for (let i = 0; i < 7; i++) { const a = i * .9; b.ball(1, i % 2 ? '#a5dc74' : '#8fcf62', { p: [Math.cos(a) * .24, .98 + (i % 2) * .05, Math.sin(a) * .22 - .1], s: [.24, .035, .1], r: [0, -a, .5], g: '#4f8f48' }, 9); } for (const s2 of [-1, 1]) b.add(tube([[s2 * .1, .98, -.12], [s2 * .3, 1.28, -.1], [s2 * .5, 1.22, -.02], [s2 * .48, 1.05, .02]], .035, .02, 8, 7), '#5f9f4c'); for (let i = 0; i < 5; i++) b.ball(1, '#ff8fb0', { p: [Math.cos(i * 1.257) * .1, 1.12, Math.sin(i * 1.257) * .1 - .1], s: [.09, .03, .06], r: [0, -i * 1.257, .4] }, 8); b.ball(.05, '#ffd25e', { p: [0, 1.14, -.1] }, 8); }
    if (acc === 'tide') { for (const s2 of [-1, 1]) { b.add(tube([[s2 * .16, .92, -.1], [s2 * .28, 1.14, -.12], [s2 * .24, 1.36, -.12]], .055, .03, 6, 7), '#ff9a8c', { g: '#d8607a' }).add(tube([[s2 * .27, 1.12, -.12], [s2 * .44, 1.24, -.1]], .04, .025, 4, 7), '#ff9a8c').ball(1, '#a8e4f2', { p: [s2 * .52, .5, -.02], s: [.16, .2, .05], r: [0, s2 * .4, -s2 * .7], g: '#5fb0d0' }, 9); } for (let i = 0; i < 4; i++) b.ball(.06 - i * .008, '#e8fbff', { p: [Math.sin(i * 2) * .14, 1.05 + i * .13, -.05] }, 9); }
    if (acc === 'steam') { b.box(.52, .07, .4, '#fffaf2', { p: [0, 1.02, -.1], r: [.05, .15, 0], g: '#e4d9ca' }).box(.5, .06, .1, '#7ab0d8', { p: [0, 1.065, -.02], r: [.05, .15, 0] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(.21, .3, .06, i % 2 ? '#c9935c' : '#b98a5c', { p: [Math.sin(a) * .56, .13, Math.cos(a) * .53], r: [0, a, 0] }); } b.add(new T.TorusGeometry(.565, .028, 6, 30), '#e0b04a', { p: [0, .17, 0], r: [1.57, 0, 0] }); for (let i = 0; i < 3; i++) b.ball(.09 - i * .02, '#ffffff', { p: [.22 + i * .07, 1.12 + i * .15, -.15] }, 10); }
    if (acc === 'rain') { for (const [x, y, z, r] of [[-.22, 1.06, -.12, .2], [.04, 1.16, -.14, .25], [.28, 1.05, -.12, .19], [.04, 1.02, .04, .18]]) b.ball(r, '#f2f5fd', { p: [x, y, z], g: '#a9b6dc' }, 12); for (let i = 0; i < 6; i++) b.add(new T.ConeGeometry(.035, .13, 7), '#7fc8f4', { p: [Math.cos(i * 1.05 + .5) * .58, .5 + (i % 3) * .16, Math.sin(i * 1.05 + .5) * .54] }); }
    if (acc === 'stone') { for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .3 + (i % 4) * .2; if (Math.sin(a) > .45 && y < .85) continue; b.add(new T.DodecahedronGeometry(.13 + (i % 3) * .03), i % 2 ? '#b8ad98' : '#a49a86', { p: [Math.cos(a) * .46, y, Math.sin(a) * .42 - .04], flat: 1 }); } for (let i = 0; i < 3; i++) b.add(new T.CylinderGeometry(.17 - i * .035, .21 - i * .035, .12, 7), i % 2 ? '#b8ad98' : '#d8ceb8', { p: [0, 1.0 + i * .12, -.1], flat: 1 }); b.ball(.1, '#7fae5a', { p: [.09, 1.33, -.08], s: [1.2, .5, 1.1] }, 8); }
    if (acc === 'ember') for (let i = 0; i < 8; i++) { const a = i * .8, q = i ? .22 : 0; b.cone(.1 - (i % 3) * .015, .42 + (i % 3) * .1, i % 2 ? '#ffd25e' : '#ff6a2c', { p: [Math.cos(a) * q, 1.02 + (i ? 0 : .12), Math.sin(a) * q - .12], r: [Math.sin(a) * .45, 0, -Math.cos(a) * .45], g: '#d83a24' }, 7); }
    if (kind === 'echo') { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.add(new T.CylinderGeometry(0, .075, .42 + (i % 2) * .16, 6), '#fff0d8', { p: [Math.cos(a) * .27, 1.06, Math.sin(a) * .24 - .1], r: [Math.sin(a) * .35, 0, -Math.cos(a) * .35], g: '#e8a08a' }); } b.add(new T.TorusGeometry(.27, .05, 8, 24), '#e9b84a', { p: [0, .95, -.1], r: [1.57, 0, 0] }); for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) b.add(new T.TorusGeometry(.13 + k * .085, .022, 6, 18, 2.2), '#e8dcff', { p: [s2 * .52, .5, .02], r: [0, 0, s2 > 0 ? -1.1 : Math.PI - 1.1] }); }
    // ツムギ島：糸まき、折り鶴、割れたガラス、羽根ペンとインク、歯車、月と終わらない時計
    if (acc === 'yarn') { for (let i = 0; i < 6; i++) b.add(new T.TorusGeometry(.5, .022, 5, 34, 4.4), i % 2 ? '#fbd3c4' : '#c9705f', { p: [0, .44, -.03], r: [.5 + i * .5, i * .9, i * .4], s: [1, .9, .96] }); b.add(new T.TorusGeometry(.2, .05, 7, 20), '#d8607a', { p: [-.02, .97, -.1], r: [1.4, 0, 0] }); for (const s2 of [-1, 1]) b.cyl(.022, .022, .8, '#e2b98c', { p: [s2 * .16, 1.16, -.1], r: [0, 0, -s2 * .6] }, 7).ball(.055, '#fff0d0', { p: [s2 * .38, 1.49, -.1] }, 8); }
    if (acc === 'fold') { const tri = (p, c2) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...p, ...p.slice(3, 6), ...p.slice(0, 3), ...p.slice(6)], 3)); g.computeVertexNormals(); b.add(g, c2); }; for (const s2 of [-1, 1]) { tri([s2 * .1, .92, -.1, s2 * .8, 1.45, -.2, s2 * .42, .84, -.28], s2 > 0 ? '#f2a08c' : '#f7b8a4'); tri([s2 * .1, .92, -.1, s2 * .8, 1.45, -.2, s2 * .3, .98, .1], '#fff8ea'); } tri([0, .92, -.02, 0, 1.42, .14, .09, .94, -.14], '#f2a08c'); tri([0, .92, -.02, 0, 1.42, .14, -.09, .94, -.14], '#f7b8a4'); tri([0, 1.42, .14, 0, 1.26, .34, .04, 1.34, .12], '#d8607a'); tri([0, .9, -.2, 0, 1.3, -.62, .1, .9, -.28], '#fff8ea'); }
    if (acc === 'glassy') for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? .3 : 0, h = .36 + (i % 3) * .14; b.add(new T.OctahedronGeometry(.13), i % 3 === 0 ? '#ffd3e6' : i % 2 ? '#eefcff' : '#9fdce6', { p: [Math.cos(a) * q, .98 + h * .3 - (i ? .04 : -.1), Math.sin(a) * q * .8 - .13], s: [.65, h * 3.2, .65], r: [Math.sin(a) * .5, a, -Math.cos(a) * .5], flat: 1 }); }
    if (acc === 'blot') { b.add(new T.LatheGeometry([[0, 0], [.21, 0], [.24, .06], [.2, .2], [.1, .26], [.1, .32], [.15, .34], [0, .34]].map(p => new T.Vector2(...p)), 18), '#f0d8b0', { p: [-.04, .9, -.12], g: '#c99a6c' }).add(new T.TorusGeometry(.215, .02, 5, 18), '#d8607a', { p: [-.04, .99, -.12], r: [1.57, 0, 0] }); for (let i = 0; i < 6; i++) b.ball(1, i % 2 ? '#fffaf0' : '#e6e0f4', { p: [.08 + i * .055, 1.28 + i * .11, -.12], s: [.1 - i * .009, .1, .025], r: [0, 0, -.45] }, 8); b.cyl(.012, .012, .75, '#e0b04a', { p: [.2, 1.52, -.12], r: [0, 0, -.46] }, 5); for (let i = 0; i < 7; i++) b.ball(.05 + (i % 3) * .025, '#2f3f7a', { p: [Math.cos(i * .9 + .3) * .62, .1 + (i % 2) * .05, Math.sin(i * .9 + .3) * .58], s: [1.3, .6, 1.3] }, 8); }
    if (acc === 'cog') { const cog = (R2, n, x, y, z, rx, c2) => { b.add(new T.TorusGeometry(R2 * .72, R2 * .2, 7, 24), c2, { p: [x, y, z], r: [rx, 0, 0] }).cyl(R2 * .22, R2 * .22, .1, '#fff0d0', { p: [x, y, z], r: [rx + 1.57, 0, 0] }, 10); for (let i = 0; i < n; i++) { const a = i / n * TAU, m = new T.Matrix4().makeRotationX(rx).setPosition(x, y, z); b.box(R2 * .22, R2 * .24, .09, c2, { m, p: [Math.cos(a) * R2, Math.sin(a) * R2, 0], r: [0, 0, a] }); if (i % 3 === 0) b.box(R2 * .7, R2 * .1, .05, '#c98f4a', { m, p: [Math.cos(a) * R2 * .4, Math.sin(a) * R2 * .4, 0], r: [0, 0, a] }); } }; cog(.36, 10, 0, 1.2, -.14, 0, '#f3d79a'); cog(.2, 8, .5, .82, -.08, .2, '#a9b8d0'); cog(.17, 8, -.52, .74, -.04, .2, '#e0916c'); }
    if (acc === 'endless') { b.add(new T.TorusGeometry(.42, .1, 9, 30, 3.7), '#ffeeb0', { p: [0, 1.5, -.16], r: [0, 0, 2.86], g: '#e6b860' }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(new T.OctahedronGeometry(i % 3 ? .045 : .08), i % 3 ? '#cfd6ff' : '#fff0b0', { p: [Math.cos(a) * .84, .52 + Math.sin(a * 2) * .1, Math.sin(a) * .82], s: [1, 1.6, 1] }); } b.add(new T.TorusGeometry(.84, .02, 6, 44), '#8f97d8', { p: [0, .52, 0], r: [1.57, .12, 0] }); for (const [l, w2, a] of [[.5, .05, .04], [.34, .07, -.06]]) b.box(w2, l, .04, '#fff0b0', { p: [Math.sin(-a) * l / 2, 1.44 + l / 2, -.12], r: [0, 0, a] }); b.ball(.07, '#fff0b0', { p: [0, 1.44, -.1] }, 9); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .12 + (i * .037) % .85, q = .47 * Math.sqrt(Math.max(.1, 1 - ((y - .42) / .55) ** 2)); if (Math.sin(a) > .5) continue; b.ball(.012 + (i % 3) * .008, '#fff6d0', { p: [Math.cos(a) * q, y, Math.sin(a) * q - .02] }, 5); } }
    if (kind.startsWith('b_')) for (let i = 0; i < 8; i++) { const a = -.25 * Math.PI + (i - 3.5) / 7 * 4.1 - Math.PI * .25; b.add(new T.OctahedronGeometry(.07), '#fff6c9', { p: [Math.cos(a) * .72, .5 + Math.sin(a * 2) * .12, Math.sin(a) * .7], s: [1, 1.7, 1] }); }
    if (!BIG[kind] && acc !== 'hay' && acc !== 'bloom') for (let i = 0; i < 9; i++) { const a = i * .62, r = .13 - i * .012; b.ball(.055 - i * .004, c, { p: [Math.sin(a) * r + .02, 1.0 + i * .018, -.12 + Math.cos(a) * r * .3] }, 8); }
    if (kind === 'thorn') for (let i = 0; i < 7; i++) if (Math.sin(i / 7 * TAU) < .7) b.cone(.07, .22, '#f5d3e4', { p: [Math.cos(i / 7 * TAU) * .5, .5, Math.sin(i / 7 * TAU) * .46 - .08], r: [Math.sin(i / 7 * TAU) * 1, 0, -Math.cos(i / 7 * TAU) * 1] }, 6);
    if (kind === 'dusk') for (const s2 of [-1, 1]) b.ball(1, '#a8d4f2', { p: [s2 * .43, .5, 0], s: [.1, .2, .06], r: [0, 0, -s2 * .6] });
    if (kind === 'boss') { for (let i = 0; i < 5; i++) b.cone(.06, .26, '#ffc85a', { p: [Math.cos(i / 5 * TAU) * .16, 1.1, Math.sin(i / 5 * TAU) * .16], r: [Math.sin(i / 5 * TAU) * .35, 0, -Math.cos(i / 5 * TAU) * .35] }, 6); b.add(new T.TorusGeometry(.17, .035, 8, 18), '#ffc85a', { p: [0, 1.0, 0], r: [1.57, 0, 0] }); for (let i = 0; i < 5; i++) b.ball(.032, i ? '#7ff0ff' : '#ff6a7a', { p: [Math.sin(i * 1.257) * .2, 1.0, Math.cos(i * 1.257) * .2] }, 8); }
    this.m = b.mesh(slimeM, BIG[kind] ? outlineMat(.013, 0x1a1236) : OLS); this.root.add(this.m);
    this.tex = faceTex(e, { line: '#221a44', brow: '#221a44', bw: .022, ex: .15, er: .95, ey: -.01 });
    const fg = new T.SphereGeometry(.48, 30, 22, Math.PI / 2 - .72, 1.44, Math.PI * .36, Math.PI * .34), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), y = fp.getY(i) * .885 + .01, z = fp.getZ(i) * .955, l = Math.hypot(x, y, z), r = skin.rad(x / l, y / l, z / l) + .008; fp.setXYZ(i, x / l * r, .42 + y / l * r, z / l * r); } const f = new T.Mesh(fg, new T.MeshBasicMaterial({ map: this.tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); f.renderOrder = 2; const gb = new B(); for (const [a, h, w] of [[-.44, .56, .13], [-.6, .37, .055]]) { const g = new T.CircleGeometry(1, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = a + p.getX(i) * w, y = h + p.getY(i) * w * .62 + p.getX(i) * w * .35, z = Math.sqrt(Math.max(.01, 1 - x * x - y * y)), l = Math.hypot(x, y, z), r = skin.rad(x / l, y / l, z / l) + .012; p.setXYZ(i, x / l * r, .42 + y / l * r, z / l * r); } gb.add(g, '#fff'); } const gm = new T.Mesh(gb.geo(), shineM); gm.renderOrder = 2; this.m.add(gm); this.m.add(f);
    this.root.scale.setScalar(s); this.setEx(0);
  }
  mask(b) { // The Silence: a huge sealed book that swims in spilled ink
    b.box(2.5, 3, .2, '#5b6f9e', { p: [0, 2.05, .36], g: '#3a4a78' }).box(2.5, 3, .2, '#5b6f9e', { p: [0, 2.05, -.36], g: '#3a4a78' }).box(2.3, 2.8, .56, '#f3ead4', { p: [.04, 2.05, 0], g: '#cdbf9f' }).cyl(.46, .46, 3, '#4a5c8c', { p: [-1.25, 2.05, 0], s: [.6, 1, 1], g: '#33426c' }, 16);
    for (const y of [1, 2.05, 3.1]) b.cyl(.48, .48, .14, '#e0b04a', { p: [-1.26, y, 0], s: [.63, 1, 1.02] }, 16);
    for (const x of [-1.02, 1.08]) for (const y of [.72, 3.38]) b.box(.42, .42, .3, '#e0b04a', { p: [x, y, .36], r: [0, 0, .785], s: .8 }); b.box(.3, .5, 1.05, '#c98f3a', { p: [1.24, 2.05, 0] }).ball(.17, '#d8506a', { p: [1.26, 2.05, .56] }, 10);
    for (const s2 of [-1, 1]) for (let k = 0; k < 4; k++) b.ball(1, k % 2 ? '#7a6ab8' : '#6a5aa8', { p: [s2 * (1.75 + k * .27), 2.3 + k * .3, -.15], s: [.4 - k * .05, .15, .24], r: [0, 0, s2 * (.55 + k * .12)] }, 10);
    b.cone(.09, 1.1, '#f6f0e0', { p: [.5, 4.05, 0], r: [0, 0, -.35], g: '#c9b8e8' }, 7).cone(.07, .85, '#d8506a', { p: [.05, 3.95, 0], r: [0, 0, .15] }, 7);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.ball(1, i % 2 ? '#3f3a78' : '#2f2c5c', { p: [Math.cos(a) * 1.15, .22, Math.sin(a) * .7], s: [.42, .3, .38] }, 10); }
    this.m = b.mesh(slimeM, outlineMat(.022, 0x1a1a3c)); this.root.add(this.m); this.tex = faceTex('#ffcf5a', { line: '#1c2142', ey: -.05, ex: .15 }); const f = new T.Mesh(new T.PlaneGeometry(2.1, 1.75), new T.MeshBasicMaterial({ map: this.tex, transparent: true })); f.position.set(.02, 2.1, .475); f.renderOrder = 2; this.m.add(f);
    this.pages = new T.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p = new B(); p.box(.42, .56, .03, '#fffdf6'); const o = p.mesh(M.prop); o.position.set(Math.cos(a) * 1.9, 1.7 + Math.sin(a * 3) * .5, Math.sin(a) * 1.9); o.rotation.set(.2, -a, .3); this.pages.add(o); } this.root.add(this.pages); this.sc = 2.2; this.setEx(0);
  }
  setEx(e) { this.shown = e; setEx(this.tex, e); }
  emote(e, t = 1) { this.ex = EX[e]; this.exT = t; }
  play(a) { this.act = a; this.actT = 0; }
  update(dt) {
    this.t += dt; const t = this.t; let q = Math.sin(t * 4) * .07, y = 0, z = 0; if (this.pages) { this.pages.rotation.y = t * .7; q *= .25; }
    if (this.act) { this.actT += dt; const a = this.actT; if (this.act === 'hit') { q = Math.sin(a * 30) * .28 * Math.max(0, 1 - a * 2); z = -Math.max(0, .35 - a) * 1; if (a > .6) this.act = null; } if (this.act === 'atk') { const k = Math.sin(Math.min(1, a / .5) * Math.PI); z = k * 1.1 / Math.sqrt(this.sc); y = k * .5; q = k * .15; if (a > .5) this.act = null; } if (this.act === 'die') { const k = Math.max(0, 1 - a * 1.6); this.m.scale.set(k * 1.2, k * .5, k * 1.2); return; } }
    else if (this.hop) { const h = Math.abs(Math.sin(t * 5)); y = h * .3; q = (h - .5) * .2; }
    this.m.scale.set(1 - q * .6, 1 + q, 1 - q * .6); this.m.position.set(0, y + (this.pages ? .35 + Math.sin(t * 1.6) * .15 : 0), z);
    if (this.exT > 0) { this.exT -= dt; if (this.exT <= 0) this.ex = 0; }
    let e = this.ex; if (e === 0 && t % 3.4 < .12) e = 1; if (e !== this.shown) this.setEx(e);
  }
}
