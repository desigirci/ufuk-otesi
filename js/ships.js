// Özgün gemi ve istasyon modelleri (tamamı prosedürel).
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/three/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function panelTextures() {
  const N = 1024, mk = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = f; x.fillRect(0, 0, N, N); return [c, x]; };
  const [cm, m] = mk('#c4c8cc'), [cb, b] = mk('#999'), [cr, r] = mk('#888'), [ce, e] = mk('#000');
  const split = (x, y, w, h, d) => {
    if (d > 0 && (w > 60 || h > 60) && rnd() > .06) {
      if (w > h) { const k = Math.round(w * (.3 + rnd() * .4)); split(x, y, k, h, d - 1); split(x + k, y, w - k, h, d - 1); }
      else { const k = Math.round(h * (.3 + rnd() * .4)); split(x, y, w, k, d - 1); split(x, y + k, w, h - k, d - 1); } return;
    }
    const g = 165 + rnd() * 60 | 0; m.fillStyle = `rgb(${g},${g + 3},${g + 7})`; m.fillRect(x, y, w, h);
    const q = 120 + rnd() * 90 | 0; b.fillStyle = `rgb(${q},${q},${q})`; b.fillRect(x, y, w, h);
    const s = 80 + rnd() * 110 | 0; r.fillStyle = `rgb(${s},${s},${s})`; r.fillRect(x, y, w, h);
    m.strokeStyle = 'rgba(30,36,44,.55)'; m.lineWidth = 2; m.strokeRect(x, y, w, h); b.strokeStyle = '#222'; b.lineWidth = 3; b.strokeRect(x, y, w, h);
    if (rnd() < .2) for (let i = 0; i < 8; i++) { const yy = y + 6 + i * 6; if (yy < y + h - 6) { b.fillStyle = '#333'; b.fillRect(x + 6, yy, w - 12, 2); m.fillStyle = 'rgba(20,24,30,.4)'; m.fillRect(x + 6, yy, w - 12, 2); } }
    else if (rnd() < .3 && w > 36) { const hue = rnd() < .75 ? '255,226,170' : '190,226,255'; for (let i = x + 8; i < x + w - 9; i += 10) if (rnd() < .6) { e.fillStyle = `rgba(${hue},${.4 + rnd() * .6})`; e.fillRect(i, y + (h / 2 | 0), 5, 3); } }
  };
  split(0, 0, N, N, 9);
  for (let i = 0; i < 260; i++) { const x = rnd() * N, y = rnd() * N, l = 20 + rnd() * 120; const g = m.createLinearGradient(x, y, x, y + l); g.addColorStop(0, 'rgba(40,36,32,.16)'); g.addColorStop(1, 'rgba(40,36,32,0)'); m.fillStyle = g; m.fillRect(x, y, 2 + rnd() * 8, l); }
  const t = (c, s) => { const k = new THREE.CanvasTexture(c); k.wrapS = k.wrapT = THREE.RepeatWrapping; k.anisotropy = 8; if (s) k.colorSpace = THREE.SRGBColorSpace; return k; };
  return { map: t(cm, 1), bump: t(cb), rough: t(cr), em: t(ce, 1) };
}
let P; const mats = {};
export function hull(color = '#ffffff', { metal = .55, em = 1.6, emc = '#ffffff', key } = {}) {
  P ||= panelTextures(); const k = key || color + metal + em + emc;
  if (!mats[k]) { mats[k] = new THREE.MeshStandardMaterial({ color, map: P.map, bumpMap: P.bump, bumpScale: 1.2, roughnessMap: P.rough, roughness: 1, metalness: metal, emissiveMap: P.em, emissive: new THREE.Color(emc).multiplyScalar(em) }); mats[k].userData.shared = true; }
  return mats[k];
}
export function glow(color, i = 3) { const k = 'g' + color + i; if (!mats[k]) { mats[k] = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i) }); mats[k].userData.shared = true; } return mats[k]; }
// Baskın normale göre UV: paneller her parçada aynı ölçekte kalır
export function boxUV(g, s = .05) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, uv = new Float32Array(p.count * 2), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), n = V(0, 0, 0);
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.crossVectors(b.clone().sub(a), c.clone().sub(a)); const sg = [n.x < 0 ? 1 : -1, 1, n.z < 0 ? -1 : 1], x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
    [a, b, c].forEach((q, j) => { const [u, v] = x > y && x > z ? [q.z * sg[0], q.y] : y > z ? [q.x, q.z] : [q.x * sg[2], q.y]; uv[(i + j) * 2] = u * s; uv[(i + j) * 2 + 1] = v * s; });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const M = (g, m, p, r, s) => { const o = new THREE.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...(s.length ? s : [s, s, s])); return o; };
