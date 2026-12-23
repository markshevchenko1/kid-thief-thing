// ===== MUSIC =====
// Every note is made live with Web Audio (no sound files). One tune in D minor with four moods:
//  menu: slow tiptoe · sneak: nobody knows you're here · sus: a cop got suspicious, drums join in · chase: fast and wild
const MUSIC_VOL = { low: .4, medium: .75, high: 1.2 };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const TUNE = {
  bpm: { menu: 92, sneak: 104, sus: 118, chase: 152 },
  bass: [[50, 53, 57, 56], [50, 53, 57, 60], [46, 50, 53, 52], [45, 49, 52, 55]], // one tiptoe per beat
  root: [50, 50, 46, 45], chord: [[62, 65, 69], [62, 65, 69], [58, 62, 65], [57, 61, 64]],
  lead: [{ 2: 74, 3: 77, 6: 76, 10: 69 }, { 2: 74, 3: 77, 6: 81, 7: 80, 10: 77 }, { 2: 74, 3: 77, 6: 82, 10: 81 }, { 2: 73, 4: 76, 6: 79, 8: 76, 10: 73, 14: 69 }],
  lead2: [{ 0: 81, 6: 77, 8: 76, 10: 74 }, { 4: 74, 6: 77, 8: 81, 11: 80 }, { 0: 82, 6: 77, 8: 74 }, { 0: 81, 3: 79, 6: 76, 9: 73, 12: 69 }], // every other time round
  run: [[62, 65, 69, 74, 69, 65], [62, 65, 69, 77, 74, 69], [58, 62, 65, 70, 74, 70], [57, 61, 64, 69, 73, 76]],
};
const MUSIC = {
  ac: null, out: null, mood: 'menu', step: 0, next: 0, hold: 0,
  wire(ac) { // notes -> muffler (when you hide) -> volume -> speakers
    this.ac = ac; this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.out = ac.createGain(); this.out.gain.value = 0; this.lp.connect(this.out); this.out.connect(ac.destination);
    const b = this.nb = ac.createBuffer(1, ac.sampleRate * .3 | 0, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },
  env(t, v, d, a = .005) { const g = this.ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + Math.max(d, a + .02)); g.connect(this.lp); return g; },
  osc(t, m, d, v, type, cut, a) { const o = this.ac.createOscillator(), g = this.env(t, v, d, a); o.type = type; o.frequency.value = hz(m); if (cut) { const f = this.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); f.connect(g); } else o.connect(g); o.start(t); o.stop(t + d + .03); },
  hit(t, d, v, type, freq) { const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(); s.buffer = this.nb; f.type = type; f.frequency.value = freq; s.connect(f); f.connect(this.env(t, v, d, .001)); s.start(t, Math.random() * .1, d + .03); },
  drop(t, from, to, d, v) { const o = this.ac.createOscillator(); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(this.env(t, v, d, .002)); o.start(t); o.stop(t + d + .03); }, // kick and bongos
  play(mood, step, t) { // everything that sounds on this 16th note
    const s = step % 16, bar = (step >> 4) % 4, again = (step >> 6) % 2;
    if (mood === 'chase') {
      if (s % 2 === 0) this.osc(t, TUNE.root[bar] + (s % 8 === 6 ? 12 : 0), .15, .075, 'sawtooth', 900);
      if (s === 0 || s === 8 || s === 10) this.drop(t, 170, 55, .16, .24);
      if (s === 4 || s === 12) { this.hit(t, .13, .11, 'highpass', 1500); this.drop(t, 260, 160, .08, .07); }
      if (s % 2 === 0) this.hit(t, .035, .035, 'highpass', 7000);
      if (s === 0 || s === 3 || s === 6 || (s === 11 && bar === 3)) for (const n of TUNE.chord[bar]) this.osc(t, n, .13, .028, 'sawtooth', 2200, .01);
      if (again || bar > 1) this.osc(t, TUNE.run[bar][s % 6] + 12, .08, .024, 'square', 3200);
      return;
    }
    if (s % 4 === 0) { const m = TUNE.bass[bar][s / 4]; this.osc(t, m, .24, .13, 'triangle'); this.osc(t, m + 12, .07, .022, 'square', 1200); } // tiptoe
    if (s === 4 || s === 12) this.hit(t, .05, mood === 'menu' ? .07 : .09, 'bandpass', 2300); // finger snap
    const n = (again ? TUNE.lead2 : TUNE.lead)[bar][s];
    if (n && !(mood === 'sus' && again)) { this.osc(t, n, .3, .055, 'sine', 0, .003); this.osc(t, n + 12, .09, .014, 'sine', 0, .002); } // little marimba
    if (mood === 'sus') {
      if (s % 2 === 0) this.hit(t, .03, s % 4 ? .035 : .02, 'highpass', 6500);
      if (s === 3 || s === 6 || s === 11 || s === 14) this.drop(t, s % 2 ? 330 : 250, s % 2 ? 210 : 150, .1, .1);
      if (s === 0) this.drop(t, 130, 60, .15, .16);
      if (s % 2 === 0) for (const m of TUNE.chord[bar].slice(0, 2)) this.osc(t, m + 12, .1, .012, 'sawtooth', 1500, .02); // nervous strings
    }
  },
  want() { // which mood fits right now
    if (!G || !running || G.over || UI.cur === 'scene') return 'menu';
    if (!G.intro && (G.alertT > 0 && !G.p.hidden || G.cops.some(c => c.state === 'chase' && !c.decoy && !(c.enterDelay > 0)))) return 'chase';
    if (G.backupT >= 0 || G.cops.some(c => (c.state === 'sus' || c.state === 'invest' || c.state === 'bsearch') && !(c.enterDelay > 0)) || (G.dog && G.dog.state === 'track')) return 'sus';
    return 'sneak';
  },
  tick() { // runs 20 times a second and books the next notes a moment ahead, so a slow frame never makes the music stumble
    const ac = SFX.ac; if (!ac || ac.state !== 'running') return; if (this.ac !== ac) this.wire(ac);
    const now = ac.currentTime, on = SAVE.music !== false, paused = G && running && HUD.paused, hid = G && running && G.p.hidden;
    this.out.gain.setTargetAtTime(on ? (MUSIC_VOL[SAVE.musicVol] || MUSIC_VOL.medium) * (paused ? .3 : 1) : 0, now, .08); this.lp.frequency.setTargetAtTime(hid || paused ? 650 : 9000, now, .12);
    if (!on) { this.next = 0; return; }
    const w = this.want(); if (w === 'chase') this.hold = now + 2; const m = this.mood === 'chase' && now < this.hold && G && running && !G.over ? 'chase' : w;
    if (this.next < now) this.next = now + .06; // first note, or back from a pause
    while (this.next < now + .2) {
      if (m !== this.mood && (this.step % 4 === 0 || m === 'chase')) { this.step = m === 'chase' || this.mood === 'chase' ? 0 : this.step; this.mood = m; } // change on the beat; a chase kicks in at once
      this.play(this.mood, this.step, this.next);
      const s16 = 15 / TUNE.bpm[this.mood], swing = this.mood === 'chase' ? 0 : .16; this.next += s16 * (this.step % 2 ? 1 - swing : 1 + swing); this.step = (this.step + 1) % 128;
    }
  },
};
setInterval(() => { try { MUSIC.tick(); } catch (e) { console.error(e); } }, 50);
for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!SFX.ac || SFX.ac.state !== 'running') SFX.init(); }, true); // browsers only allow sound after a tap
document.addEventListener('visibilitychange', () => { const a = SFX.ac; if (!a) return; try { document.hidden ? a.suspend() : a.resume(); } catch (e) { } });
