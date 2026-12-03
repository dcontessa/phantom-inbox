import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { DEFAULT_VOLUME, volumeToGain } from './audio/ghoul';
import { FakeAudioContext, installFakeAudio, removeAudio, setDocumentHidden } from './test/fakeAudio';

function mockReducedMotion(reduce: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: reduce && query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    }),
  });
}

const root = () => document.querySelector('.app') as HTMLElement;
const soundButton = () => screen.getByRole('button', { name: 'Ghoul sound' });
const motionButton = () => screen.getByRole('button', { name: 'Haunting motion' });
const slider = () => screen.getByRole('slider', { name: 'Ghoul volume' });
const summonButton = () => screen.queryByRole('button', { name: /Summon a scare/ });

beforeEach(() => {
  installFakeAudio();
  setDocumentHidden(false);
});

afterEach(() => {
  vi.useRealTimers();
  removeAudio();
  // @ts-expect-error remove the mock so other tests see jsdom's default
  delete window.matchMedia;
  setDocumentHidden(false);
});

describe('haunted stage', () => {
  it('uses the world backdrop and keeps decorative layers hidden, inert and unfocusable', () => {
    render(<App />);
    const back = screen.getByTestId('haunt-back');
    const front = screen.getByTestId('haunt-front');
    for (const layer of [back, front]) {
      expect(layer).toHaveAttribute('aria-hidden', 'true');
      expect(layer.querySelector('button, a, input, [tabindex]')).toBeNull();
      for (const img of Array.from(layer.querySelectorAll('img'))) expect(img).toHaveAttribute('alt', '');
    }
    expect(back.querySelector('.world')).toHaveStyle({ backgroundImage: expect.stringContaining('haunted-office-world.png') });
    expect(front.querySelector('.dragon img')).toHaveAttribute('src', expect.stringContaining('broom-dragon.png'));
  });

  it('shows the crew artwork prominently in the inbox rail', () => {
    render(<App />);
    expect(screen.getByRole('img', { name: /skeleton in a tie/i })).toHaveAttribute(
      'src',
      expect.stringContaining('haunted-office-crew.png'),
    );
  });
});

describe('haunting motion toggle', () => {
  it('is on by default and toggles independently', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(root()).toHaveAttribute('data-motion', 'on');
    expect(motionButton()).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Haunting: On')).toBeInTheDocument();
    await user.click(motionButton());
    expect(root()).toHaveAttribute('data-motion', 'off');
    expect(motionButton()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Haunting: Off')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Haunting motion off');
    expect(FakeAudioContext.instances).toHaveLength(0); // motion never starts sound
  });

  it('starts still when the OS asks for reduced motion, and the player can opt in', async () => {
    mockReducedMotion(true);
    const user = userEvent.setup();
    render(<App />);
    expect(root()).toHaveAttribute('data-motion', 'off');
    expect(motionButton()).toHaveAttribute('aria-pressed', 'false');
    await user.click(motionButton());
    expect(root()).toHaveAttribute('data-motion', 'on');
  });

  it('keeps the training usable with motion off', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(motionButton());
    await user.click(screen.getByRole('button', { name: 'Inspect sender' }));
    expect(screen.getByRole('dialog', { name: 'Sender check' })).toBeInTheDocument();
  });
});

