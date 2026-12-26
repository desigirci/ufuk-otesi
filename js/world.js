import * as THREE from 'three';
import * as S from './shaders.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const loader = new THREE.TextureLoader();
const T = 'assets/textures/';
const cache = {};
export function tex(name, srgb = true) {
  if (!cache[name]) { const t = cache[name] = loader.load(T + name); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; }
  return cache[name];
}
const lin = c => new THREE.Color(c);

// ---- GPU'da doku pişirme ----
const quadScene = new THREE.Scene(), quadCam = new THREE.Camera();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
function bake(renderer, frag, uniforms, w, h) {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false, wrapS: THREE.RepeatWrapping });
  rt.texture.anisotropy = 8;
  quad.material = new THREE.ShaderMaterial({ vertexShader: S.quadVert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(quadScene, quadCam); renderer.setRenderTarget(old);
  quad.material.dispose(); return rt;
}

// ---- Sistem verileri ----
export const SYSTEMS = {
  sol: {
    name: 'Güneş Sistemi', star: { r: 1500, col: '#ffd9a0', light: '#fff1dd', int: 3.4 }, milky: 1.0, neb: { a: '#0a1630', b: '#1a1030', c: '#33415c', seed: 3, d: .35, i: .25 },
    spawn: V(14700, 330, 2650), look: V(16000, 0, 0),
    bodies: [
      { id: 'dunya', name: 'Dünya', r: 640, pos: V(16000, 0, 0), real: 'earth', atmo: '#5aa0ff', atmoI: 1.25, info: 'Dünya Keşif Birliği\'nin merkezi. 11 milyar insan ve bitmeyen bir merak.' },
      { id: 'ay', name: 'Ay', r: 172, pos: V(18900, 260, -2100), real: '2k_moon.jpg', bump: 3, info: 'İlk kalıcı yerleşim. Akı Halkası prototipleri burada denendi.' },
      { id: 'venus', name: 'Venüs', r: 600, pos: V(-7600, 0, -8200), real: '2k_venus_atmosphere.jpg', atmo: '#ffd79a', atmoI: .9, info: 'Yüzey basıncı 92 bar. Bulut şehirleri hâlâ planlama aşamasında.' },
      { id: 'mars', name: 'Mars', r: 420, pos: V(-9500, 300, 21000), real: '2k_mars.jpg', bump: 5, atmo: '#ff9c6a', atmoI: .45, info: 'Ares kolonileri ve derin uzay röle ağının ilk durağı.' },
      { id: 'jupiter', name: 'Jüpiter', r: 2400, pos: V(-38000, -500, -15000), real: '2k_jupiter.jpg', atmo: '#e8c39a', atmoI: .45, spin: .012, info: 'Helyum-3 yük hatlarının kalbi ve korsanların gözde avlağı.' },
      { id: 'saturn', name: 'Satürn', r: 1900, pos: V(19000, 800, -50000), real: '2k_saturn.jpg', atmo: '#f0d9a8', atmoI: .4, ring: { in: 1.24, out: 2.27, tex: '2k_saturn_ring_alpha.png' }, tilt: .42, spin: .012, info: 'Turna\'nın son bilinen konumu bu halkaların yakınında kaydedildi.' },
      { id: 'neptun', name: 'Neptün', r: 1100, pos: V(-30000, -900, 62000), real: '2k_neptune.jpg', atmo: '#4d7dff', atmoI: 1, info: 'Güneş Sistemi\'nin son kapısı. Rüzgârlar saatte 2000 km.' }],
    stations: [{ id: 'hezarfen', name: 'Hezarfen İstasyonu', pos: V(15180, 190, 1620), faction: 'dkb', style: 'ring', info: 'DKB yörünge rıhtımı. Anka\'nın ana limanı.' },
      { id: 'ares', name: 'Ares Rölesi', pos: V(-9900, 520, 20050), faction: 'dkb', style: 'relay', info: 'Derin uzay iletişim rölesi.' }],
    belts: [{ pos: V(-34500, -300, -11800), r: 900, n: 260 }]
  },
  veyra: {
    name: 'Veyra', star: { r: 1900, col: '#ff9a55', light: '#ffd2a6', int: 3.2 }, milky: .55, neb: { a: '#0f4a52', b: '#5a2350', c: '#d98a5a', seed: 11, d: .62, i: .55 },
    spawn: V(17000, 900, 9000), look: V(14000, 0, 0),
    bodies: [
      { id: 'lumar', name: 'Lumar', r: 720, pos: V(14000, 0, 0), type: 0, seed: 4.2, c: ['#0b5a63', '#6b3a5e', '#b07a4a', '#efe6e0'], clouds: true, atmo: '#6fe0d0', atmoI: 1.1, info: 'Lumari halkının ana dünyası. Mor ormanlar gece kendi ışığını üretir.' },
      { id: 'issa', name: 'Issa', r: 380, pos: V(-6000, 700, 24000), type: 2, seed: 8.8, c: ['#cfe3ee', '#8fb4c9', '#2c5a78', '#fff'], atmo: '#a8d8ff', atmoI: .5, info: 'Buz altında 40 bin yıllık yapay oluşumlar.' },
      { id: 'kor', name: 'Kor', r: 340, pos: V(-8500, -300, -7000), type: 3, seed: 2.1, c: ['#1b1513', '#3a2a24', '#ff3c08', '#ffc05a'], atmo: '#ff5a2a', atmoI: .5, info: 'Çekirdeği hâlâ yüzeyinde. İniş yasak, manzara serbest.' },
      { id: 'oru', name: 'Oru', r: 2100, pos: V(-31000, 1200, 9000), type: 4, seed: 6.4, c: ['#2d4f73', '#c9b48e', '#7f9db5', '#f3e7d2'], atmo: '#9cc4e8', atmoI: .5, ring: { in: 1.35, out: 2.4, tint: '#c8b8a4' }, tilt: -.35, info: 'Halkaları bir ayın kalıntısı.' }],
    stations: [{ id: 'kovan', name: 'Selen Kovanı', pos: V(14900, 420, 1450), faction: 'lumari', style: 'hive', info: 'Lumari ticaret ve şifa istasyonu.' },
      { id: 'harabe', name: 'Issa Harabesi', pos: V(-5650, 820, 23350), faction: 'antik', style: 'obelisk', info: 'İlkler\'den kalma bir anıt. Enerji okunuyor.' }],
    belts: [{ pos: V(-7600, -200, -5700), r: 800, n: 200 }]
  },
  goz: {
    name: 'Karanlık Göz', hole: { rs: 520, rb: 11000 }, star: { r: 1500, col: '#ff9040', light: '#ffc79a', int: 2.6 }, milky: .75, neb: { a: '#2a0f18', b: '#141c3a', c: '#8a3a22', seed: 21, d: .5, i: .4 },
    spawn: V(3000, 2600, 25000), look: V(0, 0, 0),
    bodies: [
      { id: 'esik', name: 'Eşik', r: 460, pos: V(9000, 300, 21000), type: 1, seed: 5.5, c: ['#4a3b34', '#7b6656', '#a89684', '#fff'], info: 'Kezzar\'ın eski ana dünyası. Kara delik onu yörüngesinden kopardı.' },
      { id: 'kul', name: 'Kül', r: 300, pos: V(-15000, -700, 11000), type: 3, seed: 9.7, c: ['#141010', '#2a2220', '#e02c06', '#ffa040'], atmo: '#ff4a1a', atmoI: .4, info: 'Gelgit kuvvetleriyle eriyen bir ay.' }],
    stations: [{ id: 'turna', name: 'Turna (sürükleniyor)', pos: V(6900, 700, 22800), faction: 'dkb', style: 'wreck', info: 'Kayıp keşif gemisi. Zayıf yaşam belirtileri var.' },
      { id: 'kapi', name: 'Fısıltı Kapısı', pos: V(-3200, 1500, 17500), faction: 'antik', style: 'gate', info: 'Sinyalin kaynağı. 800 metre çapında, yaşı bilinmiyor.' }],
    belts: [{ pos: V(7300, 500, 22300), r: 700, n: 220 }]
  }
};

export class World {
  constructor(renderer, scene, low) { this.q = low ? 2 : 1;
    this.r = renderer; this.scene = scene; this.time = 0; this.root = null; this.bodies = []; this.stations = []; this.rocks = [];
    this.sun = new THREE.PointLight('#fff', 3, 0, 0); scene.add(this.sun);
    this.amb = new THREE.AmbientLight('#8fa8d0', .1); scene.add(this.amb);
    this.skyU = { uMilky: { value: tex('milky_way_4k.jpg') }, uNebula: { value: null }, uMilkyI: { value: 1 }, uNebI: { value: 1 } };
    const sky = this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: S.skyVert, fragmentShader: S.skyFrag, uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false }));
    sky.frustumCulled = false; sky.renderOrder = -100; scene.add(sky);
    this.makeStars(); this.makeDust(); this.makeTunnel();
  }
  makeStars() {
    const n = 5500, p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = V(0, 0, 0), col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      v.randomDirection().multiplyScalar(9e4).toArray(p, i * 3);
      const m = Math.pow(Math.random(), 7) * 2.6 + .14, k = Math.random();
      col.set(k < .15 ? '#ffc9a0' : k < .35 ? '#fff0d8' : k < .8 ? '#ffffff' : '#b8d0ff').multiplyScalar(m).toArray(c, i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.stars.frustumCulled = false; this.stars.renderOrder = -90; this.scene.add(this.stars);
  }
  makeDust() {
    const n = 650, base = new Float32Array(n * 6), side = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; for (let k = 0; k < 2; k++) { base.set(a, i * 6 + k * 3); side[i * 2 + k] = k; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('side', new THREE.BufferAttribute(side, 1));
    this.dustU = { uP: { value: V(0, 0, 0) }, uV: { value: V(0, 0, 0) }, uBox: { value: 320 }, uA: { value: .5 } };
    this.dust = new THREE.LineSegments(g, new THREE.ShaderMaterial({
      uniforms: this.dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute float side; uniform vec3 uP,uV; uniform float uBox; varying float vA;
void main(){ vec3 q=fract(position-uP)-.5; float d=length(q); vA=smoothstep(.5,.25,d)*smoothstep(.015,.06,d); vec4 mv=viewMatrix*vec4(cameraPosition+q*uBox+uV*side,1.); gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
      fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
varying float vA; uniform float uA; void main(){
#include <logdepthbuf_fragment>
gl_FragColor=vec4(vec3(.7,.82,1.)*vA*uA,1.); }`
    }));
    this.dust.frustumCulled = false; this.scene.add(this.dust);
  }
  makeTunnel() {
    this.tunU = { uTime: { value: 0 }, uA: { value: 1 }, uCol: { value: lin('#3f8cff') } };
    const g = new THREE.CylinderGeometry(6, 60, 900, 48, 40, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, -400);
    this.tunnel = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.tunU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p; }`, fragmentShader: S.tunnelFrag, side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false }));
    this.tunnel.frustumCulled = false; this.tunnel.renderOrder = 900; this.tunnel.visible = false; this.scene.add(this.tunnel);
  }
  clear() {
    if (!this.root) return;
    this.scene.remove(this.root); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !o.material.userData.shared) o.material.dispose(); });
    (this.rts || []).forEach(r => r.dispose()); this.rts = []; this.bodies = []; this.stations = []; this.rocks = [];
  }
  load(id, makeStation, rockGeo, rockMat) {
    this.clear(); this.id = id; const d = this.def = SYSTEMS[id]; const root = this.root = new THREE.Group(); this.scene.add(root); this.rts = [];
    const nb = bake(this.r, S.nebulaFrag, { cA: { value: lin(d.neb.a) }, cB: { value: lin(d.neb.b) }, cC: { value: lin(d.neb.c) }, seed: { value: d.neb.seed }, dens: { value: d.neb.d } }, 2048 / this.q, 1024 / this.q);
    this.rts.push(nb); this.skyU.uNebula.value = nb.texture; this.skyU.uNebI.value = d.neb.i; this.skyU.uMilkyI.value = d.milky;
    this.sun.color.set(d.star.light); this.sun.intensity = d.star.int; this.sun.position.set(0, 0, 0);
    this.uT = { value: 0 }; const O = V(0, 0, 0);
    if (d.hole) {
      const e = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.12, 0, .3)));
      const m = new THREE.Mesh(new THREE.SphereGeometry(d.hole.rb, 64, 40), new THREE.ShaderMaterial({ vertexShader: S.relVert, fragmentShader: this.q > 1 ? S.holeFrag.replace('i<150', 'i<80').replace('.12*(r-.6),.04,.9', '.2*(r-.6),.06,1.3') : S.holeFrag, uniforms: { ...this.skyU, uCenter: { value: O }, uRs: { value: d.hole.rs }, uRb: { value: d.hole.rb }, uTime: this.uT, uTilt: { value: e } }, transparent: true, depthWrite: false }));
      m.renderOrder = -50; root.add(m);
      this.bodies.push({ id: 'delik', name: 'Karanlık Göz', kind: 'star', r: 2200, pos: O, info: 'Dönen bir kara delik. Olay ufkunun ötesinden haber gelmez.' });
    } else {
      const m = new THREE.Mesh(new THREE.SphereGeometry(d.star.r, 64, 48), new THREE.ShaderMaterial({ vertexShader: S.relVert, fragmentShader: S.starFrag, uniforms: { uCenter: { value: O }, uCol: { value: lin(d.star.col) }, uTime: this.uT } }));
      root.add(m);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: lin(d.star.col).multiplyScalar(1.1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(d.star.r * 11); root.add(gl);
      const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: spikeTex(), color: lin(d.star.light).multiplyScalar(.5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); st.scale.setScalar(d.star.r * 9); root.add(st);
      this.bodies.push({ id: 'yildiz', name: id === 'sol' ? 'Güneş' : d.name, kind: 'star', r: d.star.r, pos: O, info: 'Yıldız. Kalkanlar açıkken bile fazla yaklaşma.' });
    }
    for (const b of d.bodies) this.addPlanet(b, root);
    for (const s of d.stations) {
      const g = makeStation(s.style); g.position.copy(s.pos); root.add(g);
      this.stations.push({ ...s, kind: 'station', mesh: g, r: g.userData.radius });
    }
    for (const b of d.belts || []) {
      const im = new THREE.InstancedMesh(rockGeo, rockMat, b.n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(0, 0, 0), s = V(0, 0, 0);
      for (let i = 0; i < b.n; i++) {
        p.randomDirection().multiplyScalar(b.r * (.2 + .8 * Math.cbrt(Math.random()))); p.y *= .3; p.add(b.pos);
        const k = 3 + Math.pow(Math.random(), 4) * 38; s.set(k * (.7 + Math.random() * .6), k * (.7 + Math.random() * .5), k); q.random();
        if (this.stations.some(t => t.pos.distanceTo(p) < t.r + k + 90)) p.y += 400;
        im.setMatrixAt(i, m.compose(p, q, s)); this.rocks.push({ pos: p.clone(), r: k * .95 });
      }
      im.computeBoundingSphere(); root.add(im);
    }
  }
  addPlanet(b, root) {
    const grp = new THREE.Group(); grp.position.copy(b.pos); if (b.tilt) grp.rotation.z = b.tilt; root.add(grp);
    let mat; const geo = new THREE.SphereGeometry(b.r, 128 / this.q, 80 / this.q); let clouds;
    if (b.real === 'earth') {
      mat = new THREE.MeshStandardMaterial({ map: tex('2k_earth_daymap.jpg'), normalMap: tex('earth_normal_2048.jpg', false), normalScale: new THREE.Vector2(1.6, 1.6), roughness: 1, metalness: 0, emissiveMap: tex('2k_earth_nightmap.jpg'), emissive: lin('#ffcf90').multiplyScalar(1.7) });
      const spec = tex('earth_specular_2048.jpg', false);
      mat.onBeforeCompile = sh => {
        sh.uniforms.uSpec = { value: spec };
        sh.fragmentShader = 'uniform sampler2D uSpec;\n' + sh.fragmentShader
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.36,texture2D(uSpec,vMapUv).r);')
          .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          totalEmissiveRadiance*=smoothstep(.12,-.18,dot(nonPerturbedNormal,normalize(pointLights[0].position+vViewPosition)));`);
      };
      clouds = new THREE.Mesh(new THREE.SphereGeometry(b.r * 1.009, 128, 80), new THREE.MeshStandardMaterial({ alphaMap: tex('2k_earth_clouds.jpg', false), color: '#fff', transparent: true, roughness: 1, depthWrite: false }));
    } else if (b.real) {
      mat = new THREE.MeshStandardMaterial({ map: tex(b.real), roughness: 1, metalness: 0 }); if (b.bump) { mat.bumpMap = tex(b.real, true); mat.bumpScale = b.bump; }
    } else {
      const u = () => ({ uType: { value: b.type }, uMode: { value: 0 }, seed: { value: b.seed }, c1: { value: lin(b.c[0]) }, c2: { value: lin(b.c[1]) }, c3: { value: lin(b.c[2]) }, c4: { value: lin(b.c[3]) } });
      const go = (mode, type) => { const k = u(); k.uMode.value = mode; if (type !== undefined) k.uType.value = type; const rt = bake(this.r, S.planetBakeFrag, k, 2048 / this.q, 1024 / this.q); this.rts.push(rt); return rt.texture; };
      mat = new THREE.MeshStandardMaterial({ map: go(0), roughness: 1, metalness: 0 });
      if (b.type !== 4) { mat.bumpMap = go(1); mat.bumpScale = b.type === 0 ? 14 : 18; }
      if (b.type === 0) mat.roughnessMap = go(2);
      if (b.type === 3) { mat.emissiveMap = go(2); mat.emissive = lin('#fff'); }
      if (b.type === 2) mat.roughness = .55;
      if (b.clouds) clouds = new THREE.Mesh(new THREE.SphereGeometry(b.r * 1.009, 128, 80), new THREE.MeshStandardMaterial({ alphaMap: go(0, 5), color: '#fff', transparent: true, roughness: 1, depthWrite: false }));
    }
    const mesh = new THREE.Mesh(geo, mat); grp.add(mesh); if (clouds) { clouds.renderOrder = 1; grp.add(clouds); }
    if (b.atmo) {
      const Ra = b.r * 1.07;
      const a = new THREE.Mesh(new THREE.SphereGeometry(Ra, 96, 64), new THREE.ShaderMaterial({ vertexShader: S.relVert, fragmentShader: S.atmoFrag, uniforms: { uCenter: { value: b.pos }, uSun: { value: V(0, 0, 0) }, uCol: { value: lin(b.atmo) }, uR: { value: b.r }, uRa: { value: Ra }, uI: { value: b.atmoI } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      a.renderOrder = 2; grp.add(a);
    }
    if (b.ring) {
      const i = b.r * b.ring.in, o = b.r * b.ring.out, g = new THREE.RingGeometry(i, o, 180, 1); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: S.relVert, fragmentShader: S.ringFrag, uniforms: { uTex: { value: b.ring.tex ? tex(b.ring.tex) : null }, uProc: { value: !b.ring.tex }, uCenter: { value: b.pos }, uSun: { value: V(0, 0, 0) }, uTint: { value: lin(b.ring.tint || '#fff') }, uR: { value: b.r }, uIn: { value: i }, uOut: { value: o } }, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      m.renderOrder = 3; grp.add(m);
    }
    this.bodies.push({ ...b, kind: 'planet', mesh, clouds });
  }
  update(dt, camPos, vel, fast) {
    this.time += dt; this.uT && (this.uT.value = this.time); this.stars.position.copy(camPos);
    for (const b of this.bodies) { if (b.mesh) b.mesh.rotation.y += dt * (b.spin || .004); if (b.clouds) b.clouds.rotation.y += dt * .0062; }
    for (const s of this.stations) s.mesh.userData.tick && s.mesh.userData.tick(this.time, dt);
    const u = this.dustU, B = u.uBox.value; u.uP.value.set((camPos.x / B) % 1, (camPos.y / B) % 1, (camPos.z / B) % 1);
    u.uV.value.copy(vel).multiplyScalar(-.03).clampLength(.25, 130); u.uA.value = fast ? .9 : .42;
    this.tunU.uTime.value += dt;
  }
  find(id) { return this.bodies.find(b => b.id === id) || this.stations.find(s => s.id === id); }
}

let _g, _s;
export function glowTex() {
  if (_g) return _g; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 1], [.08, .75], [.18, .32], [.4, .09], [.7, .02], [1, 0]].forEach(([s, a]) => g.addColorStop(s, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return _g = new THREE.CanvasTexture(c);
}
function spikeTex() {
  if (_s) return _s; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * Math.PI / 3 + .2); const g = x.createLinearGradient(-250, 0, 250, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-250, 0); x.lineTo(0, -3); x.lineTo(250, 0); x.lineTo(0, 3); x.fill(); x.restore(); }
  return _s = new THREE.CanvasTexture(c);
}
