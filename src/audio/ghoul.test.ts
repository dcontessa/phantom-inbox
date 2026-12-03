import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeAudioContext, installFakeAudio, removeAudio, setDocumentHidden, type FakeNode } from '../test/fakeAudio';
import { CALL_KINDS, DEFAULT_VOLUME, GhoulSound, isGhoulSoundSupported, volumeToGain, type CallKind } from './ghoul';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A deterministic random source that cycles through varied values. */
function cycling(...values: number[]) {
  let i = 0;
  return () => values[i++ % values.length] as number;
}

/** The approved master gain ceiling (user-requested louder setting); the compressor still limits peaks. */
const MASTER_CEILING = 0.85;
/** No individual voice envelope may exceed this. */
const VOICE_CEILING = 0.25;

const VARIED = [0.13, 0.82, 0.41, 0.67, 0.29, 0.94, 0.55, 0.07, 0.76, 0.36];

beforeEach(() => {
  installFakeAudio();
  setDocumentHidden(false);
});

afterEach(() => {
  // Restore spies first: a setTimeout spy made under fake timers must be undone while they are still installed
  vi.restoreAllMocks();
  vi.useRealTimers();
  removeAudio();
  setDocumentHidden(false);
});

/** Start a sound and return its single fake context. */
function started(options: ConstructorParameters<typeof GhoulSound>[0] = {}) {
  const sound = new GhoulSound({ random: cycling(...VARIED), ...options });
  expect(sound.start()).toBe(true);
  const ctx = FakeAudioContext.instances[0] as FakeAudioContext;
  return { sound, ctx };
}

/** Summon `kind` by cycling the bag, returning the nodes it created. */
function summonOne(sound: GhoulSound, ctx: FakeAudioContext): { kind: CallKind; nodes: FakeNode[] } {
  vi.setSystemTime(Date.now() + 1000); // clear the summon cooldown without firing the schedulers
  const before = ctx.nodes.length;
  const kind = sound.summon();
  expect(kind).not.toBeNull();
  return { kind: kind as CallKind, nodes: ctx.nodes.slice(before) };
}

describe('volumeToGain', () => {
  it('is 0 at 0, monotonic, and capped well below full scale', () => {
    expect(volumeToGain(0)).toBe(0);
    let prev = -1;
    for (let v = 0; v <= 1.0001; v += 0.05) {
      const g = volumeToGain(v);
      expect(g).toBeGreaterThanOrEqual(prev);
      prev = g;
    }
    expect(volumeToGain(1)).toBeLessThanOrEqual(MASTER_CEILING);
    expect(volumeToGain(1)).toBeLessThan(1); // never full scale
    expect(volumeToGain(DEFAULT_VOLUME)).toBeGreaterThan(0.1);
    expect(volumeToGain(DEFAULT_VOLUME)).toBeLessThan(volumeToGain(1));
  });

  it('clamps out-of-range and non-finite input', () => {
    expect(volumeToGain(5)).toBe(volumeToGain(1));
    expect(volumeToGain(-3)).toBe(0);
    expect(volumeToGain(Number.NaN)).toBe(volumeToGain(DEFAULT_VOLUME));
  });
});