function plate(pts, h, bevel = .3, uv = .05) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return boxUV(g, uv); }
const mir = pts => [...pts, ...pts.slice().reverse().map(([x, y]) => [-x, y])];
function engine(grp, x, y, z, r, col) {
  grp.add(M(boxUV(new THREE.CylinderGeometry(r * 1.25, r * 1.05, r * 1.6, 24, 1, true), .1), hull('#5a6068', { em: 0, metal: .8 }), [x, y, z], [Math.PI / 2, 0, 0]));
  const d = M(new THREE.CircleGeometry(r, 24), glow(col, 1.9), [x, y, z + r * .5]); grp.add(d);
  const f = new THREE.Mesh(new THREE.ConeGeometry(r * .85, r * 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  f.rotation.x = Math.PI / 2; f.position.set(x, y, z + r * 5); grp.add(f); (grp.userData.flames ||= []).push(f);
}
function blinker(grp, x, y, z, col, s = .22, ph = 0) { const m = M(new THREE.SphereGeometry(s, 8, 6), glow(col, 5), [x, y, z]); m.userData.ph = ph; grp.add(m); (grp.userData.blink ||= []).push(m); }
function finish(g, radius) {
  g.userData.radius = radius; const bl = g.userData.blink || [], spin = g.userData.spin || [];
  g.userData.tick = (t, dt) => { for (const b of bl) b.visible = ((t * .8 + b.userData.ph) % 1) < .18; for (const [o, ax, sp] of spin) o.rotation[ax] += sp * dt; };
  return g;
}

export const BUILD = {
  // Anka: mızrak gövde, gövdeyi saran akı halkası, süpürülmüş kanatçıklar
  anka() {
    const g = new THREE.Group(), h = hull('#dfe4ea'), d = hull('#59626e', { em: .4 }), am = hull('#d98a3a', { em: 0, metal: .3 });
    g.add(M(plate(mir([[.35, 13], [1.5, 7], [2.3, 0], [2.6, -6], [1.9, -9]]), 1.3, .45, .09), h));
    g.add(M(plate(mir([[.3, 9], [1, 5], [1.5, -1], [1.3, -8]]), 1.1, .4, .1), h, [0, 1.25, 0])); g.add(M(plate(mir([[.4, 7], [1.3, 2], [1.4, -7]]), .9, .3, .1), d, [0, -1.25, 0]));
    g.add(M(new THREE.SphereGeometry(1, 32, 16, 0, 6.3, 0, 1.6), glow('#9fd4ff', .5), [0, 1.9, -4.6], null, [.75, .55, 1.6]));
    g.add(M(boxUV(new THREE.TorusGeometry(6, .55, 14, 72), .1), h, [0, 0, 4])); g.add(M(new THREE.TorusGeometry(6, .16, 8, 72), glow('#58b8ff', 1.7), [0, 0, 4.55])); g.add(M(new THREE.TorusGeometry(5.42, .07, 6, 72), glow('#58b8ff', 1.5), [0, 0, 4]));
    for (const a of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) { const p = M(boxUV(new THREE.BoxGeometry(3.8, .5, 2.6), .1), d, [Math.cos(a) * 3.7, Math.sin(a) * 3.7, 4.2], [0, 0, a]); g.add(p); g.add(M(new RoundedBoxGeometry(1, 1.9, 3.8, 3, .3), am, [Math.cos(a) * 6.1, Math.sin(a) * 6.1, 4], [0, 0, a])); }
    for (const s of [-1, 1]) { const w = plate([[0, 3], [5.6, -4.2], [5.6, -5.4], [0, -3]], .22, .08, .1); if (s < 0) w.scale(-1, 1, 1); const wm = M(w, hull('#dfe4ea', { key: s < 0 ? 'mirr' : undefined }), [s * 2, -.3, 1]); if (s < 0) { wm.material = wm.material.clone(); wm.material.side = THREE.DoubleSide; } g.add(wm); blinker(g, s * 7.7, -.3, 5.8, s < 0 ? '#ff3b30' : '#39ff7a', .16); }
    engine(g, -1.1, .1, 9.4, .75, '#6fc2ff'); engine(g, 1.1, .1, 9.4, .75, '#6fc2ff'); engine(g, 0, 1.3, 8.6, .5, '#6fc2ff');
    return finish(g, 10);
  },
  frigate() {
    const g = new THREE.Group(), h = hull('#cfd6de'), d = hull('#6b7683', { em: .6 });
    g.add(M(plate(mir([[.8, 10], [2.4, 4], [2.6, -8]]), 2, .4, .08), h)); g.add(M(boxUV(new RoundedBoxGeometry(2.6, 1.6, 7, 2, .3), .1), d, [0, 1.8, 2]));
    for (const s of [-1, 1]) { g.add(M(boxUV(new RoundedBoxGeometry(1.4, 1.8, 10, 2, .4), .1), h, [s * 4.6, 0, 3])); g.add(M(boxUV(new THREE.BoxGeometry(3, .5, 3), .1), d, [s * 3, 0, 3])); engine(g, s * 4.6, 0, 8.4, .6, '#6fc2ff'); blinker(g, s * 5.4, 0, -1, s < 0 ? '#ff3b30' : '#39ff7a', .15); }
    return finish(g, 10);
  },
  raider() { // Kezzar akıncısı: açık çene biçimi
    const g = new THREE.Group(), h = hull('#6d4a42', { emc: '#ff6a3a', em: 1.4, metal: .7 }), d = hull('#2d2526', { emc: '#ff5a2a', em: 1.2, metal: .8 });
    g.add(M(boxUV(new THREE.OctahedronGeometry(3, 1), .1), d, [0, 0, 2], null, [1, .55, 1.7]));
    for (const s of [-1, 1]) {
      const c = new THREE.CatmullRomCurve3([V(s * 1, 0, 5), V(s * 5, .5, 3), V(s * 6.2, .3, -3), V(s * 3, -.4, -10)]); const t = new THREE.TubeGeometry(c, 26, 1, 6); const p = t.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 7) / 26, q = c.getPointAt(Math.min(k, 1)), w = Math.sin(Math.PI * (k * .9 + .1)) * .95 + .1; p.setXYZ(i, q.x + (p.getX(i) - q.x) * w * .8, q.y + (p.getY(i) - q.y) * w * 1.5, q.z + (p.getZ(i) - q.z) * w); } t.computeVertexNormals(); g.add(M(boxUV(t, .1), h));
      g.add(M(new THREE.SphereGeometry(.32, 10, 8), glow('#ff4a20', 4), [s * 3, -.4, -9.7])); engine(g, s * 1.3, 0, 6.6, .6, '#ff6a30');
    }
    g.add(M(new THREE.SphereGeometry(.7, 16, 10), glow('#ff5a28', 1.6), [0, .8, -1], null, [1, .5, 2])); return finish(g, 10);
  },
  flagship() { // Kezzar amiral gemisi
    const g = new THREE.Group(), h = hull('#5f4038', { emc: '#ff7a4a', em: 2, metal: .7 }), d = hull('#2a2324', { emc: '#ff5a2a', em: 1.6, metal: .8 });
    g.add(M(plate(mir([[3, 52], [9, 30], [12, 0], [20, -30], [8, -44]]), 7, 1.4, .025), h)); g.add(M(plate(mir([[2, 30], [6, 8], [9, -34]]), 6, 1.2, .03), d, [0, 7, 0])); g.add(M(plate(mir([[2, 24], [7, 0], [8, -30]]), 6, 1.2, .03), d, [0, -7, 0]));
    g.add(M(boxUV(new THREE.OctahedronGeometry(6, 1), .06), h, [0, 13, 18], null, [1.2, .8, 1.6]));
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) { const c = new THREE.CatmullRomCurve3([V(s * 9, 0, 24 - k * 16), V(s * 26, 6 - k * 5, 18 - k * 16), V(s * 30, 2 - k * 4, -8 - k * 16), V(s * 17, -2, -34 - k * 13)]); g.add(M(boxUV(new THREE.TubeGeometry(c, 30, 2.1 - k * .35, 6), .04), k % 2 ? d : h)); g.add(M(new THREE.SphereGeometry(1, 12, 8), glow('#ff4a20', 4), [s * 17, -2, -34 - k * 13])); }
    for (const x of [-9, -3, 3, 9]) engine(g, x, 0, 45, 2.3, '#ff6a30'); g.add(M(new THREE.TorusGeometry(5, .5, 8, 40), glow('#ff5020', 3), [0, 0, -48])); return finish(g, 48);
  },
  pirate() { // Yamalı korsan teknesi
    const g = new THREE.Group(), a = hull('#8a7f5a', { em: .8 }), b = hull('#4d5a52', { em: .6 }), c = hull('#8a3f2c', { em: .3 });
    g.add(M(boxUV(new RoundedBoxGeometry(2.6, 2.2, 11, 2, .3), .1), a)); g.add(M(boxUV(new THREE.CylinderGeometry(.5, 1.5, 4, 6), .1), b, [0, 0, -7], [-Math.PI / 2, 0, 0])); g.add(M(boxUV(new THREE.BoxGeometry(5, .7, 3), .1), c, [2.6, .5, 2])); g.add(M(boxUV(new RoundedBoxGeometry(1.8, 2.4, 6, 2, .3), .1), b, [5, .5, 2.4])); g.add(M(boxUV(new THREE.BoxGeometry(4, .35, 4), .1), b, [-3, -.3, 3], [0, .4, .2]));
    g.add(M(boxUV(new THREE.CylinderGeometry(.3, .3, 7, 8), .1), c, [-1.6, 1, -4], [Math.PI / 2, 0, 0])); engine(g, 0, 0, 6, .9, '#ffc26a'); engine(g, 5, .5, 5.6, .6, '#ffc26a'); blinker(g, 0, 1.5, 3, '#ffb020', .2); return finish(g, 9);
  },
  freighter() {
    const g = new THREE.Group(), h = hull('#b9b2a2'), cs = ['#a8553a', '#3f6f7a', '#b98a3c', '#6a7a52', '#7b8794'].map(c => hull(c, { em: .2, metal: .3 }));
    g.add(M(boxUV(new THREE.BoxGeometry(1.6, 1.6, 44), .08), h)); g.add(M(boxUV(new RoundedBoxGeometry(7, 5, 8, 2, .6), .08), h, [0, 1, -25])); g.add(M(boxUV(new RoundedBoxGeometry(9, 7, 8, 2, .6), .08), h, [0, 0, 24]));
    for (let i = 0; i < 6; i++) for (const [x, y] of [[-3, 2.6], [3, 2.6], [-3, -2.6], [3, -2.6]]) if (rnd() > .08) g.add(M(boxUV(new THREE.BoxGeometry(4.6, 4.4, 5.6), .08), cs[rnd() * 5 | 0], [x, y, -16 + i * 6.2]));
    engine(g, -2.5, 0, 29, 1.5, '#ffd9a0'); engine(g, 2.5, 0, 29, 1.5, '#ffd9a0'); blinker(g, 0, 4, -25, '#fff', .3); return finish(g, 26);
  },
  lumari() { // Lumari yelkenlisi: sedefli damla ve ışık yaprakları
    const g = new THREE.Group(), pearl = new THREE.MeshPhysicalMaterial({ color: '#cfe8e2', roughness: .25, metalness: .3, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1 });
    const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(new THREE.Vector2(Math.pow(Math.sin(Math.PI * Math.pow(t, .7)), .9) * 2.4 + .02, t * 20 - 10)); } const b = new THREE.LatheGeometry(pts, 40); b.rotateX(Math.PI / 2); g.add(M(b, pearl));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3, s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(4, 4, 1.5, 12); s.quadraticCurveTo(-1.5, 6, 0, 0); const sg = new THREE.ShapeGeometry(s, 18); const p = sg.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getY(k) * p.getY(k) * .05); const f = M(sg, new THREE.MeshPhysicalMaterial({ color: '#8ff0dc', emissive: '#1f9a88', emissiveIntensity: .9, transparent: true, opacity: .72, side: THREE.DoubleSide, roughness: .2, iridescence: 1 }), [0, 0, 2]); f.rotation.z = a; g.add(f); }
    g.add(M(new THREE.SphereGeometry(.8, 16, 12), glow('#7fffe0', 3), [0, 0, 9.6])); return finish(g, 11);
  },
  probe() { const g = new THREE.Group(); g.add(M(boxUV(new THREE.CylinderGeometry(1, 1, 3, 12), .2), hull('#d8d2c0'))); g.add(M(new THREE.ConeGeometry(2.2, 1, 24, 1, true), hull('#c0c8d0', { key: 'dish' }), [0, 2.2, 0], [Math.PI, 0, 0])); for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(5, .08, 1.6), solar(), [s * 3.8, 0, 0])); blinker(g, 0, 3, 0, '#ff4a3a', .3); return finish(g, 5); }
};
let _sol; function solar() {
  if (_sol) return _sol; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0a1838'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#7f92b8'; x.lineWidth = 1; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 128); x.stroke(); } for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(0, i * 21.3); x.lineTo(256, i * 21.3); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; _sol = new THREE.MeshStandardMaterial({ map: t, metalness: .7, roughness: .3 }); _sol.userData.shared = true; return _sol;
}

