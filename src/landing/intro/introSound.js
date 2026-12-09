// Procedural score for the cinematic intro: Web Audio synthesis, no audio files.
// Every cue uses the same times as the GSAP timeline in Intro.jsx, so each sound lands on its frame.
// play(offset) starts the score at timeline time `offset` (sound unlocked mid-intro), skipping cues already past.

const KEY = "margg-intro-sound";
export const soundMuted = () => { try { return localStorage.getItem(KEY) === "off"; } catch { return false; } };
export const setSoundMuted = (off) => { try { off ? localStorage.setItem(KEY, "off") : localStorage.removeItem(KEY); } catch { /* storage unavailable */ } };

export function createIntroScore() {
  const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  const ctx = new AC({ latencyHint: "interactive" });

  // Mix bus: voices → master → glue compressor → brickwall limiter → speakers; plus a shared reverb send.
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const glue = new DynamicsCompressorNode(ctx, { threshold: -12, knee: 8, ratio: 3, attack: 0.004, release: 0.18 });
  const limit = new DynamicsCompressorNode(ctx, { threshold: -2, knee: 0, ratio: 20, attack: 0.001, release: 0.08 });
  master.connect(glue).connect(limit).connect(ctx.destination);

  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx, 2.6);
  const verbReturn = new GainNode(ctx, { gain: 0.55 });
  verb.connect(verbReturn).connect(master);

  const noiseBuf = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = noiseBuf.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const drive = Float32Array.from({ length: 1024 }, (_, i) => { const x = (i / 1023) * 2 - 1; return Math.tanh(2.6 * x); });

  const Z = 0.0001; // exponential ramps can't reach 0
  const ramp = (a, b, n = 64, pow = 1) => Float32Array.from({ length: n }, (_, i) => a + (b - a) * Math.pow(i / (n - 1), pow));

  // Route a voice to the master with a stereo position and an optional reverb send. Returns the panner for automation.
  const out = (node, pan = 0, send = 0) => {
    const p = new StereoPannerNode(ctx, { pan });
    node.connect(p).connect(master);
    if (send) p.connect(new GainNode(ctx, { gain: send })).connect(verb);
    return p;
  };
  const noise = (t, dur) => { const s = new AudioBufferSourceNode(ctx, { buffer: noiseBuf, loop: true }); s.start(t, Math.random()); s.stop(t + dur + 0.05); return s; };

  // ── Voices ──────────────────────────────────────────────────────────────────────────────────
  const kick = (t, { f0 = 120, f1 = 38, sweep = 0.12, dur = 0.5, gain = 1, pan = 0, send = 0.2 }) => {
    const o = new OscillatorNode(ctx, { type: "sine", frequency: f0 });
    o.frequency.exponentialRampToValueAtTime(f1, t + sweep);
    const g = new GainNode(ctx, { gain: Z });
    g.gain.setValueAtTime(Z, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(Z, t + dur);
    out(o.connect(g), pan, send);
    o.start(t); o.stop(t + dur + 0.05);
  };

  const hit = (t, { type = "highpass", freq = 2000, q = 0.7, a = 0.002, d = 0.1, gain = 0.4, pan = 0, send = 0 }) => {
    const f = new BiquadFilterNode(ctx, { type, frequency: freq, Q: q });
    const g = new GainNode(ctx, { gain: Z });
    g.gain.setValueAtTime(Z, t);
    g.gain.exponentialRampToValueAtTime(gain, t + a);
    g.gain.exponentialRampToValueAtTime(Z, t + a + d);
    out(noise(t, a + d).connect(f).connect(g), pan, send);
  };

  // Filtered-noise movement: "mid" peaks in the middle (a pass-by), "rise" builds to the end and stops dead (a riser).
  const sweep = (t, { dur, f0, f1, q = 1.2, type = "bandpass", gain = 0.15, pan0 = 0, pan1 = 0, shape = "mid", send = 0.15 }) => {
    const f = new BiquadFilterNode(ctx, { type, frequency: f0, Q: q });
    f.frequency.setValueCurveAtTime(ramp(f0, f1, 64, shape === "rise" ? 2 : 1), t, dur);
    const g = new GainNode(ctx, { gain: 0 });
    if (shape === "rise") g.gain.setValueCurveAtTime(ramp(0, gain, 64, 2.2), t, dur);
    else g.gain.setValueCurveAtTime(Float32Array.from({ length: 64 }, (_, i) => gain * Math.sin(Math.PI * (i / 63)) ** 1.6), t, dur);
    const p = out(noise(t, dur).connect(f).connect(g), pan0, send);
    p.pan.setValueAtTime(pan0, t);
    p.pan.linearRampToValueAtTime(pan1, t + dur);
  };

  const tone = (t, { freq, type = "sine", gain = 0.08, a = 0.004, d = 0.6, pan = 0, send = 0.4, detune = 0 }) => {
    const o = new OscillatorNode(ctx, { type, frequency: freq, detune });
    const g = new GainNode(ctx, { gain: Z });
    g.gain.setValueAtTime(Z, t);
    g.gain.exponentialRampToValueAtTime(gain, t + a);
    g.gain.exponentialRampToValueAtTime(Z, t + a + d);
    out(o.connect(g), pan, send);
    o.start(t); o.stop(t + a + d + 0.05);
  };

  // A race engine: detuned saws + a sub square through drive and a resonant low-pass, with combustion flutter (AM)
  // tracking the revs. Pitch follows the camera speed (GSAP power2.in ≈ pow 2). Ends on a hard cut.
  const engine = (t0, t1, { f0, f1, cut0, cut1, gain, pan0 = 0, pan1 = 0, pow = 2 }) => {
    const dur = t1 - t0;
    const shaper = new WaveShaperNode(ctx, { curve: drive, oversample: "2x" });
    const lp = new BiquadFilterNode(ctx, { type: "lowpass", Q: 5 });
    lp.frequency.setValueCurveAtTime(ramp(cut0, cut1, 64, pow), t0, dur);
    const am = new GainNode(ctx, { gain: 0.65 });
    const lfo = new OscillatorNode(ctx, { type: "sine" });
    lfo.frequency.setValueCurveAtTime(ramp(f0 / 3, f1 / 3, 64, pow), t0, dur);
    lfo.connect(new GainNode(ctx, { gain: 0.35 })).connect(am.gain);
    const g = new GainNode(ctx, { gain: Z });
    g.gain.setValueAtTime(Z, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.05);
    g.gain.setValueAtTime(gain, t1 - 0.012);
    g.gain.linearRampToValueAtTime(Z, t1);
    const oscs = [["sawtooth", 1, -7], ["sawtooth", 1, 8], ["square", 0.5, 0]].map(([type, mult, detune]) => {
      const o = new OscillatorNode(ctx, { type, detune });
      o.frequency.setValueCurveAtTime(ramp(f0 * mult, f1 * mult, 64, pow), t0, dur);
      o.connect(shaper);
      return o;
    });
    const p = out(shaper.connect(lp).connect(am).connect(g), pan0, 0.08);
    p.pan.setValueAtTime(pan0, t0);
    p.pan.linearRampToValueAtTime(pan1, t1);
    [...oscs, lfo].forEach((o) => { o.start(t0); o.stop(t1 + 0.02); });
  };

  // Low synth ostinato: the heartbeat under the cuts.
  const pulse = (t, freq, gain = 0.16, cut = 900) => {
    const lp = new BiquadFilterNode(ctx, { type: "lowpass", frequency: cut, Q: 6 });
    lp.frequency.setValueAtTime(cut, t);
    lp.frequency.exponentialRampToValueAtTime(cut * 0.25, t + 0.14);
    const g = new GainNode(ctx, { gain: Z });
    g.gain.setValueAtTime(Z, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(Z, t + 0.17);
    out(lp.connect(g), 0, 0.05);
    [-6, 6].forEach((detune) => { const o = new OscillatorNode(ctx, { type: "sawtooth", frequency: freq, detune }); o.connect(lp); o.start(t); o.stop(t + 0.2); });
  };

  // Sustained layer (braam / chord) that swells on the hit, settles, and releases with the push-through.
  const held = (t, freqs, { type = "sawtooth", each, cut0, cut1, settle = 0.35, release, end, send = 0.4, spread = 0 }) => {
    freqs.forEach((freq, i) => {
      const lp = new BiquadFilterNode(ctx, { type: "lowpass", frequency: cut0, Q: 1.2 });
      lp.frequency.setValueAtTime(cut0, t);
      lp.frequency.exponentialRampToValueAtTime(cut1, t + 1.1);
      const g = new GainNode(ctx, { gain: Z });
      g.gain.setValueAtTime(Z, t);
      g.gain.exponentialRampToValueAtTime(each, t + 0.02);
      g.gain.exponentialRampToValueAtTime(each * settle, t + 1.0);
      g.gain.setValueAtTime(each * settle, release);
      g.gain.exponentialRampToValueAtTime(Z, end);
      const pan = spread ? -spread + (2 * spread * i) / Math.max(1, freqs.length - 1) : 0;
      out(lp.connect(g), pan, send);
      [-9, 9].forEach((detune) => { const o = new OscillatorNode(ctx, { type, frequency: freq, detune }); o.connect(lp); o.start(t); o.stop(end + 0.05); });
    });
  };

  // ── The cue sheet (times = timeline seconds in Intro.jsx) ───────────────────────────────────
  let closeTimer;
  const play = (offset = 0) => {
    const base = ctx.currentTime - offset - (ctx.outputLatency || ctx.baseLatency || 0) + 0.02;
    const T = (s) => base + s;
    const cue = (s, fn) => { if (s >= offset - 0.02) fn(Math.max(ctx.currentTime, T(s))); };
    const D1 = 73.42;

    // 0.0 shutter opens: sub thump, mechanical clack, hydraulic sweep as the letterbox draws back
    cue(0, (t) => {
      kick(t, { f0: 90, f1: 30, sweep: 0.3, dur: 1.0, gain: 0.85, send: 0.3 });
      hit(t + 0.012, { type: "highpass", freq: 2600, d: 0.05, gain: 0.3 });
      sweep(t, { dur: 0.7, f0: 180, f1: 2400, type: "lowpass", q: 0.9, gain: 0.14 });
    });

    // Shot A 0.15–1.25: side-on tracking. Engine passes left→right; trackside lights whip by faster and faster.
    cue(0.15, (t) => engine(t, T(1.25), { f0: 92, f1: 250, cut0: 650, cut1: 2600, gain: 0.11, pan0: -0.85, pan1: 0.85 }));
    [0.36, 0.66, 0.88, 1.04, 1.16].forEach((s, i) =>
      cue(s, (t) => sweep(t, { dur: 0.24 - i * 0.03, f0: 700, f1: 5200, q: 1.6, gain: 0.06 + i * 0.015, pan0: -0.95, pan1: 0.95 })));

    // Heartbeat: eighths locked to the cut grid (0.95 s between cuts = 4 × 0.2375), sixteenths climbing in Shot C
    for (let s = 1.25 - 4 * 0.2375; s < 2.19; s += 0.2375) cue(s, (t) => pulse(t, s >= 1.25 ? D1 * 2 : D1, 0.09, s >= 1.25 ? 1300 : 900));
    for (let k = 0; k < 7; k++) { const s = 2.2 + k * 0.11875; cue(s, (t) => pulse(t, D1 * 2 * 2 ** (k / 12), 0.08 + k * 0.01, 1600 + k * 300)); }

    // Title cards: a light swish travels with the glint (−42vw → 42vw), a glass ting as the words land, a flick out
    [[0.42, 0.8, 1567.98], [1.36, 0.8, 1760], [2.3, 0.72, 2349.32]].forEach(([s, hold, note], i) => {
      cue(s, (t) => {
        sweep(t, { dur: 0.42, f0: 1400, f1: 8500, q: 2.4, gain: 0.11, pan0: -0.9, pan1: 0.9, send: 0.3 });
        tone(t + 0.36, { freq: note, gain: 0.08, d: 1.0, pan: 0.5, send: 0.7 });
        tone(t + 0.36, { freq: note * 1.5, gain: 0.035, d: 0.7, pan: 0.5, send: 0.7 });
        if (i === 2) kick(t, { f0: 75, f1: 34, sweep: 0.2, dur: 0.7, gain: 0.5, send: 0.2 }); // "One route." lands heavier
      });
      cue(s + hold - 0.18, (t) => sweep(t, { dur: 0.18, f0: 6000, f1: 2000, q: 1, gain: 0.05, pan0: 0.5, pan1: -0.5 }));
    });

    // Hard cuts 1.25 and 2.2: impact + crack into the reverb; the engine jumps perspective with the camera
    [1.25, 2.2].forEach((s) => cue(s, (t) => {
      kick(t, { f0: 150, f1: 42, sweep: 0.1, dur: 0.55, gain: 0.95, send: 0.35 });
      hit(t, { type: "bandpass", freq: 1800, q: 0.6, d: 0.09, gain: 0.45, send: 0.55 });
    }));
    // Shot B 1.25–2.2: low Dutch angle, closer and growlier, lens punch
    cue(1.25, (t) => engine(t, T(2.2), { f0: 165, f1: 300, cut0: 1600, cut1: 3200, gain: 0.12, pan0: 0.35, pan1: 0.1, pow: 1 }));
    // Shot C 2.2–2.99: head-on warp, the engine screams, a riser to the flash, then 30 ms of silence before the hit
    cue(2.2, (t) => {
      engine(t, T(2.99), { f0: 280, f1: 720, cut0: 2200, cut1: 6500, gain: 0.11 });
      sweep(t, { dur: 0.79, f0: 2500, f1: 9000, type: "highpass", q: 0.7, gain: 0.14, shape: "rise", send: 0.2 });
    });

    // 3.02 flash: sub drop, crack, low braam, a bright D-major chord that rings through the logo reveal
    cue(3.02, (t) => {
      kick(t, { f0: 110, f1: 26, sweep: 0.6, dur: 2.3, gain: 1.1, send: 0.25 });
      hit(t, { type: "lowpass", freq: 7000, d: 0.5, gain: 0.5, send: 0.9 });
      held(t, [D1 / 2, D1, 110], { each: 0.22, cut0: 1100, cut1: 380, settle: 0.4, release: T(4.55), end: T(5.6), send: 0.25 });
      held(t, [293.66, 369.99, 440, 587.33, 659.25], { each: 0.035, cut0: 6000, cut1: 1400, settle: 0.45, release: T(4.55), end: T(5.8), send: 0.6, spread: 0.6 });
    });
    // 3.04 anamorphic flare: wide high shimmer
    cue(3.04, (t) => { hit(t, { type: "highpass", freq: 7500, a: 0.01, d: 1.1, gain: 0.1, pan: -0.4, send: 0.8 }); hit(t, { type: "highpass", freq: 8000, a: 0.01, d: 1.1, gain: 0.1, pan: 0.4, send: 0.8 }); });
    // 3.08 RGB split: red copy left, blue copy right, two digital blips
    cue(3.08, (t) => { tone(t, { freq: 2200, type: "square", gain: 0.025, d: 0.06, pan: -0.7, send: 0.2 }); tone(t + 0.02, { freq: 2640, type: "square", gain: 0.025, d: 0.06, pan: 0.7, send: 0.2 }); });
    // 3.35 + 0.06·i: M-A-R-G-G letters rise, one pluck each, left to right
    [587.33, 739.99, 880, 987.77, 1174.66].forEach((freq, i) =>
      cue(3.35 + i * 0.06, (t) => tone(t, { freq, type: "triangle", gain: 0.07, d: 0.4, pan: -0.5 + i * 0.25, send: 0.45 })));
    // 3.4–4.2 specular sweep across the mark (right → left): a falling shimmer
    [3520, 2959.96, 2637.02, 2349.32, 1760].forEach((freq, i) =>
      cue(3.4 + i * 0.14, (t) => tone(t, { freq, gain: 0.04, d: 0.9, pan: 0.8 - i * 0.4, send: 0.85 })));
    cue(3.4, (t) => sweep(t, { dur: 0.8, f0: 9000, f1: 4500, q: 3, gain: 0.05, pan0: 0.8, pan1: -0.8, send: 0.5 }));
    // 4.1 "Now in beta": the live dot pings
    cue(4.1, (t) => { tone(t, { freq: 1760, gain: 0.06, d: 0.25, send: 0.5 }); tone(t + 0.09, { freq: 2637.02, gain: 0.04, d: 0.35, send: 0.6 }); });

    // 4.55 push through the mark: whoosh builds (power3.in), then the page lands with a soft low "whoomph"
    cue(4.55, (t) => sweep(t, { dur: 0.9, f0: 300, f1: 6500, q: 0.9, gain: 0.22, shape: "rise", send: 0.3 }));
    cue(5.45, (t) => { kick(t, { f0: 70, f1: 32, sweep: 0.25, dur: 0.9, gain: 0.45, send: 0.3 }); hit(t, { type: "lowpass", freq: 2200, a: 0.02, d: 0.8, gain: 0.08, send: 0.6 }); });

    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => ctx.close().catch(() => {}), Math.max(0, 7.5 - offset) * 1000);
  };

  // Fade the whole mix (skip / mute); `close` releases the audio device afterwards.
  const stop = (fade = 0.3, close = true) => {
    if (ctx.state === "closed") return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + fade);
    if (close) { clearTimeout(closeTimer); setTimeout(() => ctx.close().catch(() => {}), fade * 1000 + 100); }
  };

  return { ctx, play, stop };
}

// Stereo impulse response: short pre-delay, early reflections, exponential tail. Wide, bright "big room" for the hits.
function impulse(ctx, seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  const pre = Math.floor(ctx.sampleRate * 0.012);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = pre; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - (i - pre) / (len - pre), 3.2);
  }
  return buf;
}
