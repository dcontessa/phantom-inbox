/**
 * Ghoul sound: an original, locally synthesized haunted soundscape built from Web Audio
 * oscillators, filters, noise buffers, delays and a compressor. Nothing is fetched, recorded or
 * sampled, and no microphone is used. The AudioContext is created only inside start(), which the
 * UI calls from a click, so sound never begins without a user gesture.
 *
 * What it plays (all quiet, with silence between events):
 * - a minor-key choir bed that swells and fades away, with gaps of space between swells
 * - breathy wind that slowly rises and falls
 * - at irregular intervals, one call from a rotating bag so repeats are rare:
 *   a rising banshee shriek, a falling banshee shriek, a distant hound howl, distant hound
 *   barks, and a nasal, frazzled cat yowl. Each pans across the stereo field and feeds an echo.
 *
 * Levels: every voice peaks well below 1, everything passes through a compressor, and the master
 * gain is only ever changed with ramps (never jumps), so the volume control cannot cause a spike.
 *
 * Lifecycle rules:
 * - this.ctx is assigned the moment the context exists, so a failure while building the graph
 *   still closes it.
 * - stop() detaches the current context, its timers and its sources before fading it out. A
 *   later start() builds a fresh context, and an old context's pending close can only ever
 *   affect the old context.
 * - If resume() rejects, the controller shuts down and reports it through onError, so the UI
 *   never shows "On" for a context that is not playing.
 * - After stop() or dispose() no timer is left running and every source node has been stopped.
 */

type AudioContextCtor = new () => AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export function isGhoulSoundSupported(): boolean {
  return getAudioContextCtor() !== null;
}

export const CALL_KINDS = ['shriek-rise', 'hound-howl', 'cat-yowl', 'shriek-fall', 'hound-bark'] as const;
export type CallKind = (typeof CALL_KINDS)[number];

export const CALL_LABELS: Record<CallKind, string> = {
  'shriek-rise': 'a rising banshee shriek',
  'shriek-fall': 'a falling banshee shriek',
  'hound-howl': 'a distant hound howling',
  'hound-bark': 'distant hounds barking',
  'cat-yowl': 'a frazzled ghost cat yowling',
};

export const DEFAULT_VOLUME = 0.65;
const GAIN_CEILING = 0.85; // User requested audible howls; the compressor and voice envelopes still limit peaks.
const FADE_IN = 2; // seconds
const FADE_OUT = 0.4; // seconds
const VOLUME_SMOOTHING = 0.08; // time constant for live volume changes
const SUMMON_COOLDOWN_MS = 900;
const MAX_LOG = 100;

/** Map the 0-1 slider to master gain. Monotonic, 0 at 0, capped at GAIN_CEILING. */
export function volumeToGain(volume: number): number {
  const v = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_VOLUME;
  return GAIN_CEILING * Math.pow(v, 1.6);
}

export interface GhoulOptions {
  /** Called when playback cannot continue after start() returned true (for example resume() rejected). */
  onError?: () => void;
  /** Random source in [0, 1). Injectable so tests are deterministic. */
  random?: () => number;
  /** Starting volume in [0, 1]. */
  volume?: number;
}

interface PendingClose {
  timer: ReturnType<typeof setTimeout>;
  finish: () => void;
}

// Minor-key chords (Hz): A minor, D minor, E minor, and an F colour for the dread of a b6.
const CHORDS: readonly (readonly number[])[] = [
  [110, 220, 261.63, 329.63],
  [146.83, 220, 261.63, 349.23],
  [82.41, 164.81, 246.94, 392],
  [87.31, 174.61, 261.63, 349.23],
];

