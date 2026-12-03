import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OperaPlayer } from './OperaPlayer';

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
});

describe('original opera recording', () => {
  it('does not fetch or play before opt-in; toggles and adjusts volume', async () => {
    const user = userEvent.setup();
    render(<OperaPlayer />);
    const audio = document.querySelector('audio')!;
    const toggle = screen.getByRole('button', { name: 'Opera score' });
    expect(audio).not.toHaveAttribute('src');
    expect(audio.play).not.toHaveBeenCalled();
    await user.click(toggle);
    expect(audio).toHaveAttribute('src', `${import.meta.env.BASE_URL}audio/night-shift-opera.mp3`);
    expect(audio.play).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByRole('slider', { name: 'Opera volume' }), { target: { value: '0' } });
    expect(audio.volume).toBe(0);
    await user.click(toggle);
    expect(audio.pause).toHaveBeenCalled();
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });
  it('pauses when hidden and does not restart automatically on return', async () => {
    const user = userEvent.setup();
    render(<OperaPlayer />);
    const audio = document.querySelector('audio')!;
    await user.click(screen.getByRole('button', { name: 'Opera score' }));
    Object.defineProperty(audio, 'paused', { configurable: true, value: false });
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    fireEvent(document, new Event('visibilitychange'));
    expect(audio.pause).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Opera score' })).toHaveAttribute('aria-pressed', 'false');
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    fireEvent(document, new Event('visibilitychange'));
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it('shows a retry message when playback is rejected', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error('blocked'));
    const user = userEvent.setup();
    render(<OperaPlayer />);
    await user.click(screen.getByRole('button', { name: 'Opera score' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Opera score' })).toHaveAttribute('aria-pressed', 'false'));
    expect(screen.getByRole('note')).toHaveTextContent('could not play');
  });
  it('stops on unmount, including playback that resolves after unmount', async () => {
    let finish!: () => void;
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
    const user = userEvent.setup();
    const { unmount } = render(<OperaPlayer />);
    const audio = document.querySelector('audio')!;
    await user.click(screen.getByRole('button', { name: 'Opera score' }));
    unmount();
    finish();
    await waitFor(() => expect(audio.pause).toHaveBeenCalled());
  });

  it('does not let a cancelled play request turn off a newer attempt', async () => {
    let rejectFirst!: (error: Error) => void;
    vi.mocked(HTMLMediaElement.prototype.play)
      .mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectFirst = reject; }))
      .mockResolvedValueOnce();
    const user = userEvent.setup();
    render(<OperaPlayer />);
    const toggle = screen.getByRole('button', { name: 'Opera score' });
    await user.click(toggle);
    await user.click(toggle);
    await user.click(toggle);
    await act(async () => { rejectFirst(new Error('Previous play was interrupted')); });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('note')).toBeNull();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
  });
});