const ST = {
  ring() {
    const g = new THREE.Group(), h = hull('#d5dae0', { em: 2.4 }), d = hull('#6f7a86', { em: 1.6 }), W = new THREE.Group(); g.add(W);
    for (const [y, R] of [[16, 62], [-16, 62]]) { W.add(M(boxUV(new THREE.TorusGeometry(R, 5, 12, 96), .025), h, [0, y, 0], [Math.PI / 2, 0, 0])); W.add(M(new THREE.TorusGeometry(R + 5, .35, 6, 96), glow('#ffcf8a', 2.2), [0, y, 0], [Math.PI / 2, 0, 0])); }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; W.add(M(boxUV(new THREE.BoxGeometry(5, 34, 5), .03), d, [Math.cos(a) * 62, 0, Math.sin(a) * 62], [0, -a, 0])); if (i % 2 === 0) for (const y of [16, -16]) W.add(M(boxUV(new THREE.BoxGeometry(54, 2.6, 3.4), .04), d, [Math.cos(a) * 32, y, Math.sin(a) * 32], [0, -a, 0])); }
    g.add(M(boxUV(new THREE.CylinderGeometry(9, 9, 92, 24), .03), h)); g.add(M(boxUV(new THREE.CylinderGeometry(14, 10, 12, 24), .03), d, [0, 50, 0])); g.add(M(boxUV(new THREE.CylinderGeometry(6, 14, 14, 24), .03), d, [0, -52, 0]));
    for (const s of [-1, 1]) for (const y of [78, 96]) { g.add(M(new THREE.BoxGeometry(52, .4, 14), solar(), [s * 32, y, 0], [.5, 0, 0])); } g.add(M(boxUV(new THREE.CylinderGeometry(1.4, 1.4, 60, 10), .1), d, [0, 78, 0]));
    for (let i = 0; i < 6; i++) blinker(g, Math.cos(i) * 11, 57, Math.sin(i) * 11, '#ff5a3a', .8, i / 6); blinker(g, 0, 109, 0, '#ffffff', 1.1); blinker(g, 0, -60, 0, '#6fffb0', 1.1, .5);
    g.userData.spin = [[W, 'y', .05]]; return finish(g, 82);
  },
  relay() { const g = new THREE.Group(), h = hull('#cfc8b8', { em: 1.5 }); g.add(M(boxUV(new THREE.CylinderGeometry(3, 3, 40, 12), .05), h)); g.add(M(boxUV(new THREE.IcosahedronGeometry(8, 1), .05), h)); const D = new THREE.SphereGeometry(20, 40, 14, 0, 6.3, 0, .85); const dm = hull('#dcdcd8', { key: 'dish2', em: 0 }); dm.side = THREE.DoubleSide; g.add(M(D, dm, [0, 34, 0], [Math.PI, 0, 0])); for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(34, .4, 12), solar(), [s * 26, 0, 0], [.4, 0, 0])); blinker(g, 0, 36, 0, '#ff5a3a', .8); blinker(g, 0, -21, 0, '#fff', .8, .5); return finish(g, 36); },
  hive() {
    const g = new THREE.Group(), pearl = new THREE.MeshPhysicalMaterial({ color: '#d8efe9', roughness: .3, metalness: .25, iridescence: 1, iridescenceIOR: 1.7, clearcoat: .8 }), leaf = new THREE.MeshPhysicalMaterial({ color: '#7fe8d4', emissive: '#0f7a6a', emissiveIntensity: 1, transparent: true, opacity: .8, side: THREE.DoubleSide, roughness: .25, iridescence: 1 });
    g.add(M(new THREE.SphereGeometry(20, 64, 40), pearl, null, null, [1, 1.7, 1])); const W = new THREE.Group(); g.add(W);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r * .35, s = new THREE.Shape(), L = 62 - r * 12; s.moveTo(0, 0); s.quadraticCurveTo(15, L * .4, 0, L); s.quadraticCurveTo(-15, L * .4, 0, 0); const q = new THREE.ShapeGeometry(s, 16), p = q.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), x = p.getX(k); p.setXYZ(k, x, y, y * y * .008 * (1 + r * .6) + x * x * .03); } q.computeVertexNormals(); const o = new THREE.Group(); const f = M(q, leaf, [0, 0, 0], [Math.PI / 2 - .1 - r * .1, 0, 0]); f.position.z = 14; o.add(f); o.rotation.y = a; o.position.y = 8 + r * 9; W.add(o); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -28 + i * 2.2, R = 20 * Math.sqrt(Math.max(0, 1 - (y / 34) ** 2)); g.add(M(new THREE.SphereGeometry(.9, 10, 8), glow('#8fffe6', 3), [Math.cos(a) * R, y, Math.sin(a) * R])); }
    g.add(M(new THREE.ConeGeometry(3, 44, 16), pearl, [0, -52, 0], [Math.PI, 0, 0])); g.userData.spin = [[W, 'y', .03]]; return finish(g, 70);
  },
  obelisk() { const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: '#20242c', roughness: .35, metalness: .6 }), W = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(4, 13, 90, 4), st)); for (let i = 0; i < 9; i++) g.add(M(new THREE.BoxGeometry(17 - i * 1.45, .6, 17 - i * 1.45), glow('#b78bff', 2.4), [0, -38 + i * 9, 0], [0, Math.PI / 4, 0], [.74, 1, .74])); for (let i = 0; i < 7; i++) W.add(M(new THREE.OctahedronGeometry(3 + i % 3), st, [Math.cos(i * .9) * 34, (i % 4) * 9 - 14, Math.sin(i * .9) * 34])); g.add(W); g.userData.spin = [[W, 'y', .12]]; return finish(g, 40); },
  gate() {
    const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: '#1b1f28', roughness: .3, metalness: .75 }), A = new THREE.Group(), B = new THREE.Group();
    for (const [G, R, n, w] of [[A, 150, 24, 17], [B, 118, 18, 11]]) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; G.add(M(new RoundedBoxGeometry(w, R * 5.4 / n, w * 1.3, 2, 1.5), st, [Math.cos(a) * R, Math.sin(a) * R, 0], [0, 0, a])); G.add(M(new THREE.BoxGeometry(1.4, R * 3 / n, w * 1.36), glow('#b78bff', 2.6), [Math.cos(a) * (R - w * .2), Math.sin(a) * (R - w * .2), 0], [0, 0, a])); } g.add(G); }
    const u = { t: { value: 0 }, o: { value: 0 } }; const m = new THREE.Mesh(new THREE.CircleGeometry(112, 96), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
varying vec2 p; void main(){ p=position.xy/112.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
varying vec2 p; uniform float t,o; void main(){
#include <logdepthbuf_fragment>
float r=length(p),a=atan(p.y,p.x); float s=0.; for(int i=1;i<6;i++){ float f=float(i); s+=sin(a*f*2.+r*14.*f*.4-t*(1.+f*.3))/f; } float e=smoothstep(1.,.7,r); vec3 c=mix(vec3(.35,.15,.9),vec3(.7,.85,1.6),smoothstep(.2,1.6,s)); gl_FragColor=vec4(c*(.12+pow(max(s*.4+.4,0.),3.))*e*(.25+o*1.6),1.); }` }));
    g.add(m); g.userData.spin = [[A, 'z', .03], [B, 'z', -.06]]; finish(g, 170); const t0 = g.userData.tick; g.userData.open = u.o; g.userData.tick = (t, dt) => { t0(t, dt); u.t.value = t; }; return g;
  },
  wreck() { const g = new THREE.Group(), a = BUILD.anka(); a.scale.setScalar(1.6); a.rotation.set(.5, .8, .4); (a.userData.flames || []).forEach(f => f.visible = false); a.traverse(o => { if (o.isMesh && o.material.isMeshBasicMaterial) o.visible = false; if (o.isMesh && o.material.map) { o.material = hull('#6a6a6c', { em: .12 }); } }); g.add(a); for (let i = 0; i < 40; i++) g.add(M(boxUV(new THREE.BoxGeometry(.4 + rnd() * 2, .15, .4 + rnd() * 2), .1), hull('#6a6a6c', { em: .12 }), [(rnd() - .5) * 60, (rnd() - .5) * 26, (rnd() - .5) * 60], [rnd() * 6, rnd() * 6, 0])); blinker(g, 0, 8, 0, '#ff3a2a', .9); g.userData.spin = [[a, 'y', .02]]; return finish(g, 26); }
};
export const makeStation = s => ST[s]();
export function rockAssets() {
  const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, v = V(0, 0, 0); const n = (a, b, c) => Math.sin(a * 2.1 + b * 1.3) * Math.sin(b * 2.7 - c) * Math.sin(c * 1.9 + a * .7);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .28 * n(v.x * 1.5, v.y * 1.5, v.z * 1.5) + .12 * n(v.x * 4, v.y * 4 + 1, v.z * 4) + .05 * n(v.x * 9, v.y * 9, v.z * 9); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#8a8580'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const s = rnd() * 7, q = 60 + rnd() * 130 | 0; x.fillStyle = `rgba(${q},${q * .96},${q * .9},.22)`; x.beginPath(); x.arc(rnd() * 512, rnd() * 512, s, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 4, roughness: .95, metalness: .05 }); m.userData.shared = true; return [g, m];
}