export class GhoulSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private mix: GainNode | null = null;
  private echoIn: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private live = new Set<AudioScheduledSourceNode>();
  private choirTimer: ReturnType<typeof setTimeout> | null = null;
  private eventTimer: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  private volume: number;
  private bag: CallKind[] = [];
  private lastKind: CallKind | null = null;
  private lastSummonAt = -Infinity;
  private readonly log: CallKind[] = [];
  private readonly pending = new Set<PendingClose>();
  private readonly rng: () => number;

  constructor(private readonly options: GhoulOptions = {}) {
    this.rng = options.random ?? Math.random;
    this.volume = options.volume === undefined ? DEFAULT_VOLUME : Math.min(1, Math.max(0, options.volume));
  }

  private readonly onVisibility = () => {
    const ctx = this.ctx;
    if (!ctx || !this.running) return;
    this.kick(ctx, document.hidden ? 'suspend' : 'resume');
  };

  get isRunning(): boolean {
    return this.running;
  }

  get currentVolume(): number {
    return this.volume;
  }

  /** Diagnostics used by tests and by the UI to confirm cleanup. */
  get activeTimerCount(): number {
    return (this.choirTimer !== null ? 1 : 0) + (this.eventTimer !== null ? 1 : 0);
  }

  get liveSourceCount(): number {
    return this.live.size;
  }

  get pendingCloseCount(): number {
    return this.pending.size;
  }

  /** Call types played so far, oldest first (bounded). */
  get callLog(): readonly CallKind[] {
    return this.log;
  }

  /** Start the soundscape. Returns false when Web Audio is unsupported or the graph cannot be built. */
  start(): boolean {
    if (this.running) return true;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return false;
    try {
      const ctx = new Ctor();
      this.ctx = ctx; // assigned immediately: a throw below still closes this context
      this.live = new Set();

      const master = ctx.createGain();
      this.master = master;
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(volumeToGain(this.volume), ctx.currentTime + FADE_IN);
      master.connect(ctx.destination);

      // Everything passes through a compressor so no event can spike
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-26, ctx.currentTime);
      comp.knee.setValueAtTime(18, ctx.currentTime);
      comp.ratio.setValueAtTime(8, ctx.currentTime);
      comp.attack.setValueAtTime(0.012, ctx.currentTime);
      comp.release.setValueAtTime(0.3, ctx.currentTime);
      comp.connect(master);
      const mix = ctx.createGain();
      mix.gain.setValueAtTime(1, ctx.currentTime);
      mix.connect(comp);
      this.mix = mix;

      this.buildEcho(ctx, mix);
      this.noise = this.makeNoise(ctx);
      this.buildWind(ctx, mix);

      this.running = true;
      document.addEventListener('visibilitychange', this.onVisibility);
      this.kick(ctx, document.hidden ? 'suspend' : 'resume');
      if (this.running) {
        this.scheduleChoir(700);
        this.scheduleEvent(3500);
      }
      return this.running;
    } catch {
      this.closeNow();
      return false;
    }
  }

  /** Set the volume (0-1). Takes effect live with a smooth ramp, and applies to the next start too. */
  setVolume(volume: number): void {
    this.volume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_VOLUME;
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.running) return;
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t); // start the ramp from where it is now
      master.gain.setTargetAtTime(volumeToGain(this.volume), t, VOLUME_SMOOTHING);
    } catch {
      /* a failed volume change must never affect play */
    }
  }

  /** Play the next call type right now (rotating, no immediate repeats). Returns null if it cannot. */
  summon(): CallKind | null {
    const ctx = this.ctx;
    if (!ctx || !this.running || ctx.state === 'suspended') return null;
    const now = Date.now();
    if (now - this.lastSummonAt < SUMMON_COOLDOWN_MS) return null;
    this.lastSummonAt = now;
    const kind = this.nextKind();
    this.playCall(kind);
    return kind;
  }

  /** Fade out and release. Safe to call repeatedly; a restarted context is never affected. */
  stop(): void {
    const ctx = this.ctx;
    if (!ctx) {
      this.running = false;
      return;
    }
    const master = this.master;
    const sources = this.live;
    this.detach(); // from here on, this controller no longer owns ctx, timers or sources

    try {
      if (master) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE_OUT);
      }
    } catch {
      /* ignore: we are releasing anyway */
    }

    const entry: PendingClose = {
      timer: setTimeout(() => {
        this.pending.delete(entry);
        entry.finish();
      }, FADE_OUT * 1000 + 30),
      finish: () => this.release(ctx, sources),
    };
    this.pending.add(entry);
  }

  /** Immediate cleanup for unmount: silences and closes everything without waiting for fades. */
  dispose(): void {
    this.closeNow();
    for (const entry of this.pending) {
      clearTimeout(entry.timer);
      entry.finish();
    }
    this.pending.clear();
  }

  // ---- lifecycle internals ----

  /** Remove this controller's ownership of the live context without closing it. */
  private detach(): void {
    this.running = false;
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (this.choirTimer !== null) clearTimeout(this.choirTimer);
    if (this.eventTimer !== null) clearTimeout(this.eventTimer);
    this.choirTimer = null;
    this.eventTimer = null;
    this.ctx = null;
    this.master = null;
    this.mix = null;
    this.echoIn = null;
    this.noise = null;
    this.live = new Set();
  }

  private closeNow(): void {
    const ctx = this.ctx;
    const sources = this.live;
    this.detach();
    if (ctx) this.release(ctx, sources);
  }

  private release(ctx: AudioContext, sources: Set<AudioScheduledSourceNode>): void {
    for (const source of sources) {
      try {
        source.stop();
      } catch {
        /* already stopped */
      }
    }
    sources.clear();
    try {
      void Promise.resolve(ctx.close()).catch(() => undefined);
    } catch {
      /* already closed */
    }
  }

  private kick(ctx: AudioContext, action: 'suspend' | 'resume'): void {
    try {
      void Promise.resolve(ctx[action]()).catch(() => {
        if (action === 'resume') this.fail(ctx);
      });
    } catch {
      if (action === 'resume') this.fail(ctx);
    }
  }

  private fail(ctx: AudioContext): void {
    if (this.ctx !== ctx || !this.running) return; // stale context: ignore
    this.closeNow();
    this.options.onError?.();
  }

  // ---- scheduling ----

  private scheduleChoir(delayMs: number): void {
    this.choirTimer = setTimeout(() => {
      this.choirTimer = null;
      if (!this.running) return;
      const length = this.choirSwell();
      // Silence and space: the next swell comes only after a long quiet gap
      this.scheduleChoir(length * 1000 + 5000 + this.rng() * 8000);
    }, delayMs);
  }

  private scheduleEvent(delayMs: number): void {
    this.eventTimer = setTimeout(() => {
      this.eventTimer = null;
      if (!this.running) return;
      this.playCall(this.nextKind());
      this.scheduleEvent(4500 + this.rng() * 8500); // irregular
    }, delayMs);
  }

  private nextKind(): CallKind {
    if (this.bag.length === 0) {
      const fresh = [...CALL_KINDS];
      for (let i = fresh.length - 1; i > 0; i -= 1) {
        const j = Math.floor(this.rng() * (i + 1));
        [fresh[i], fresh[j]] = [fresh[j] as CallKind, fresh[i] as CallKind];
      }
      // The bag is popped from the end: never start a new bag with the previous call
      if (fresh[fresh.length - 1] === this.lastKind) {
        [fresh[0], fresh[fresh.length - 1]] = [fresh[fresh.length - 1] as CallKind, fresh[0] as CallKind];
      }
      this.bag = fresh;
    }
    const kind = this.bag.pop() as CallKind;
    this.lastKind = kind;
    return kind;
  }

  private playCall(kind: CallKind): void {
    const ctx = this.ctx;
    if (!ctx || !this.mix || ctx.state === 'suspended') return;
    try {
      const t = ctx.currentTime + 0.05;
      switch (kind) {
        case 'shriek-rise':
          this.shriek(ctx, t, true);
          break;
        case 'shriek-fall':
          this.shriek(ctx, t, false);
          break;
        case 'hound-howl':
          this.howl(ctx, t);
          break;
        case 'hound-bark':
          this.barks(ctx, t);
          break;
        case 'cat-yowl':
          this.yowl(ctx, t);
          break;
      }
      this.log.push(kind);
      if (this.log.length > MAX_LOG) this.log.shift();
    } catch {
      /* a failed call must never affect play */
    }
  }

  // ---- graph building blocks ----

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * 2));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /** Two tapped, filtered feedback delays: the distant echoes. */
  private buildEcho(ctx: AudioContext, mix: GainNode): void {
    const input = ctx.createGain();
    input.gain.setValueAtTime(1, ctx.currentTime);
    const delayA = ctx.createDelay(1.5);
    delayA.delayTime.setValueAtTime(0.34, ctx.currentTime);
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.setValueAtTime(1500, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.42, ctx.currentTime);
    const outA = ctx.createGain();
    outA.gain.setValueAtTime(0.5, ctx.currentTime);
    input.connect(delayA);
    delayA.connect(tone);
    tone.connect(feedback);
    feedback.connect(delayA);
    delayA.connect(outA);
    outA.connect(mix);

    const delayB = ctx.createDelay(1.5);
    delayB.delayTime.setValueAtTime(0.67, ctx.currentTime);
    const outB = ctx.createGain();
    outB.gain.setValueAtTime(0.3, ctx.currentTime);
    input.connect(delayB);
    delayB.connect(outB);
    outB.connect(mix);
    this.echoIn = input;
  }

  /** Breathy wind: looped noise through a slowly moving band-pass, level slowly breathing. */
  private buildWind(ctx: AudioContext, mix: GainNode): void {
    if (!this.noise) return;
    const src = ctx.createBufferSource();
    this.track(src);
    src.buffer = this.noise;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(700, ctx.currentTime);
    band.Q.setValueAtTime(0.7, ctx.currentTime);
    const level = ctx.createGain();
    level.gain.setValueAtTime(0.03, ctx.currentTime);
    src.connect(band);
    band.connect(level);
    level.connect(mix);
    src.start();

    const breathe = this.osc('sine', 0.11, ctx.currentTime);
    const breatheDepth = ctx.createGain();
    breatheDepth.gain.setValueAtTime(0.02, ctx.currentTime);
    breathe.connect(breatheDepth);
    breatheDepth.connect(level.gain);

    const sweep = this.osc('sine', 0.065, ctx.currentTime);
    const sweepDepth = ctx.createGain();
    sweepDepth.gain.setValueAtTime(320, ctx.currentTime);
    sweep.connect(sweepDepth);
    sweepDepth.connect(band.frequency);
  }

  private track<T extends AudioScheduledSourceNode>(node: T): T {
    this.live.add(node);
    node.onended = () => {
      this.live.delete(node);
    };
    return node;
  }

  /** Create, track and start an oscillator. Pass `stopAt` for a bounded lifetime. */
  private osc(type: OscillatorType, freq: number, startAt: number, stopAt?: number): OscillatorNode {
    const ctx = this.ctx as AudioContext;
    const node = ctx.createOscillator();
    this.track(node);
    node.type = type;
    node.frequency.setValueAtTime(freq, startAt);
    node.start(startAt);
    if (stopAt !== undefined) node.stop(stopAt);
    return node;
  }

  private noiseBurst(ctx: AudioContext, startAt: number, length: number): AudioBufferSourceNode | null {
    if (!this.noise) return null;
    const src = ctx.createBufferSource();
    this.track(src);
    src.buffer = this.noise;
    src.start(startAt, this.rng() * 1.5, length);
    return src;
  }

  /**
   * Route a voice into the mix with a stereo sweep and an echo send. Returns the node to feed.
   * Panning is skipped on browsers without StereoPannerNode.
   */
  private route(ctx: AudioContext, startAt: number, length: number, panFrom: number, panTo: number, send: number): GainNode {
    const out = ctx.createGain();
    const sendGain = ctx.createGain();
    sendGain.gain.setValueAtTime(send, startAt);
    let tail: AudioNode = out;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(panFrom, startAt);
      panner.pan.linearRampToValueAtTime(panTo, startAt + length);
      out.connect(panner);
      tail = panner;
    }
    tail.connect(this.mix as GainNode);
    tail.connect(sendGain);
    if (this.echoIn) sendGain.connect(this.echoIn);
    return out;
  }

  private vibrato(ctx: AudioContext, rate: number, from: number, to: number, startAt: number, length: number, target: AudioParam[]): void {
    const lfo = this.osc('sine', rate, startAt, startAt + length + 0.2);
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(from, startAt);
    depth.gain.linearRampToValueAtTime(to, startAt + length);
    lfo.connect(depth);
    for (const param of target) depth.connect(param);
  }

  // ---- the voices ----

  /** A choir swell: four detuned voices singing a minor chord, then fading into silence. */
  private choirSwell(): number {
    const ctx = this.ctx;
    if (!ctx || !this.mix || ctx.state === 'suspended') return 4;
    const t = ctx.currentTime + 0.05;
    const length = 8 + this.rng() * 5;
    const chord = CHORDS[Math.floor(this.rng() * CHORDS.length)] as readonly number[];
    chord.forEach((freq, index) => {
      const stop = t + length + 0.3;
      const a = this.osc('sine', freq, t, stop);
      const b = this.osc('triangle', freq * 1.004, t, stop);
      this.vibrato(ctx, 4.8 + index * 0.35, freq * 0.003, freq * 0.009, t, length, [a.frequency, b.frequency]);

      // A vowel-like formant, alternating "ah" and "oo", gives the choir its voice
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(index % 2 === 0 ? 720 : 340, t);
      formant.Q.setValueAtTime(3.5, t);
      const env = ctx.createGain();
      const peak = 0.05 - index * 0.004;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 3.2);
      env.gain.linearRampToValueAtTime(peak * 0.8, t + length - 3.5);
      env.gain.linearRampToValueAtTime(0.0001, t + length);
      a.connect(formant);
      b.connect(formant);
      formant.connect(env);
      const pan = (index - 1.5) * 0.35 + (this.rng() - 0.5) * 0.2;
      const out = this.route(ctx, t, length, pan, -pan, 0.55);
      env.connect(out);
    });
    return length;
  }

  /** Banshee shriek: a gliding, vibrato-wavering, two-formant wail with breath. */
  private shriek(ctx: AudioContext, t: number, rising: boolean): void {
    const r = this.rng();
    const length = rising ? 2.4 : 3;
    const f0 = rising ? 430 + r * 60 : 1350 + r * 150;
    const f1 = rising ? 1250 + r * 150 : 360 + r * 60;
    const stop = t + length + 0.2;

    const body = ctx.createGain();
    const oscs = [this.osc('sawtooth', f0, t, stop), this.osc('sawtooth', f0 * 1.012, t, stop)];
    for (const o of oscs) {
      o.frequency.exponentialRampToValueAtTime(f1, t + length);
      o.connect(body);
    }
    this.vibrato(ctx, 6.2, 6, 40, t, length, oscs.map((o) => o.frequency));

    const ee = ctx.createBiquadFilter();
    ee.type = 'bandpass';
    ee.frequency.setValueAtTime(rising ? 900 : 1500, t);
    ee.frequency.exponentialRampToValueAtTime(rising ? 1500 : 800, t + length);
    ee.Q.setValueAtTime(5, t);
    const high = ctx.createBiquadFilter();
    high.type = 'bandpass';
    high.frequency.setValueAtTime(2400, t);
    high.Q.setValueAtTime(8, t);
    const eeGain = ctx.createGain();
    eeGain.gain.setValueAtTime(0.7, t);
    const highGain = ctx.createGain();
    highGain.gain.setValueAtTime(0.4, t);
    body.connect(ee);
    body.connect(high);
    ee.connect(eeGain);
    high.connect(highGain);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.2, t + (rising ? 0.5 : 0.25));
    env.gain.linearRampToValueAtTime(0.15, t + length * 0.7);
    env.gain.linearRampToValueAtTime(0.0001, t + length);
    eeGain.connect(env);
    highGain.connect(env);

    const breath = this.noiseBurst(ctx, t, length);
    if (breath) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3200, t);
      bp.Q.setValueAtTime(0.8, t);
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.12, t);
      breath.connect(bp);
      bp.connect(breathGain);
      breathGain.connect(env);
    }
    env.connect(this.route(ctx, t, length, rising ? -0.7 : 0.7, rising ? 0.6 : -0.6, 0.55));
  }

  /** Distant hound howl: a long "oo" that climbs, wavers and sags, mostly echo. */
  private howl(ctx: AudioContext, t: number): void {
    const r = this.rng();
    const length = 4.6;
    const base = 280 + r * 60;
    const stop = t + length + 0.2;
    const body = ctx.createGain();
    const main = this.osc('sine', base, t, stop);
    const over = this.osc('triangle', base * 2, t, stop);
    for (const o of [main, over]) {
      o.frequency.linearRampToValueAtTime(base * 1.55, t + 1.2);
      o.frequency.linearRampToValueAtTime(base * 1.5, t + 2.6);
      o.frequency.linearRampToValueAtTime(base * 1.05, t + length);
    }
    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.3, t);
    main.connect(body);
    over.connect(overGain);
    overGain.connect(body);
    this.vibrato(ctx, 5.5, 3, 9, t, length, [main.frequency, over.frequency]);

    const oo = ctx.createBiquadFilter();
    oo.type = 'bandpass';
    oo.frequency.setValueAtTime(520, t);
    oo.Q.setValueAtTime(3, t);
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.setValueAtTime(1400, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.14, t + 0.8);
    env.gain.linearRampToValueAtTime(0.1, t + length - 1.2);
    env.gain.linearRampToValueAtTime(0.0001, t + length);
    body.connect(oo);
    oo.connect(soft);
    soft.connect(env);
    const side = r < 0.5 ? -0.7 : 0.7;
    env.connect(this.route(ctx, t, length, side, side * 0.6, 0.85));
  }

  /** Two or three distant hound barks. */
  private barks(ctx: AudioContext, t: number): void {
    const count = 2 + Math.floor(this.rng() * 2);
    const side = this.rng() < 0.5 ? -0.6 : 0.6;
    for (let i = 0; i < count; i += 1) {
      const at = t + i * (0.42 + this.rng() * 0.1);
      const o = this.osc('sawtooth', 190, at, at + 0.3);
      o.frequency.exponentialRampToValueAtTime(105, at + 0.16);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(750, at);
      bp.Q.setValueAtTime(2, at);
      const soft = ctx.createBiquadFilter();
      soft.type = 'lowpass';
      soft.frequency.setValueAtTime(1100, at);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, at);
      env.gain.linearRampToValueAtTime(0.16, at + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
      o.connect(bp);
      bp.connect(soft);
      soft.connect(env);
      const click = this.noiseBurst(ctx, at, 0.08);
      if (click) {
        const clickGain = ctx.createGain();
        clickGain.gain.setValueAtTime(0.05, at);
        click.connect(clickGain);
        clickGain.connect(env);
      }
      env.connect(this.route(ctx, at, 0.3, side, side, 0.9));
    }
  }

  /** Frazzled ghost cat: a nasal, jittery yowl with a gritty, fast-fluttering edge. */
  private yowl(ctx: AudioContext, t: number): void {
    const length = 1.5;
    const stop = t + length + 0.2;
    const o = this.osc('square', 480, t, stop);
    o.frequency.linearRampToValueAtTime(560, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(920, t + 0.7);
    o.frequency.exponentialRampToValueAtTime(560, t + length);
    this.vibrato(ctx, 11, 20, 45, t, length, [o.frequency]);

    const nasal = ctx.createBiquadFilter();
    nasal.type = 'bandpass';
    nasal.frequency.setValueAtTime(1150, t);
    nasal.Q.setValueAtTime(7, t);
    const edge = ctx.createBiquadFilter();
    edge.type = 'bandpass';
    edge.frequency.setValueAtTime(2400, t);
    edge.Q.setValueAtTime(4, t);
    const edgeGain = ctx.createGain();
    edgeGain.gain.setValueAtTime(0.5, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.15, t + 0.08);
    env.gain.linearRampToValueAtTime(0.1, t + length * 0.6);
    env.gain.linearRampToValueAtTime(0.0001, t + length);
    o.connect(nasal);
    o.connect(edge);
    nasal.connect(env);
    edge.connect(edgeGain);
    edgeGain.connect(env);

    // Frazzled grit: noise whose level flutters quickly
    const grit = this.noiseBurst(ctx, t, length);
    if (grit) {
      const gritBand = ctx.createBiquadFilter();
      gritBand.type = 'bandpass';
      gritBand.frequency.setValueAtTime(2600, t);
      const gritGain = ctx.createGain();
      gritGain.gain.setValueAtTime(0.06, t);
      const flutter = this.osc('sine', 26, t, stop);
      const flutterDepth = ctx.createGain();
      flutterDepth.gain.setValueAtTime(0.05, t);
      flutter.connect(flutterDepth);
      flutterDepth.connect(gritGain.gain);
      grit.connect(gritBand);
      gritBand.connect(gritGain);
      gritGain.connect(env);
    }
    const from = this.rng() < 0.5 ? -0.8 : 0.8;
    env.connect(this.route(ctx, t, length, from, -from, 0.45));
  }
}