describe('ghoul sound toggle', () => {
  it('is off by default and creates no AudioContext until clicked', () => {
    render(<App />);
    expect(soundButton()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Ghoul sound: Off')).toBeInTheDocument();
    expect(FakeAudioContext.instances).toHaveLength(0);
  });

  it('starts only after a click, stops on the second click, and works independently of motion', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);
    await user.click(soundButton());
    expect(FakeAudioContext.instances).toHaveLength(1);
    expect(soundButton()).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Ghoul sound: On')).toBeInTheDocument();
    expect(motionButton()).toHaveAttribute('aria-pressed', 'true'); // untouched

    await user.click(motionButton()); // motion off must not stop sound
    expect(soundButton()).toHaveAttribute('aria-pressed', 'true');
    expect(FakeAudioContext.instances[0]!.close).not.toHaveBeenCalled();

    await user.click(soundButton());
    expect(soundButton()).toHaveAttribute('aria-pressed', 'false');
    vi.advanceTimersByTime(600);
    expect(FakeAudioContext.instances[0]!.close).toHaveBeenCalledTimes(1);
  });

  it('suspends when the page is hidden', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(soundButton());
    const ctx = FakeAudioContext.instances[0]!;
    setDocumentHidden(true);
    expect(ctx.suspend).toHaveBeenCalled();
    unmount();
  });

  it('releases the audio context when the app unmounts while sound is on', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(soundButton());
    const ctx = FakeAudioContext.instances[0]!;
    expect(ctx.close).not.toHaveBeenCalled();
    unmount();
    expect(ctx.close).toHaveBeenCalledTimes(1);
  });

  it('says so and stays off when Web Audio is unsupported, without breaking the app', async () => {
    removeAudio();
    const user = userEvent.setup();
    render(<App />);
    await user.click(soundButton());
    expect(soundButton()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('note')).toHaveTextContent(/isn’t available/);
    await user.click(screen.getByRole('button', { name: 'Inspect sender' }));
    expect(screen.getByRole('dialog', { name: 'Sender check' })).toBeInTheDocument();
  });

  it('resets to Off and reports unavailable when resume() is rejected', async () => {
    FakeAudioContext.behavior.rejectResume = true;
    const user = userEvent.setup();
    render(<App />);
    await user.click(soundButton());
    await waitFor(() => expect(soundButton()).toHaveAttribute('aria-pressed', 'false'));
    expect(screen.getByText('Ghoul sound: Off')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/isn’t available/);
    expect(FakeAudioContext.instances[0]!.close).toHaveBeenCalledTimes(1);
    expect(summonButton()).toBeNull(); // no scare button for sound that is not playing
  });

  it('recovers: a later click can start sound again after a failure', async () => {
    FakeAudioContext.behavior.rejectResume = true;
    const user = userEvent.setup();
    render(<App />);
    await user.click(soundButton());
    await waitFor(() => expect(soundButton()).toHaveAttribute('aria-pressed', 'false'));
    FakeAudioContext.behavior.rejectResume = false;
    await user.click(soundButton());
    expect(soundButton()).toHaveAttribute('aria-pressed', 'true');
    expect(FakeAudioContext.instances).toHaveLength(2);
  });
});

