// 宿屋の立て看板。柱に板をつるし、両面に名前を書く
import * as T from 'three'; import { B, M } from './geo.js';
export function signTex(ja, en, plain) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#f6ead2'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#8a5a3c'; x.lineWidth = 10; x.strokeRect(16, 16, 480, 288); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (!plain) { x.fillStyle = '#4a63b0'; x.beginPath(); x.arc(256, 88, 40, 0, 7); x.fill(); x.fillStyle = '#f6ead2'; x.beginPath(); x.arc(274, 76, 34, 0, 7); x.fill(); } // 三日月
  x.fillStyle = '#3a2c26'; const fit = (t, w, s, y) => { x.font = `800 ${s}px MPR,sans-serif`; const m = x.measureText(t).width; if (m > w) x.font = `800 ${s * w / m}px MPR,sans-serif`; x.fillText(t, 256, y); }; fit(ja, 440, plain ? 92 : 62, plain ? 130 : 180); fit(en, 430, plain ? 52 : 36, plain ? 232 : 250); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function signBoard(map) {
  const b = new B(), w = '#8a5a3c'; b.box(.13, 2.35, .13, w, { p: [-.72, 1.17, 0], g: '#5f3d2a' }).box(1.62, .1, .1, w, { p: [.02, 2.2, 0] }).box(.34, .1, .34, '#a39a92', { p: [-.72, .04, 0] }).ball(.09, '#e6b84a', { p: [-.72, 2.42, 0] }, 10); for (const x of [-.36, .56]) b.box(.03, .2, .03, '#54505e', { p: [x, 2.08, 0] }); b.box(1.24, .8, .07, w, { p: [.1, 1.6, 0] });
  const g = new T.Group(), m = b.mesh(M.prop); m.castShadow = true; g.add(m); const mt = new T.MeshStandardMaterial({ map, roughness: .85 }); for (const s of [0, Math.PI]) { const q = new T.Mesh(new T.PlaneGeometry(1.16, .725), mt); q.position.set(.1, 1.6, s ? -.04 : .04); q.rotation.y = s; g.add(q); } return g;
}
