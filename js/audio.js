// Tüm sesler WebAudio ile anlık üretilir; dosya yok.
export class Audio {
  constructor() { this.vol = +(localStorage.uo_vol ?? .7); this.voice = localStorage.uo_voice === '1'; }
  start() {
    if (this.c) { this.c.resume(); return; } const c = this.c = new (window.AudioContext || window.webkitAudioContext)(); this.out = c.createGain(); this.out.gain.value = this.vol; const comp = c.createDynamicsCompressor(); this.out.connect(comp).connect(c.destination);
    const b = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.hum = c.createGain(); this.hum.gain.value = .05; this.hum.connect(this.out); this.osc = [43, 64.6, 86.4].map((f, i) => { const o = c.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; const g = c.createGain(); g.gain.value = [.9, .5, .25][i]; o.connect(g).connect(this.hum); o.start(); return [o, f]; });
    const n = c.createBufferSource(); n.buffer = b; n.loop = true; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 140; this.air = c.createGain(); this.air.gain.value = .05; n.connect(this.lp).connect(this.air).connect(this.out); n.start();
    this.beamG = c.createGain(); this.beamG.gain.value = 0; const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 210; const l = c.createOscillator(); l.frequency.value = 27; const lg = c.createGain(); lg.gain.value = 45; l.connect(lg).connect(o.frequency); l.start(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; o.connect(f).connect(this.beamG).connect(this.out); o.start();
    this.pad();
  }
  setVol(v) { this.vol = v; localStorage.uo_vol = v; if (this.out) this.out.gain.value = v; }
  // Yavaş, üretken ortam müziği
  pad() {
    const c = this.c, chords = [[110, 164.8, 220, 246.9], [98, 146.8, 196, 293.7], [87.3, 130.8, 220, 261.6], [82.4, 123.5, 185, 246.9]]; let i = 0;
    const play = () => { if (c.state === 'running') { const t = c.currentTime, ch = chords[i++ % 4]; for (const f of ch) { const o = c.createOscillator(), g = c.createGain(), p = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f * (1 + (Math.random() - .5) * .006); p.type = 'lowpass'; p.frequency.setValueAtTime(180, t); p.frequency.linearRampToValueAtTime(this.tense ? 900 : 520, t + 5); p.frequency.linearRampToValueAtTime(160, t + 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.016, t + 4); g.gain.linearRampToValueAtTime(0, t + 13); o.connect(p).connect(g).connect(this.out); o.start(t); o.stop(t + 13.2); } } setTimeout(play, 9500); }; play();
  }
  tone(f0, f1, d, v = .15, type = 'sine', delay = 0) { if (!this.c) return; const c = this.c, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .05); }
  noise(d, v, f0, f1, type = 'lowpass') { if (!this.c) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.nb; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + d + .05); }
  engine(sp, cruise) { if (!this.c) return; const t = this.c.currentTime, k = cruise ? 1.7 : 1 + sp * .35; for (const [o, f] of this.osc) o.frequency.setTargetAtTime(f * k, t, .5); this.hum.gain.setTargetAtTime(.045 + sp * .05 + (cruise ? .05 : 0), t, .4); this.lp.frequency.setTargetAtTime(cruise ? 700 : 130 + sp * 200, t, .5); }
  beam(on) { if (this.c) this.beamG.gain.setTargetAtTime(on ? .11 : 0, this.c.currentTime, .03); }
  play(n) {
    ({ click: () => this.tone(880, 660, .05, .06), confirm: () => { this.tone(520, 520, .09, .09); this.tone(780, 780, .14, .09, 'sine', .09); }, deny: () => this.tone(190, 150, .22, .12, 'square'), comm: () => { this.tone(1175, 1175, .07, .07); this.tone(1568, 1568, .12, .06, 'sine', .1); },
      torp: () => { this.noise(.7, .35, 1800, 120); this.tone(240, 50, .6, .3); }, boom: () => { this.noise(2.2, .7, 900, 40); this.tone(90, 24, 1.6, .6); }, hit: () => { this.noise(.5, .5, 700, 60); this.tone(120, 35, .4, .4); }, shield: () => { this.noise(.4, .16, 2600, 500, 'bandpass'); this.tone(340, 140, .4, .13, 'triangle'); }, bolt: () => this.tone(720, 130, .16, .045, 'sawtooth'),
      alert: () => { for (let i = 0; i < 3; i++) { this.tone(430, 640, .32, .13, 'triangle', i * .5); } }, cruise: () => { this.tone(50, 420, 1.7, .22, 'sawtooth'); this.noise(1.8, .3, 200, 5000, 'bandpass'); }, drop: () => { this.tone(420, 45, 1, .22, 'sawtooth'); this.noise(1, .3, 3500, 100); }, jump: () => { this.tone(30, 900, 3.2, .3, 'sawtooth'); this.noise(3.4, .5, 100, 7000); }, scan: () => { for (let i = 0; i < 6; i++) this.tone(900 + i * 130, 940 + i * 130, .1, .045, 'sine', i * .13); }, lock: () => { this.tone(1300, 1300, .05, .06); this.tone(1300, 1300, .05, .06, 'sine', .08); } })[n]?.();
  }
  say(t) { if (!this.voice || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; u.rate = 1.05; u.volume = this.vol; speechSynthesis.cancel(); speechSynthesis.speak(u); }
}