describe('ghoul volume and summon controls', () => {
  it('shows a labelled 0-100 volume range at 65 percent, even while sound is off', () => {
    render(<App />);
    expect(DEFAULT_VOLUME).toBe(0.65);
    expect(slider()).toHaveAttribute('min', '0');
    expect(slider()).toHaveAttribute('max', '100');
    expect(slider()).toHaveValue('65');
    expect(slider()).toHaveAttribute('aria-valuetext', '65 percent');
    expect(screen.getByText('65%')).toBeInTheDocument();
    expect(FakeAudioContext.instances).toHaveLength(0); // moving a slider never starts audio
  });

  it('uses a volume chosen before sound starts', async () => {
    const user = userEvent.setup();
    render(<App />);
    fireEvent.change(slider(), { target: { value: '20' } });
    expect(screen.getByText('20%')).toBeInTheDocument();
    expect(FakeAudioContext.instances).toHaveLength(0);
    await user.click(soundButton());
    const [target] = FakeAudioContext.instances[0]!.master.gain.linearRampToValueAtTime.mock.calls[0] as unknown as [number];
    expect(target).toBeCloseTo(volumeToGain(0.2));
  });

  it('changes the master gain live, and 0 percent is silent while sound stays on', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(soundButton());
    const gain = FakeAudioContext.instances[0]!.master.gain;
    fireEvent.change(slider(), { target: { value: '90' } });
    expect(gain.setTargetAtTime).toHaveBeenLastCalledWith(expect.closeTo(volumeToGain(0.9), 5), expect.any(Number), expect.any(Number));
    expect(gain.value).toBeCloseTo(volumeToGain(0.9));
    fireEvent.change(slider(), { target: { value: '0' } });
    expect(gain.value).toBe(0);
    expect(soundButton()).toHaveAttribute('aria-pressed', 'true');
    fireEvent.change(slider(), { target: { value: '100' } });
    expect(gain.value).toBeLessThan(1); // never full scale
    expect(FakeAudioContext.instances).toHaveLength(1); // volume changes reuse the same context
  });

  it('shows Summon a scare only while sound is on', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(summonButton()).toBeNull();
    await user.click(soundButton());
    expect(summonButton()).toBeInTheDocument();
    await user.click(soundButton());
    expect(summonButton()).toBeNull();
  });

  it('plays one call immediately, announces it, and ignores rapid repeat presses', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(soundButton());
    const ctx = FakeAudioContext.instances[0]!;
    const before = ctx.nodes.length;
    await user.click(summonButton()!);
    expect(ctx.nodes.length).toBeGreaterThan(before);
    expect(screen.getByRole('status')).toHaveTextContent(/^Summoned (a|an|distant) /);
    const after = ctx.nodes.length;
    await user.click(summonButton()!); // inside the cooldown
    expect(ctx.nodes.length).toBe(after);
  });

  it('keeps the page usable after summoning', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(soundButton());
    await user.click(summonButton()!);
    await user.click(screen.getByRole('button', { name: 'Inspect sender' }));
    expect(screen.getByRole('dialog', { name: 'Sender check' })).toBeInTheDocument();
  });

  it('leaves no sources or timers behind after muting', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);
    await user.click(soundButton());
    await user.click(summonButton()!);
    vi.advanceTimersByTime(15_000); // let the choir and call schedulers run
    const ctx = FakeAudioContext.instances[0]!;
    expect(ctx.sources.length).toBeGreaterThan(5);
    const timersWhileOn = vi.getTimerCount();

    await user.click(soundButton());
    vi.advanceTimersByTime(600);
    expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
    expect(vi.getTimerCount()).toBeLessThan(timersWhileOn); // schedulers and the close timer are gone

    const sourcesAfterMute = ctx.sources.length;
    vi.advanceTimersByTime(120_000);
    expect(ctx.sources.length).toBe(sourcesAfterMute); // nothing new plays after mute
  });

  it('leaves no sources behind when the app unmounts while a call is playing', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(soundButton());
    await user.click(summonButton()!);
    const ctx = FakeAudioContext.instances[0]!;
    unmount();
    expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(ctx.cleanedSources).toHaveLength(ctx.sources.length);
  });
});

describe('phrase hunt in the app', () => {
  const desk = () => screen.getByRole('complementary', { name: 'Investigation desk' });

  it('lives in the desk rail and leaves the training score untouched', async () => {
    const user = userEvent.setup();
    render(<App />);
    const hunt = within(desk()).getByRole('region', { name: 'Phrase hunt' });
    await user.click(within(hunt).getByRole('button', { name: 'Start hunt' }));
    await user.click(within(hunt).getAllByRole('button', { name: /^Catch:/ })[0]!);
    expect(within(hunt).getByText('Caught 1 of 4')).toBeInTheDocument();
    // Training state unchanged
    expect(screen.getByText('0 of 3 resolved')).toBeInTheDocument();
    expect(screen.getByText('0 of 3 checks completed')).toBeInTheDocument();
    expect(within(desk()).getByRole('button', { name: /^Verify independently/ })).toBeEnabled();
  });

  it('keeps targets inside the desk rail, never in the message or on evidence controls', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    const target = screen.getAllByRole('button', { name: /^Catch:/ })[0]!;
    expect(desk()).toContainElement(target);
    expect(target.closest('.hunt-arena')).not.toBeNull();
    expect(screen.getByRole('article')).not.toContainElement(target);
  });

  it('shows stationary targets when motion is toggled off', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(motionButton());
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    expect(screen.getAllByRole('button', { name: /^Catch:/ })).toHaveLength(4);
  });
});