describe('GhoulSound start and support', () => {
  it('defaults to 65 percent and creates no AudioContext until start() is called', () => {
    const sound = new GhoulSound();
    expect(sound.currentVolume).toBe(0.65);
    expect(DEFAULT_VOLUME).toBe(0.65);
    expect(FakeAudioContext.instances).toHaveLength(0);
    expect(isGhoulSoundSupported()).toBe(true);
  });

  it('reports unsupported browsers without throwing', () => {
    removeAudio();
    const sound = new GhoulSound();
    expect(isGhoulSoundSupported()).toBe(false);
    expect(sound.start()).toBe(false);
    expect(sound.isRunning).toBe(false);
  });

  it('fades in to the chosen volume rather than starting at full level', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started({ volume: 0.5 });
    const master = ctx.master;
    expect(master.gain.setValueAtTime).toHaveBeenCalledWith(0, 0);
    const [target, when] = master.gain.linearRampToValueAtTime.mock.calls[0] as unknown as [number, number];
    expect(target).toBeCloseTo(volumeToGain(0.5));
    expect(when).toBeGreaterThan(1); // a slow fade, not a jump
    sound.dispose();
  });

  it('routes every voice through a compressor into the master gain', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    const compressor = ctx.nodes.find((n) => n.kind === 'compressor') as FakeNode;
    expect(compressor).toBeDefined();
    expect(compressor.connect).toHaveBeenCalledWith(ctx.master);
    expect(ctx.master.connect).toHaveBeenCalledWith(ctx.destination);
    sound.dispose();
  });

  it('builds a wind bed from a noise buffer and breathing modulation', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    const wind = ctx.nodes.find((n) => n.kind === 'buffer-source') as FakeNode;
    expect(wind.loop).toBe(true);
    expect(wind.start).toHaveBeenCalled();
    sound.dispose();
  });

  it('closes the context if building the graph throws (ctx is assigned immediately)', () => {
    FakeAudioContext.behavior.failGraph = true;
    const sound = new GhoulSound();
    expect(sound.start()).toBe(false);
    expect(sound.isRunning).toBe(false);
    expect(FakeAudioContext.instances).toHaveLength(1);
    const ctx = FakeAudioContext.instances[0]!;
    expect(ctx.close).toHaveBeenCalledTimes(1);
    // The wind noise source was built before the failure and must have been stopped
    expect(ctx.sources.length).toBeGreaterThan(0);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
  });
});

describe('volume control', () => {
  it('changes the master gain live with a smooth ramp, never a jump', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    const gain = ctx.master.gain;
    gain.value = volumeToGain(DEFAULT_VOLUME); // fade-in has settled
    gain.setValueAtTime.mockClear();
    gain.setTargetAtTime.mockClear();

    sound.setVolume(0.8);
    expect(sound.currentVolume).toBe(0.8);
    expect(gain.cancelScheduledValues).toHaveBeenCalled();
    // starts from the current level, then eases toward the target
    expect(gain.setValueAtTime).toHaveBeenCalledWith(volumeToGain(DEFAULT_VOLUME), 0);
    const [target, , smoothing] = gain.setTargetAtTime.mock.calls[0] as unknown as [number, number, number];
    expect(target).toBeCloseTo(volumeToGain(0.8));
    expect(smoothing).toBeGreaterThan(0.02);
    expect(gain.value).toBeCloseTo(volumeToGain(0.8));

    sound.setVolume(0);
    expect(gain.value).toBe(0);
    sound.setVolume(1);
    expect(gain.value).toBeLessThanOrEqual(MASTER_CEILING);
    sound.dispose();
  });

  it('clamps bad values and never exceeds the gain ceiling', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    sound.setVolume(9);
    expect(sound.currentVolume).toBe(1);
    expect(ctx.master.gain.value).toBeLessThanOrEqual(MASTER_CEILING);
    sound.setVolume(-1);
    expect(sound.currentVolume).toBe(0);
    expect(ctx.master.gain.value).toBe(0);
    sound.setVolume(Number.NaN);
    expect(sound.currentVolume).toBe(DEFAULT_VOLUME);
    sound.dispose();
  });

  it('remembers a volume set before start', () => {
    vi.useFakeTimers();
    const sound = new GhoulSound();
    sound.setVolume(0.6);
    sound.start();
    const ctx = FakeAudioContext.instances[0]!;
    expect(ctx.master.gain.linearRampToValueAtTime.mock.calls[0]![0]).toBeCloseTo(volumeToGain(0.6));
    sound.dispose();
  });

  it('ignores setVolume after stop without touching a released context', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    sound.stop();
    ctx.master.gain.setTargetAtTime.mockClear();
    sound.setVolume(0.9);
    expect(ctx.master.gain.setTargetAtTime).not.toHaveBeenCalled();
    expect(sound.currentVolume).toBe(0.9); // applies on the next start
  });
});

