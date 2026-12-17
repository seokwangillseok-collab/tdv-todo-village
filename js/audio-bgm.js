/*!
 * Todo Village — Era-evolving European BGM + gentle UI SFX
 * Pure Web Audio API, zero dependencies, plain script (no ES modules).
 * Exposes: window.VillageAudioBGM
 *   toggle() -> enabled | setEnabled(bool) | setVolume(0..1) | setEra(1|2|3)
 *   getState() -> { enabled, volume, era, unlocked }
 *   playTaskDone() playProjectComplete() playBuild() playEraAdvance() playFocusDone()
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'todo_village_audio_v1';
  var DEFAULT_VOLUME = 0.38;
  var LOOKAHEAD = 0.4;     // seconds scheduled ahead
  var TICK_MS = 120;       // scheduler interval

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ------------------------------------------------------------------ */
  /*  Musical material                                                  */
  /* ------------------------------------------------------------------ */

  // Era 1 — Medieval pastoral, D Dorian, 4/4 in eighths, ~92 BPM.
  // Dm - C - Bb - C - Dm - Am - C - Dm
  var ERA1 = {
    bpm: 92, steps: 8, stepBeats: 0.5,
    chords: [
      [50, 53, 57], [48, 52, 55], [46, 50, 53], [48, 52, 55],
      [50, 53, 57], [45, 48, 52], [48, 52, 55], [50, 53, 57]
    ],
    melody: [
      [74, null, 77, null, 76, null, 74, null],
      [72, null, 76, null, 79, null, 76, null],
      [77, null, 74, null, 70, null, 74, null],
      [72, null, 76, null, null, 74, 72, null],
      [74, null, 81, null, 79, null, 77, null],
      [76, null, 81, null, 76, null, 72, null],
      [79, null, 76, null, 74, null, 72, null],
      [74, null, null, null, null, null, null, null]
    ]
  };

  // Era 2 — Renaissance chamber waltz, G major / E minor, 3/4 in eighths, ~104 BPM.
  var ERA2 = {
    bpm: 104, steps: 6, stepBeats: 0.5,
    chords: [ // inner voices for the string pad
      [55, 59, 62], [55, 59, 64], [55, 60, 64], [54, 57, 62],
      [55, 59, 62], [55, 59, 64], [57, 60, 64], [54, 57, 62]
    ],
    bass: [43, 40, 48, 50, 43, 40, 45, 50],
    melody: [
      [79, null, 83, 86, null, 83],
      [83, null, 79, 76, null, 79],
      [84, null, 79, 76, null, 79],
      [78, null, 81, 86, null, 81],
      [86, null, 83, 79, null, 83],
      [76, 79, 83, null, 79, 76],
      [81, null, 84, null, 81, 79],
      [78, null, 81, null, null, null]
    ]
  };

  // Era 3 — Belle Epoque salon waltz, C major / A minor, 3/4, ~108 BPM.
  var ERA3 = {
    bpm: 108, steps: 6, stepBeats: 0.5,
    chords: [
      [60, 64, 67], [57, 60, 64], [57, 62, 65], [59, 62, 67],
      [60, 64, 67], [57, 60, 64], [57, 60, 65], [59, 62, 67]
    ],
    bass: [48, 45, 50, 43, 48, 45, 41, 43],
    melody: [ // [startStep, midi, lengthSteps]
      [[0, 76, 3], [3, 79, 2], [5, 76, 1]],
      [[0, 81, 3], [3, 79, 2], [5, 76, 1]],
      [[0, 77, 3], [3, 74, 2], [5, 77, 1]],
      [[0, 74, 2], [2, 79, 2], [4, 71, 2]],
      [[0, 72, 3], [3, 76, 2], [5, 79, 1]],
      [[0, 81, 2], [2, 84, 2], [4, 81, 2]],
      [[0, 77, 3], [3, 81, 3]],
      [[0, 79, 4], [4, 74, 2]]
    ]
  };

  var ERAS = { 1: ERA1, 2: ERA2, 3: ERA3 };

  /* ------------------------------------------------------------------ */
  /*  Controller                                                        */
  /* ------------------------------------------------------------------ */

  function Controller() {
    this.enabled = false;
    this.volume = DEFAULT_VOLUME;
    this.era = 1;             // requested era
    this.unlocked = false;

    this._ctx = null;
    this._master = null;
    this._bgm = null;
    this._sfx = null;
    this._reverbIn = null;
    this._noiseGain = null;
    this._timer = null;
    this._offTimer = null;
    this._armed = false;

    this._curEra = 1;         // era currently being scheduled
    this._bar = 0;
    this._step = 0;
    this._nextTime = 0;

    this._loadPrefs();
    this._armGestureResume();
  }

  var P = Controller.prototype;

  /* ---------- persistence ---------- */

  P._loadPrefs = function () {
    try {
      var ls = root.localStorage;
      if (!ls) return;
      var raw = ls.getItem(STORAGE_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && typeof o.volume === 'number') this.volume = clamp(o.volume, 0, 1);
      if (o && o.enabled === true) this.enabled = true;
    } catch (e) { /* ignore */ }
  };

  P._savePrefs = function () {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled: !!this.enabled, volume: this.volume }));
      }
    } catch (e) { /* ignore */ }
  };

  // Browsers block autoplay: if the saved state is "on", start on the first user gesture.
  P._armGestureResume = function () {
    var self = this;
    if (!this.enabled || this._armed) return;
    if (!root.document || !root.document.addEventListener || !getACtor()) return;
    this._armed = true;
    var fire = function () {
      root.document.removeEventListener('pointerdown', fire, true);
      root.document.removeEventListener('keydown', fire, true);
      self._armed = false;
      if (self.enabled) self._start();
    };
    root.document.addEventListener('pointerdown', fire, true);
    root.document.addEventListener('keydown', fire, true);
  };

  /* ---------- audio graph ---------- */

  function getACtor() {
    return root.AudioContext || root.webkitAudioContext || null;
  }

  P._ensureCtx = function () {
    if (this._ctx) return this._ctx;
    var AC = getACtor();
    if (!AC) return null;
    var ctx;
    try { ctx = new AC(); } catch (e) { return null; }
    this._ctx = ctx;
    var self = this;

    var master = ctx.createGain();
    master.gain.value = 0;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 24; comp.ratio.value = 3;
    comp.attack.value = 0.01; comp.release.value = 0.25;
    master.connect(comp); comp.connect(ctx.destination);
    this._master = master;

    // Soft stereo feedback-delay "hall"
    var rin = ctx.createGain();
    var merger = ctx.createChannelMerger(2);
    var dL = ctx.createDelay(1), dR = ctx.createDelay(1);
    dL.delayTime.value = 0.19; dR.delayTime.value = 0.277;
    var lpL = ctx.createBiquadFilter(), lpR = ctx.createBiquadFilter();
    lpL.type = lpR.type = 'lowpass'; lpL.frequency.value = lpR.frequency.value = 2200;
    var fbL = ctx.createGain(), fbR = ctx.createGain();
    fbL.gain.value = fbR.gain.value = 0.36;
    var wet = ctx.createGain(); wet.gain.value = 0.42;
    rin.connect(dL); rin.connect(dR);
    dL.connect(lpL); lpL.connect(fbL); fbL.connect(dR); // cross feedback
    dR.connect(lpR); lpR.connect(fbR); fbR.connect(dL);
    lpL.connect(merger, 0, 0); lpR.connect(merger, 0, 1);
    merger.connect(wet); wet.connect(master);
    this._reverbIn = rin;

    this._bgm = this._mkBus(1.0, 0.55);
    this._sfx = this._mkBus(0.9, 0.45);

    // Breeze / river shimmer (brown noise through bandpass, Era 1 only)
    var len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.6;
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
    var lfoG = ctx.createGain(); lfoG.gain.value = 260;
    lfo.connect(lfoG); lfoG.connect(bp.frequency);
    var ng = ctx.createGain(); ng.gain.value = 0;
    src.connect(bp); bp.connect(ng); ng.connect(this._bgm.out);
    src.start(); lfo.start();
    this._noiseGain = ng;

    ctx.onstatechange = function () { self.unlocked = ctx.state === 'running'; };
    this._applyNoise();
    return ctx;
  };

  P._mkBus = function (level, send) {
    var ctx = this._ctx;
    var out = ctx.createGain(); out.gain.value = level;
    var s = ctx.createGain(); s.gain.value = send;
    out.connect(this._master);
    out.connect(s); s.connect(this._reverbIn);
    return { out: out };
  };

  P._applyNoise = function () {
    if (!this._ctx || !this._noiseGain) return;
    var target = (this._curEra === 1) ? 0.025 : 0;
    this._noiseGain.gain.setTargetAtTime(target, this._ctx.currentTime, 1.2);
  };

  P._applyMaster = function () {
    if (!this._ctx || !this._master) return;
    var v = this.enabled ? this.volume : 0;
    var g = this._master.gain, t = this._ctx.currentTime;
    try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); } catch (e) { /* ignore */ }
    g.setTargetAtTime(v, t, this.enabled ? 0.15 : 0.1);
  };

  /* ---------- voices ---------- */

  function out(ctx, node, bus, pan) {
    if (pan && ctx.createStereoPanner) {
      var p = ctx.createStereoPanner(); p.pan.value = pan;
      node.connect(p); p.connect(bus.out);
    } else {
      node.connect(bus.out);
    }
  }

  // Plucked lute/harp/harpsichord/mandolin voice: warm triangle + filtered harmonics.
  P._pluck = function (bus, f, t, o) {
    var ctx = this._ctx; o = o || {};
    var dur = o.dur || 1.2, peak = o.gain || 0.16, cut = o.cut || 2600, bright = o.bright == null ? 0.3 : o.bright;
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 0.3;
    lp.frequency.setValueAtTime(cut, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, cut * 0.28), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var parts = [[f, 'triangle', 1], [f * 2, 'sine', bright], [f * 3, 'sine', bright * 0.35]];
    for (var i = 0; i < parts.length; i++) {
      var o1 = ctx.createOscillator(), og = ctx.createGain();
      o1.type = parts[i][1]; o1.frequency.value = parts[i][0]; og.gain.value = parts[i][2];
      o1.connect(og); og.connect(lp);
      o1.start(t); o1.stop(t + dur + 0.05);
    }
    lp.connect(g); out(ctx, g, bus, o.pan);
  };

  // Velvety sustained pad (low-passed detuned triangles/saws).
  P._pad = function (bus, f, t, dur, o) {
    var ctx = this._ctx; o = o || {};
    var peak = o.gain || 0.035, cut = o.cut || 700, att = o.attack || 0.4, rel = o.release || 0.6;
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 0.4;
    var end = t + dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + att);
    g.gain.setValueAtTime(peak, Math.max(t + att, end - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, end + rel);
    var dets = [-7, 7], types = ['sawtooth', 'triangle'];
    for (var i = 0; i < 2; i++) {
      var os = ctx.createOscillator(); os.type = types[i]; os.frequency.value = f; os.detune.value = dets[i];
      var og = ctx.createGain(); og.gain.value = i === 0 ? 0.55 : 1;
      os.connect(og); og.connect(lp); os.start(t); os.stop(end + rel + 0.05);
    }
    lp.connect(g); out(ctx, g, bus, o.pan);
  };

  // Soft felt piano.
  P._piano = function (bus, f, t, o) {
    var ctx = this._ctx; o = o || {};
    var dur = o.dur || 1.4, peak = o.gain || 0.14, cut = o.cut || 2000;
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 0.3;
    lp.frequency.setValueAtTime(cut, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(peak * 0.35, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var parts = [[f, 'triangle', 1], [f * 2, 'sine', 0.3], [f * 3, 'sine', 0.1], [f * 1.003, 'sine', 0.4]];
    for (var i = 0; i < parts.length; i++) {
      var os = ctx.createOscillator(), og = ctx.createGain();
      os.type = parts[i][1]; os.frequency.value = parts[i][0]; og.gain.value = parts[i][2];
      os.connect(og); og.connect(lp); os.start(t); os.stop(t + dur + 0.05);
    }
    lp.connect(g); out(ctx, g, bus, o.pan);
  };

  // Tender, slightly detuned reed/accordion with gentle vibrato.
  P._reed = function (bus, f, t, dur, o) {
    var ctx = this._ctx; o = o || {};
    var peak = o.gain || 0.045, end = t + dur;
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1700; lp.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.08);
    g.gain.setValueAtTime(peak * 0.85, Math.max(t + 0.1, end - 0.12));
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.22);
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 5.2; lg.gain.value = 5; // cents
    lfo.connect(lg);
    var dets = [-9, 9, 0], types = ['sawtooth', 'sawtooth', 'triangle'], lv = [0.5, 0.5, 1];
    for (var i = 0; i < 3; i++) {
      var os = ctx.createOscillator(), og = ctx.createGain();
      os.type = types[i]; os.frequency.value = f; os.detune.value = dets[i]; og.gain.value = lv[i];
      lg.connect(os.detune);
      os.connect(og); og.connect(lp); os.start(t); os.stop(end + 0.3);
    }
    lfo.start(t); lfo.stop(end + 0.3);
    lp.connect(g); out(ctx, g, bus, o.pan);
  };

  // Pure sine-ish bell partial set / marimba etc. for SFX.
  P._tone = function (bus, f, t, dur, peak, o) {
    var ctx = this._ctx; o = o || {};
    var g = ctx.createGain(), os = ctx.createOscillator();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.slideTo) os.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    os.connect(g); out(ctx, g, bus, o.pan);
    os.start(t); os.stop(t + dur + 0.05);
  };

  /* ---------- scheduler ---------- */

  P._stepDur = function (era) {
    var e = ERAS[era];
    return 60 / e.bpm * e.stepBeats;
  };

  P._playStep = function (era, bar, step, t) {
    var bus = this._bgm, e = ERAS[era], sd = this._stepDur(era), j = rnd(-0.006, 0.006);
    var tt = Math.max(this._ctx.currentTime, t + j);
    var vel = rnd(0.88, 1.08), i;

    if (era === 1) {
      var ch = e.chords[bar];
      if (step === 0) this._pluck(bus, mtof(ch[0] - 12), tt, { dur: 2.2, gain: 0.16 * vel, cut: 1100, bright: 0.2, pan: -0.15 });
      var pat = [0, 1, 2, 3, 2, 1, 2, 1], idx = pat[step];
      var tone = idx === 3 ? ch[0] + 12 : ch[idx];
      this._pluck(bus, mtof(tone + 12), tt, { dur: 1.3, gain: 0.07 * vel, cut: 2600, pan: 0.2 });
      var m = e.melody[bar][step];
      if (m != null) this._pluck(bus, mtof(m), tt, { dur: 1.8, gain: 0.14 * vel, cut: 3000, bright: 0.35, pan: -0.1 });
    } else if (era === 2) {
      var c2 = e.chords[bar];
      if (step === 0) {
        var bd = sd * e.steps;
        this._pad(bus, mtof(e.bass[bar]), tt, bd, { gain: 0.06, cut: 500, attack: 0.3, release: 0.7 });
        for (i = 0; i < c2.length; i++) {
          this._pad(bus, mtof(c2[i]), tt, bd, { gain: 0.03, cut: 750, attack: 0.5, release: 0.8, pan: (i - 1) * 0.35 });
        }
      }
      if (step === 2 || step === 4) {
        this._pluck(bus, mtof(c2[step === 2 ? 1 : 2] + 12), tt, { dur: 0.6, gain: 0.04 * vel, cut: 2400, bright: 0.45, pan: 0.3 });
      }
      var m2 = e.melody[bar][step];
      if (m2 != null) {
        this._pluck(bus, mtof(m2), tt, { dur: 0.9, gain: 0.12 * vel, cut: 3600, bright: 0.5, pan: -0.15 });
        this._pluck(bus, mtof(m2), tt + 0.045, { dur: 0.6, gain: 0.04 * vel, cut: 3200, bright: 0.4, pan: 0.15 }); // mandolin echo
      }
    } else {
      var c3 = e.chords[bar];
      if (step === 0) this._piano(bus, mtof(e.bass[bar]), tt, { dur: 1.8, gain: 0.17 * vel, cut: 1100, pan: -0.2 });
      if (step === 2 || step === 4) {
        for (i = 0; i < c3.length; i++) this._piano(bus, mtof(c3[i]), tt, { dur: 1.0, gain: 0.05 * vel, cut: 1900, pan: 0.1 + i * 0.05 });
      }
      var mel = e.melody[bar];
      for (i = 0; i < mel.length; i++) {
        if (mel[i][0] === step) this._reed(bus, mtof(mel[i][1]), tt, mel[i][2] * sd, { gain: 0.04 * vel, pan: 0.1 });
      }
    }
  };

  P._schedule = function () {
    var ctx = this._ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;
    if (this._nextTime < ctx.currentTime - 0.05) this._nextTime = ctx.currentTime + 0.05; // catch up after throttling
    while (this._nextTime < ctx.currentTime + LOOKAHEAD) {
      if (this._step === 0 && this._curEra !== this.era) { // era change lands on a bar line
        this._curEra = this.era; this._bar = 0;
        this._applyNoise();
      }
      var e = ERAS[this._curEra];
      try { this._playStep(this._curEra, this._bar, this._step, this._nextTime); } catch (err) { /* keep clock alive */ }
      this._nextTime += this._stepDur(this._curEra);
      this._step++;
      if (this._step >= e.steps) { this._step = 0; this._bar = (this._bar + 1) % 8; }
    }
  };

  P._start = function () {
    var self = this;
    var ctx = this._ensureCtx();
    if (!ctx) return;
    if (this._offTimer) { clearTimeout(this._offTimer); this._offTimer = null; }
    var go = function () {
      self.unlocked = ctx.state === 'running';
      if (!self.enabled) return;
      self._applyMaster();
      if (self.unlocked && !self._timer) {
        self._nextTime = ctx.currentTime + 0.12;
        self._step = 0;
        self._timer = setInterval(function () { self._schedule(); }, TICK_MS);
        self._schedule();
      }
    };
    try {
      var r = ctx.resume && ctx.state !== 'running' ? ctx.resume() : null;
      if (r && r.then) r.then(go, go); else go();
    } catch (e) { go(); }
  };

  P._stop = function () {
    var self = this;
    this._applyMaster();
    if (this._offTimer) clearTimeout(this._offTimer);
    this._offTimer = setTimeout(function () {
      self._offTimer = null;
      if (self.enabled) return;
      if (self._timer) { clearInterval(self._timer); self._timer = null; }
      try { if (self._ctx && self._ctx.state === 'running' && self._ctx.suspend) self._ctx.suspend(); } catch (e) { /* ignore */ }
    }, 600);
    // Pause scheduling immediately so no new notes are queued while fading out.
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  };

  /* ---------- public API ---------- */

  P.setEnabled = function (on) {
    on = !!on;
    this.enabled = on;
    this._savePrefs();
    if (on) this._start(); else this._stop();
    return this.enabled;
  };

  P.toggle = function () {
    this.setEnabled(!this.enabled);
    return this.enabled;
  };

  P.setVolume = function (v) {
    v = Number(v);
    if (!isFinite(v)) return this.volume;
    this.volume = clamp(v, 0, 1);
    this._savePrefs();
    this._applyMaster();
    return this.volume;
  };

  P.setEra = function (era) {
    era = Math.round(Number(era));
    if (era !== 1 && era !== 2 && era !== 3) return this.era;
    this.era = era;
    if (!this._timer) { this._curEra = era; this._bar = 0; this._step = 0; this._applyNoise(); }
    return this.era;
  };

  P.getState = function () {
    return { enabled: !!this.enabled, volume: this.volume, era: this.era, unlocked: !!this.unlocked };
  };

  /* ---------- sound effects ---------- */

  P._sfxReady = function () {
    return !!(this.enabled && this._ctx && this._ctx.state === 'running' && this._sfx);
  };

  P._safeSfx = function (fn) {
    try {
      if (!this._sfxReady()) return false;
      fn.call(this, this._sfx, this._ctx.currentTime + 0.02);
      return true;
    } catch (e) { return false; }
  };

  P.playTaskDone = function () {
    return this._safeSfx(function (b, t) {
      this._pluck(b, mtof(72), t, { dur: 0.35, gain: 0.16, cut: 2200, bright: 0.2, pan: -0.1 });      // wooden pluck C5
      this._tone(b, mtof(79), t + 0.09, 1.1, 0.07, { pan: 0.15 });                                      // fifth chime G5
      this._tone(b, mtof(79) * 2, t + 0.09, 0.7, 0.02, { pan: 0.15 });
    });
  };

  P.playProjectComplete = function () {
    return this._safeSfx(function (b, t) {
      var arp = [60, 64, 67, 71, 74, 76], i;
      for (i = 0; i < arp.length; i++) this._pluck(b, mtof(arp[i]), t + i * 0.09, { dur: 1.6, gain: 0.13, cut: 3200, bright: 0.35, pan: -0.3 + i * 0.12 });
      var chord = [48, 60, 64, 67, 71, 74], ct = t + arp.length * 0.09 + 0.05; // Cmaj9
      for (i = 0; i < chord.length; i++) this._pad(b, mtof(chord[i]), ct, 1.6, { gain: 0.04, cut: 1400, attack: 0.15, release: 0.9, pan: (i - 2.5) * 0.18 });
      this._tone(b, mtof(84), ct, 1.8, 0.04, {});
    });
  };

  P.playBuild = function () {
    return this._safeSfx(function (b, t) {
      this._tone(b, 170, t, 0.16, 0.2, { slideTo: 70, type: 'triangle' });                              // stone/wood tap
      this._tone(b, 1100, t, 0.04, 0.05, { type: 'triangle' });
      var f = mtof(65);
      this._tone(b, f, t + 0.12, 0.5, 0.11, { pan: -0.1 });                                            // marimba rising
      this._tone(b, f * 4, t + 0.12, 0.12, 0.025, { pan: -0.1 });
      var f2 = mtof(72);
      this._tone(b, f2, t + 0.25, 0.7, 0.12, { pan: 0.1 });
      this._tone(b, f2 * 4, t + 0.25, 0.12, 0.025, { pan: 0.1 });
    });
  };

  P.playEraAdvance = function () {
    return this._safeSfx(function (b, t) {
      var notes = [50, 57, 62, 66, 69, 74], i;
      for (i = 0; i < notes.length; i++) this._pad(b, mtof(notes[i]), t + i * 0.04, 2.0, { gain: 0.05, cut: 1300, attack: 0.7, release: 1.0, pan: (i - 2.5) * 0.15 });
      this._tone(b, mtof(86), t + 0.7, 1.6, 0.03, {});
    });
  };

  P.playFocusDone = function () {
    return this._safeSfx(function (b, t) {
      var strikes = [[mtof(84), 0], [mtof(88), 0.28]], k, partials = [[1, 0.1], [2.76, 0.04], [5.4, 0.015]], p;
      for (k = 0; k < strikes.length; k++) {
        for (p = 0; p < partials.length; p++) {
          this._tone(b, strikes[k][0] * partials[p][0], t + strikes[k][1], 2.4 / (1 + p * 0.8), partials[p][1], { pan: k ? 0.2 : -0.2 });
        }
      }
    });
  };

  root.VillageAudioBGM = new Controller();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
