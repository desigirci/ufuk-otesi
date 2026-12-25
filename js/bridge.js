// Anka'nın köprüsü: gemi yerel uzayı, ileri yön -Z, birim metre.
import * as THREE from 'three';
import { RoundedBoxGeometry as RB } from '../vendor/three/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../vendor/three/environments/RoomEnvironment.js';
const PI = Math.PI;
export const SEATS = {
  kaptan: { eye: [0, 1.95, 1.75], yaw: 0, pitch: -.03 }, pilot: { eye: [-1.75, 1.5, -2.5], yaw: 0, pitch: 0 }, taktik: { eye: [1.75, 1.5, -2.5], yaw: 0, pitch: 0 },
  bilim: { eye: [-3.3, 1.7, -.2], yaw: -.12, pitch: -.02 }, muhendis: { eye: [3.3, 1.7, -.2], yaw: .12, pitch: -.02 }
};
export const ROLE_COL = { kaptan: '#ffb454', pilot: '#7fc4ff', taktik: '#ff7a5c', bilim: '#7fe0c3', muhendis: '#d9c46a' };

export class Bridge {
  constructor(renderer) {
    const s = this.scene = new THREE.Scene(); this.shake = 0; this.alert = 0; this.t = 0; this.flick = 0;
    const pm = new THREE.PMREMGenerator(renderer); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .3;
    const std = (c, r, m, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x });
    const tx = this.surface(); this.m = {
      wall: std('#4a5058', .62, .35, { bumpMap: tx, bumpScale: .6, side: THREE.DoubleSide }), dark: std('#1c2025', .5, .55), trim: std('#8d949c', .3, .85), floor: std('#23272d', .42, .3, { bumpMap: tx, bumpScale: .5 }), seat: std('#2b211c', .55, .05), warm: std('#6e4a30', .45, .1), skin: std('#b98563', .6, 0), cloth: std('#23262e', .85, 0)
    };
    this.stripW = new THREE.MeshBasicMaterial({ color: '#ffe2bd' }); this.stripA = new THREE.MeshBasicMaterial({ color: '#ff3a20' });
    this.screens = {}; this.crew = {}; this.build();
    this.sun = new THREE.DirectionalLight('#fff', 2.5); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = c.bottom = -8.5; c.right = c.top = 8.5; c.near = 1; c.far = 50; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03; s.add(this.sun, this.sun.target);
    this.L = [[0, 3.6, 1.2, 26], [-3.6, 3.2, -1.6, 15], [3.6, 3.2, -1.6, 15]].map(([x, y, z, i]) => { const l = new THREE.PointLight('#ffdcb4', i, 11, 1.7); l.position.set(x, y, z); l.userData.i = i; s.add(l); return l; });
    this.con = new THREE.PointLight('#6fb8e8', 1.4, 4, 1.8); this.con.position.set(0, 1.35, -4.1); s.add(this.con);
    this.sparkInit();
  }
  surface() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16000; i++) { const g = 120 + Math.random() * 30 | 0; x.fillStyle = `rgba(${g},${g},${g},.5)`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 1); } x.strokeStyle = '#333'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.strokeRect(i * 128, 0, 128, 256); x.strokeRect(i * 128, 256, 128, 256); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t;
  }
  add(g, m, p = [0, 0, 0], r = [0, 0, 0], par = this.scene) { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = !(m.isMeshBasicMaterial); par.add(o); return o; }
  screen(key, w, h, p, r, par, W = 512) {
    if (!this.screens[key]) { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * h / w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.screens[key] = { c, x: c.getContext('2d'), t, m: new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.15, 1.15, 1.15) }) }; }
    const f = this.add(new RB(w + .07, h + .07, .05, 2, .02), this.m.dark, p, r, par); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.screens[key].m); o.position.z = .028; f.add(o); return f;
  }
  build() {
    const { wall, dark, trim, floor, seat, warm } = this.m, W = 1.36, R = 7, cyl = (rt, rb, h, a, l, y, m, seg = 48) => this.add(new THREE.CylinderGeometry(rt, rb, h, seg, 1, true, a, l), m, [0, y, 0]);
    this.add(new THREE.CircleGeometry(7.05, 64), floor, [0, 0, 0], [-PI / 2, 0, 0]);
    for (const [r, k] of [[2.55, .13], [2.15, .26]]) { this.add(new THREE.CylinderGeometry(r, r + .06, .13, 56), dark, [0, k - .065, 1.4]); this.add(new THREE.TorusGeometry(r + .03, .012, 6, 72), this.stripW, [0, k - .06, 1.4], [PI / 2, 0, 0]); }
    // Pencere bandı
    cyl(R, R - .55, .75, PI - W, 2 * W, .375, wall); this.add(new THREE.TorusGeometry(R, .06, 8, 60, 2 * W), trim, [0, .76, 0], [PI / 2, 0, -PI / 2 - W]);
    cyl(5.75, 6.45, .62, PI - W, 2 * W, 3.75, wall); this.add(new THREE.TorusGeometry(6.44, .05, 8, 60, 2 * W), trim, [0, 3.44, 0], [PI / 2, 0, -PI / 2 - W]);
    const glass = new THREE.MeshBasicMaterial({ color: '#9fc4e0', transparent: true, opacity: .018, side: THREE.DoubleSide, depthWrite: false }); const gl = cyl(6.45, 7, 2.7, PI - W, 2 * W, 2.1, glass); gl.castShadow = gl.receiveShadow = false;
    for (const k of [-1, -.67, -.35, .35, .67, 1]) { const a = k * W, g = new THREE.Group(); g.rotation.y = -a; this.scene.add(g); const b = this.add(new RB(Math.abs(k) === 1 ? .34 : .11, 2.85, .2, 2, .04), Math.abs(k) === 1 ? wall : dark, [0, 2.1, -6.72], [-.2 * -1, 0, 0], g); b.rotation.x = .2; }
    // Arka duvar, ekranlar, ışık şeritleri
    cyl(6.2, 7, 4.06, PI + W, 2 * PI - 2 * W, 2.03, wall, 40);
    for (let i = 0; i < 9; i++) { const a = PI + W + .22 + i * (2 * PI - 2 * W - .44) / 8, g = new THREE.Group(); g.rotation.y = a; this.scene.add(g); this.add(new RB(.09, 3.6, .22, 2, .03), dark, [0, 1.95, 6.42], [-.19, 0, 0], g); this.add(new THREE.BoxGeometry(.025, 2.9, .02), this.stripW, [0, 2.1, 6.28], [-.19, 0, 0], g); if (i < 8 && i !== 3 && i !== 4) { const a2 = (2 * PI - 2 * W - .44) / 16; const g2 = new THREE.Group(); g2.rotation.y = a + a2; this.scene.add(g2); this.screen(['sys', 'log', 'radar', 'sys', 'wave', 'log'][i % 6], 1.5, .9, [0, 2.2, 6.2], [PI + .19, 0, PI], g2); this.add(new RB(1.7, .5, .3, 2, .05), dark, [0, 1.15, 6.4], [-.19, 0, 0], g2); } }
    this.add(new RB(1.7, 2.7, .25, 2, .08), trim, [0, 1.35, 6.45], [-.19, 0, 0]); this.add(new RB(1.4, 2.45, .3, 2, .05), dark, [0, 1.3, 6.4], [-.19, 0, 0]); this.add(new THREE.BoxGeometry(.02, 2.4, .02), this.stripW, [0, 1.3, 6.22], [-.19, 0, 0]);
    // Tavan
    this.add(new THREE.CircleGeometry(6.3, 56), wall, [0, 4.06, 0], [PI / 2, 0, 0]); this.add(new THREE.TorusGeometry(2.6, .16, 10, 72), dark, [0, 4, 1.2], [PI / 2, 0, 0]); this.add(new THREE.TorusGeometry(2.6, .05, 8, 72), this.stripW, [0, 3.84, 1.2], [PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; this.add(new RB(.14, .16, 3.2, 2, .04), dark, [Math.sin(a) * 4.4, 3.98, 1.2 * .4 + Math.cos(a) * 4.4], [0, a, 0]); }
    // Konsollar
    const con = (x, z, ry, k, col) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.scene.add(g); this.add(new RB(1.9, .72, .5, 3, .08), dark, [0, .4, -.12], [0, 0, 0], g); this.add(new RB(2.15, .07, .78, 3, .03), warm, [0, .8, .06], [.12, 0, 0], g); this.screen(k[0], .92, .48, [-.5, .87, 0], [-PI / 2 + .5, 0, 0], g); this.screen(k[1], .92, .48, [.5, .87, 0], [-PI / 2 + .5, 0, 0], g);
      this.add(new THREE.BoxGeometry(1.8, .015, .015), new THREE.MeshBasicMaterial({ color: col }), [0, .72, .42], [0, 0, 0], g); for (let i = 0; i < 12; i++) this.add(new THREE.BoxGeometry(.05, .012, .035), new THREE.MeshBasicMaterial({ color: ['#ffb454', '#7fc4ff', '#7fe0c3', '#e8e2d4'][i * 7 % 4] }), [-.8 + i * .145, .83, .33], [.12, 0, 0], g);
    };
    con(-1.75, -3.55, 0, ['nav', 'radar'], ROLE_COL.pilot); con(1.75, -3.55, 0, ['tgt', 'weap'], ROLE_COL.taktik); con(-4.75, -.6, 1.15, ['wave', 'tgt'], ROLE_COL.bilim); con(4.75, -.6, -1.15, ['sys', 'power'], ROLE_COL.muhendis);
    // Koltuklar ve mürettebat
    const chair = (x, y, z, ry, big, id) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(big ? 1.12 : .95); this.scene.add(g);
      this.add(new THREE.CylinderGeometry(.07, .1, .42, 16), trim, [0, .22, 0], [0, 0, 0], g); this.add(new THREE.CylinderGeometry(.3, .34, .05, 28), dark, [0, .03, 0], [0, 0, 0], g); this.add(new RB(.62, .16, .6, 4, .07), seat, [0, .5, 0], [0, 0, 0], g); const back = this.add(new RB(.6, .82, .14, 4, .07), seat, [0, .95, .3], [.14, 0, 0], g); this.add(new RB(.36, .2, .11, 4, .05), seat, [0, 1.47, .38], [.14, 0, 0], g); this.add(new RB(.64, .7, .05, 3, .02), dark, [0, .95, .385], [.14, 0, 0], g);
      for (const s of [-1, 1]) { this.add(new RB(.1, .06, .5, 3, .025), big ? warm : dark, [s * .37, .75, .02], [0, 0, 0], g); this.add(new RB(.05, .28, .1, 2, .02), dark, [s * .37, .6, .12], [0, 0, 0], g); }
      if (big) { this.screen('mini', .22, .15, [.4, .82, -.2], [-PI / 2 + .6, 0, 0], g, 256); this.screen('mini2', .22, .15, [-.4, .82, -.2], [-PI / 2 + .6, 0, 0], g, 256); }
      const p = new THREE.Group(); g.add(p); this.crew[id] = { p, back, g }; const { cloth, skin } = this.m, i = Object.keys(this.crew).length, hair = new THREE.MeshStandardMaterial({ color: ['#17120f', '#3a2417', '#0e0e10', '#5b5148', '#6b3a1e'][i % 5], roughness: .8 }), col = new THREE.MeshStandardMaterial({ color: ROLE_COL[id], roughness: .7 });
      const t = this.add(new THREE.CapsuleGeometry(.17, .34, 8, 20), cloth, [0, .92, .08], [.05, 0, 0], p); t.scale.set(1.16, 1, .78); const yoke = this.add(new THREE.CapsuleGeometry(.085, .28, 6, 16), col, [0, 1.17, .08], [0, 0, PI / 2], p); yoke.scale.z = 1; this.add(new THREE.CylinderGeometry(.055, .065, .14, 14), skin, [0, 1.29, .07], [0, 0, 0], p);
      const head = new THREE.Group(); head.position.set(0, 1.44, .05); p.add(head); const hd = this.add(new THREE.SphereGeometry(.115, 24, 18), skin, [0, 0, 0], [0, 0, 0], head); hd.scale.set(.86, 1.14, 1); const hr = this.add(new THREE.SphereGeometry(.125, 24, 18, 0, 6.3, 0, 1.75), hair, [0, .015, .018], [.45, 0, 0], head); hr.scale.set(.92, 1.1, 1.03); if (i % 2) this.add(new THREE.SphereGeometry(.06, 14, 10), hair, [0, .02, .15], [0, 0, 0], head); this.crew[id].head = head;
      for (const s of [-1, 1]) { this.add(new THREE.CapsuleGeometry(.055, .24, 6, 12), cloth, [s * .27, 1.02, .02], [.35, 0, s * .12], p); this.add(new THREE.CapsuleGeometry(.045, .24, 6, 12), cloth, [s * .29, .85, -.17], [1.35, 0, 0], p); this.add(new THREE.SphereGeometry(.05, 12, 8), skin, [s * .29, .83, -.35], [0, 0, 0], p); this.add(new THREE.CapsuleGeometry(.075, .36, 6, 12), cloth, [s * .12, .64, -.2], [PI / 2, 0, 0], p); this.add(new THREE.CapsuleGeometry(.06, .34, 6, 12), cloth, [s * .12, .36, -.43], [0, 0, 0], p); }
    };
    chair(0, .26, 1.95, 0, true, 'kaptan'); chair(-1.75, 0, -2.3, 0, false, 'pilot'); chair(1.75, 0, -2.3, 0, false, 'taktik'); chair(-3.85, 0, -.2, 1.15, false, 'bilim'); chair(3.85, 0, -.2, -1.15, false, 'muhendis');
    this.add(new THREE.TorusGeometry(2.1, .03, 8, 40, 1.5), trim, [0, 1.02, 1.4], [PI / 2, 0, PI / 2 - .75 + PI]);
  }
  setSeat(id) { for (const k in this.crew) { const c = this.crew[k]; c.p.visible = k !== id; c.g.visible = k !== id; } this.seat = SEATS[id]; }
  sparkInit() { const n = 120, g = new THREE.BufferGeometry(); this.sp = { p: new Float32Array(n * 3).fill(-99), v: new Float32Array(n * 3), l: new Float32Array(n), g, n }; g.setAttribute('position', new THREE.BufferAttribute(this.sp.p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(6, 3.4, 1.2), size: .028, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); m.frustumCulled = false; this.scene.add(m); }
  sparks() { const s = this.sp, a = Math.random() * 6.3, o = [Math.sin(a) * 4.6, 3.6, Math.cos(a) * 4.2]; for (let i = 0; i < 45; i++) { const k = Math.random() * s.n | 0; s.p.set(o, k * 3); s.v.set([(Math.random() - .5) * 3, -Math.random() * 1.5, (Math.random() - .5) * 3], k * 3); s.l[k] = .5 + Math.random(); } this.flick = .5; }
  hit(k) { this.shake = Math.min(1.4, this.shake + k); if (k > .35) this.sparks(); }
  update(dt, { alert, sunDir, sunCol, sunI, yaw }) {
    this.t += dt; const t = this.t; this.shake = Math.max(0, this.shake - dt * 1.7); this.flick = Math.max(0, this.flick - dt);
    this.alert += ((alert ? 1 : 0) - this.alert) * Math.min(1, dt * 3); const f = this.flick > 0 && Math.random() < .5 ? .25 : 1, pulse = .55 + .45 * Math.sin(t * 4.2);
    this.stripW.color.setRGB(1.5, 1.25, .95).lerp(new THREE.Color(2.4 * pulse, .16, .07), this.alert).multiplyScalar(f); for (const l of this.L) { l.color.set('#ffdcb4').lerp(new THREE.Color('#ff3418'), this.alert * .85); l.intensity = l.userData.i * (this.alert > .5 ? .55 + .45 * pulse : 1) * f; }
    this.sun.position.copy(sunDir).multiplyScalar(24); this.sun.color.copy(sunCol); this.sun.intensity = sunI;
    for (const k in this.crew) { const c = this.crew[k]; c.head.rotation.y = Math.sin(t * .31 + k.length * 2) * .28 * (Math.sin(t * .13 + k.length) > .2 ? 1 : .15); c.head.rotation.x = Math.sin(t * .4 + k.length) * .05; c.p.position.y = Math.sin(t * 1.4 + k.length) * .003; c.p.rotation.z = this.shake * Math.sin(t * 31 + k.length) * .05; }
    const s = this.sp; for (let i = 0; i < s.n; i++) if (s.l[i] > 0) { s.l[i] -= dt; s.v[i * 3 + 1] -= 6 * dt; for (let k = 0; k < 3; k++) s.p[i * 3 + k] += s.v[i * 3 + k] * dt; if (s.l[i] <= 0) s.p[i * 3 + 1] = -99; } s.g.attributes.position.needsUpdate = true;
  }
}