describe('varied soundscape', () => {
  it('plays the choir in a minor key and leaves long silences between swells', () => {
    vi.useFakeTimers();
    const delays: number[] = [];
    const realSetTimeout = globalThis.setTimeout;
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      delays.push(ms ?? 0);
      return realSetTimeout(fn, ms);
    }) as typeof setTimeout);

    const { sound, ctx } = started();
    vi.advanceTimersByTime(1000); // first swell
    // Chord tones the choir may use (A minor, D minor, E minor, and an F colour)
    const allowed = [110, 220, 261.63, 329.63, 146.83, 349.23, 82.41, 164.81, 246.94, 392, 87.31, 174.61];
    const pitches = ctx.nodes
      .filter((n) => n.kind === 'oscillator' && (n.type === 'sine' || n.type === 'triangle'))
      .flatMap((n) => n.frequency.setValueAtTime.mock.calls.map((c) => c[0] as number))
      .filter((hz) => hz >= 60); // skip the slow modulation oscillators
    expect(pitches.length).toBeGreaterThanOrEqual(8); // four voices, each a sine plus a detuned triangle
    for (const hz of pitches) {
      expect(allowed.some((tone) => Math.abs(hz - tone) / tone < 0.006)).toBe(true); // triangles sit 0.4% sharp
    }
    expect(new Set(pitches.map((hz) => Math.round(hz))).size).toBeGreaterThanOrEqual(3);
    // After a swell of 8+ seconds comes at least 5 more seconds of silence before the next
    expect(delays.some((ms) => ms >= 13000)).toBe(true);
    sound.dispose();
  });

  it('rotates through all five call types before repeating, never twice in a row', () => {
    vi.useFakeTimers();
    const { sound } = started();
    vi.advanceTimersByTime(120_000);
    const log = sound.callLog;
    expect(log.length).toBeGreaterThanOrEqual(8);
    expect([...log.slice(0, 5)].sort()).toEqual([...CALL_KINDS].sort());
    for (let i = 1; i < log.length; i += 1) expect(log[i]).not.toBe(log[i - 1]);
    sound.dispose();
  });

  it('schedules calls at irregular intervals', () => {
    vi.useFakeTimers();
    const delays: number[] = [];
    const realSetTimeout = globalThis.setTimeout;
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      delays.push(ms ?? 0);
      return realSetTimeout(fn, ms);
    }) as typeof setTimeout);
    const { sound } = started();
    vi.advanceTimersByTime(90_000);
    // Call timers: first at 3500ms, then each between 4.5s and 13s
    const callDelays = delays.filter((ms) => ms >= 4500 && ms <= 13000);
    expect(new Set(callDelays.map((ms) => Math.round(ms))).size).toBeGreaterThanOrEqual(3);
    sound.dispose();
  });

  it('gives each call type a distinct synthesized shape', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    const seen = new Map<CallKind, FakeNode[]>();
    for (let i = 0; i < CALL_KINDS.length; i += 1) {
      const { kind, nodes } = summonOne(sound, ctx);
      seen.set(kind, nodes);
    }
    expect([...seen.keys()].sort()).toEqual([...CALL_KINDS].sort());

    const oscs = (kind: CallKind, type: string) =>
      (seen.get(kind) as FakeNode[]).filter((n) => n.kind === 'oscillator' && n.type === type);
    const glide = (n: FakeNode) => ({
      from: n.frequency.setValueAtTime.mock.calls[0]![0] as number,
      to: n.frequency.exponentialRampToValueAtTime.mock.calls[0]![0] as number,
    });

    const rise = glide(oscs('shriek-rise', 'sawtooth')[0]!);
    const fall = glide(oscs('shriek-fall', 'sawtooth')[0]!);
    expect(rise.to).toBeGreaterThan(rise.from * 2); // climbs
    expect(fall.to).toBeLessThan(fall.from / 2); // plunges

    // Banshee voices are doubled and detuned for a wavering, choral wail
    expect(oscs('shriek-rise', 'sawtooth').length).toBeGreaterThanOrEqual(2);

    // The howl is soft sine/triangle with no harsh waveforms; the cat is a square wave
    expect(oscs('hound-howl', 'sawtooth')).toHaveLength(0);
    expect(oscs('hound-howl', 'sine').length).toBeGreaterThan(0);
    expect(oscs('cat-yowl', 'square')).toHaveLength(1);

    // Barks are several short sawtooth hits
    const barks = oscs('hound-bark', 'sawtooth');
    expect(barks.length).toBeGreaterThanOrEqual(2);
    for (const bark of barks) {
      const [start] = bark.start.mock.calls[0] as [number];
      const [stop] = bark.stop.mock.calls[0] as [number];
      expect(stop - start).toBeLessThan(0.5);
    }
    sound.dispose();
  });

  it('keeps every voice well below the master ceiling, and the master within it', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    for (let i = 0; i < 10; i += 1) summonOne(sound, ctx);
    vi.advanceTimersByTime(30_000);
    const master = ctx.master;
    // Gains wired to an AudioParam are modulation depths (for example 40 Hz of vibrato), not audio levels
    const drivesParam = (n: FakeNode) => n.connect.mock.calls.some((c) => typeof (c[0] as { setValueAtTime?: unknown })?.setValueAtTime === 'function');
    for (const node of ctx.nodes.filter((n) => n.kind === 'gain' && !drivesParam(n))) {
      const ceiling = node === master ? MASTER_CEILING : VOICE_CEILING;
      for (const [target] of [...node.gain.linearRampToValueAtTime.mock.calls, ...node.gain.exponentialRampToValueAtTime.mock.calls]) {
        expect(target as number).toBeLessThanOrEqual(ceiling);
      }
    }
    sound.dispose();
  });

  it('varies the stereo position across calls and feeds the echo bus', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    for (let i = 0; i < CALL_KINDS.length * 2; i += 1) summonOne(sound, ctx);
    const pans = ctx.nodes
      .filter((n) => n.kind === 'panner')
      .map((n) => n.pan.setValueAtTime.mock.calls[0]![0] as number);
    expect(pans.some((p) => p < -0.3)).toBe(true);
    expect(pans.some((p) => p > 0.3)).toBe(true);
    // Two delay taps (0.34s and 0.67s) with a feedback loop below 1
    const delays = ctx.nodes.filter((n) => n.kind === 'delay').map((n) => n.delayTime.value);
    expect(delays.sort()).toEqual([0.34, 0.67]);
    const echoed = ctx.nodes.some((n) => n.kind === 'gain' && n.connect.mock.calls.some((c) => (c[0] as FakeNode)?.kind === 'delay'));
    expect(echoed).toBe(true);
    sound.dispose();
  });

  it('still works on browsers without StereoPannerNode', () => {
    vi.useFakeTimers();
    FakeAudioContext.behavior.noPanner = true;
    const { sound, ctx } = started();
    expect(summonOne(sound, ctx).nodes.length).toBeGreaterThan(0);
    expect(ctx.nodes.filter((n) => n.kind === 'panner')).toHaveLength(0);
    sound.dispose();
  });
});

