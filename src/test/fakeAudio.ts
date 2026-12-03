import { vi } from 'vitest';

/** An AudioParam stand-in. Scheduling calls also update `value`, so tests can read the result. */
export function fakeParam(initial = 0) {
  const param = {
    value: initial,
    setValueAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    linearRampToValueAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    exponentialRampToValueAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    setTargetAtTime: vi.fn((v: number) => {
      param.value = v;
    }),
    cancelScheduledValues: vi.fn(),
  };
  return param;
}

export type FakeParam = ReturnType<typeof fakeParam>;

export interface FakeNode {
  kind: string;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  onended: (() => void) | null;
  type: string;
  loop: boolean;
  buffer: unknown;
  frequency: FakeParam;
  gain: FakeParam;
  Q: FakeParam;
  pan: FakeParam;
  delayTime: FakeParam;
  threshold: FakeParam;
  knee: FakeParam;
  ratio: FakeParam;
  attack: FakeParam;
  release: FakeParam;
}

function fakeNode(kind: string): FakeNode {
  return {
    kind,
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    onended: null,
    type: '',
    loop: false,
    buffer: null,
    frequency: fakeParam(),
    gain: fakeParam(1),
    Q: fakeParam(),
    pan: fakeParam(),
    delayTime: fakeParam(),
    threshold: fakeParam(),
    knee: fakeParam(),
    ratio: fakeParam(),
    attack: fakeParam(),
    release: fakeParam(),
  };
}

export interface FakeBehavior {
  /** Make createOscillator throw, to simulate a failure while building the graph. */
  failGraph?: boolean;
  /** Make resume() reject. */
  rejectResume?: boolean;
  /** Simulate a browser without StereoPannerNode. */
  noPanner?: boolean;
}

export class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  static behavior: FakeBehavior = {};

  state: 'running' | 'suspended' | 'closed' = 'running';
  currentTime = 0;
  sampleRate = 8000;
  destination = { kind: 'destination' };
  /** Every node created, in order. */
  nodes: FakeNode[] = [];

  close = vi.fn(() => {
    this.state = 'closed';
    return Promise.resolve();
  });
  suspend = vi.fn(() => {
    this.state = 'suspended';
    return Promise.resolve();
  });
  resume = vi.fn(() => {
    if (FakeAudioContext.behavior.rejectResume) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
    this.state = 'running';
    return Promise.resolve();
  });

  private make(kind: string): FakeNode {
    const node = fakeNode(kind);
    this.nodes.push(node);
    return node;
  }

  createGain = vi.fn(() => this.make('gain'));
  createBiquadFilter = vi.fn(() => this.make('filter'));
  createDynamicsCompressor = vi.fn(() => this.make('compressor'));
  createDelay = vi.fn(() => this.make('delay'));
  createBufferSource = vi.fn(() => this.make('buffer-source'));
  createOscillator = vi.fn(() => {
    if (FakeAudioContext.behavior.failGraph) throw new Error('graph failed');
    return this.make('oscillator');
  });
  createBuffer = vi.fn((_channels: number, length: number) => ({
    length,
    getChannelData: () => new Float32Array(length),
  }));
  createStereoPanner = vi.fn(() => this.make('panner'));

  constructor() {
    if (FakeAudioContext.behavior.noPanner) {
      (this as unknown as { createStereoPanner?: unknown }).createStereoPanner = undefined;
    }
    FakeAudioContext.instances.push(this);
  }

  /** The master gain: the gain node wired straight to the destination. */
  get master(): FakeNode {
    const node = this.nodes.find((n) => n.kind === 'gain' && n.connect.mock.calls.some((c) => c[0] === this.destination));
    if (!node) throw new Error('master gain not found');
    return node;
  }

  /** Oscillators and buffer sources: everything that must be stopped on cleanup. */
  get sources(): FakeNode[] {
    return this.nodes.filter((n) => n.kind === 'oscillator' || n.kind === 'buffer-source');
  }

  /** Sources that were told to stop with no argument, which is what cleanup does. */
  get cleanedSources(): FakeNode[] {
    return this.sources.filter((n) => n.stop.mock.calls.some((args) => args.length === 0));
  }

  static reset(): void {
    FakeAudioContext.instances = [];
    FakeAudioContext.behavior = {};
  }
}

export function installFakeAudio(): void {
  FakeAudioContext.reset();
  Object.defineProperty(window, 'AudioContext', { configurable: true, writable: true, value: FakeAudioContext });
}

export function removeAudio(): void {
  Object.defineProperty(window, 'AudioContext', { configurable: true, writable: true, value: undefined });
  Object.defineProperty(window, 'webkitAudioContext', { configurable: true, writable: true, value: undefined });
}

export function setDocumentHidden(hidden: boolean): void {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event('visibilitychange'));
}