describe('summon', () => {
  it('plays immediately, rotating call types, with a short cooldown', () => {
    vi.useFakeTimers();
    const { sound } = started();
    const first = sound.summon();
    expect(first).not.toBeNull();
    expect(sound.summon()).toBeNull(); // too soon: no stacking of rapid presses
    vi.advanceTimersByTime(1000);
    const second = sound.summon();
    expect(second).not.toBeNull();
    expect(second).not.toBe(first);
    expect(sound.callLog).toEqual([first, second]);
    sound.dispose();
  });

  it('does nothing when stopped, never started, or the context is suspended', () => {
    vi.useFakeTimers();
    const idle = new GhoulSound();
    expect(idle.summon()).toBeNull();

    const { sound, ctx } = started();
    ctx.state = 'suspended';
    vi.advanceTimersByTime(1000);
    expect(sound.summon()).toBeNull();
    ctx.state = 'running';
    sound.stop();
    expect(sound.summon()).toBeNull();
  });
});

describe('lifecycle and cleanup', () => {
  it('fades out then closes on stop, and repeated stop is harmless', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    sound.stop();
    sound.stop();
    expect(sound.isRunning).toBe(false);
    expect(ctx.close).not.toHaveBeenCalled(); // still fading
    expect(ctx.master.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0, expect.any(Number));
    vi.advanceTimersByTime(600);
    expect(ctx.close).toHaveBeenCalledTimes(1);
  });

  it('leaves no timers and no running sources after mute, even mid-call', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    for (let i = 0; i < 4; i += 1) summonOne(sound, ctx);
    vi.advanceTimersByTime(20_000); // let both schedulers run for a while
    expect(sound.activeTimerCount).toBe(2);
    expect(sound.liveSourceCount).toBeGreaterThan(0);

    sound.stop();
    expect(sound.activeTimerCount).toBe(0);
    expect(sound.liveSourceCount).toBe(0);
    vi.advanceTimersByTime(600); // fade-out completes
    expect(vi.getTimerCount()).toBe(0);
    expect(sound.pendingCloseCount).toBe(0);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
    expect(ctx.close).toHaveBeenCalledTimes(1);
    // Time passing afterwards produces no new calls
    const calls = sound.callLog.length;
    vi.advanceTimersByTime(120_000);
    expect(sound.callLog.length).toBe(calls);
  });

  it('dispose leaves no timers or sources, including a context still fading out', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    for (let i = 0; i < 3; i += 1) summonOne(sound, ctx);
    sound.stop();
    sound.dispose();
    expect(vi.getTimerCount()).toBe(0);
    expect(sound.activeTimerCount).toBe(0);
    expect(sound.pendingCloseCount).toBe(0);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
    expect(ctx.close).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5000);
    expect(ctx.close).toHaveBeenCalledTimes(1); // the pending timer was cancelled
  });

  it('dispose while running leaves nothing behind', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    vi.advanceTimersByTime(8000);
    sound.dispose();
    expect(vi.getTimerCount()).toBe(0);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
    expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(sound.isRunning).toBe(false);
  });

  it('an old close timer can never tear down a restarted context', () => {
    vi.useFakeTimers();
    const sound = new GhoulSound({ random: cycling(...VARIED) });
    sound.start();
    sound.stop();
    sound.stop();
    expect(sound.start()).toBe(true); // restart before the old fade finishes
    expect(FakeAudioContext.instances).toHaveLength(2);
    const [oldCtx, newCtx] = FakeAudioContext.instances as [FakeAudioContext, FakeAudioContext];
    vi.advanceTimersByTime(600);
    expect(oldCtx.close).toHaveBeenCalledTimes(1);
    expect(newCtx.close).not.toHaveBeenCalled();
    expect(sound.isRunning).toBe(true);
    expect(sound.activeTimerCount).toBe(2); // the new context keeps its own schedulers
    expect(newCtx.cleanedSources).toHaveLength(0);
    sound.dispose();
    expect(newCtx.close).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('suspends when the page is hidden and resumes when visible', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    ctx.resume.mockClear();
    setDocumentHidden(true);
    expect(ctx.suspend).toHaveBeenCalled();
    setDocumentHidden(false);
    expect(ctx.resume).toHaveBeenCalled();
    sound.dispose();
  });

  it('does not start a call while the context is suspended', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    setDocumentHidden(true);
    ctx.state = 'suspended';
    vi.advanceTimersByTime(60_000);
    expect(sound.callLog).toHaveLength(0);
    sound.dispose();
  });

  it('stops listening for visibility changes after stop', () => {
    vi.useFakeTimers();
    const { sound, ctx } = started();
    sound.stop();
    ctx.suspend.mockClear();
    setDocumentHidden(true);
    expect(ctx.suspend).not.toHaveBeenCalled();
  });

  it('shuts down and reports an error when resume() is rejected', async () => {
    FakeAudioContext.behavior.rejectResume = true;
    const onError = vi.fn();
    const sound = new GhoulSound({ onError });
    expect(sound.start()).toBe(true); // the rejection arrives asynchronously
    await flush();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(sound.isRunning).toBe(false);
    const ctx = FakeAudioContext.instances[0]!;
    expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(sound.activeTimerCount).toBe(0);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
  });

  it('ignores a late resume rejection from a context that was already stopped', async () => {
    FakeAudioContext.behavior.rejectResume = true;
    const onError = vi.fn();
    const sound = new GhoulSound({ onError });
    sound.start();
    sound.dispose(); // before the rejection is processed
    await flush();
    expect(onError).not.toHaveBeenCalled();
  });
});
