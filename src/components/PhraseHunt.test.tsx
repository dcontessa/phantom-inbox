import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HUNT_PHRASES } from '../data/content';
import { PhraseHunt } from './PhraseHunt';

const region = () => screen.getByRole('region', { name: 'Phrase hunt' });
// jsdom has no AnimationEvent, so React listens for the prefixed webkitAnimationEnd. Real browsers
// deliver only one of these two names, so dispatching both never double-fires.
const animationEnd = (el: Element) =>
  act(() => {
    el.dispatchEvent(new Event('animationend', { bubbles: true }));
    el.dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true }));
  });
const targets = () => within(region()).queryAllByRole('button', { name: /^Catch:/ });

describe('PhraseHunt with motion on', () => {
  it('shows no targets until the player explicitly starts', async () => {
    render(<PhraseHunt motionOn />);
    expect(targets()).toHaveLength(0);
    expect(screen.getByText('Caught 0 of 4')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Start hunt' }));
    expect(targets()).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'End hunt' })).toBeInTheDocument();
  });

  it('says plainly that it does not affect the score', () => {
    render(<PhraseHunt motionOn />);
    expect(screen.getByText(/doesn’t change your score/)).toBeInTheDocument();
  });

  it('catches a phrase, counts it and reveals a useful scam cue', async () => {
    const onAnnounce = vi.fn();
    render(<PhraseHunt motionOn onAnnounce={onAnnounce} />);
    await userEvent.click(screen.getByRole('button', { name: 'Start hunt' }));
    const first = HUNT_PHRASES[0];
    await userEvent.click(screen.getByRole('button', { name: new RegExp(first.text.slice(0, 10)) }));
    expect(screen.getByText('Caught 1 of 4')).toBeInTheDocument();
    expect(screen.getByText(/Boo, caught!/)).toBeInTheDocument();
    expect(screen.getByText(first.cue)).toBeInTheDocument();
    expect(onAnnounce).toHaveBeenLastCalledWith(expect.stringContaining(first.cue));
  });

  it('brings a different phrase when one vanishes uncaught, without counting a catch', async () => {
    render(<PhraseHunt motionOn />);
    await userEvent.click(screen.getByRole('button', { name: 'Start hunt' }));
    const before = targets()[0]!.textContent;
    animationEnd(targets()[0]!);
    expect(targets()).toHaveLength(1);
    expect(targets()[0]!.textContent).not.toBe(before);
    expect(screen.getByText('Caught 0 of 4')).toBeInTheDocument();
  });

  it('pauses a target while it is keyboard focused or hovered, and can be caught with Enter', async () => {
    const user = userEvent.setup();
    render(<PhraseHunt motionOn />);
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    const target = targets()[0]!;
    expect(target).toHaveAttribute('data-paused', 'false');
    act(() => target.focus());
    expect(target).toHaveAttribute('data-paused', 'true');
    act(() => target.blur());
    expect(target).toHaveAttribute('data-paused', 'false');
    await user.hover(target);
    expect(target).toHaveAttribute('data-paused', 'true');
    await user.unhover(target);

    act(() => target.focus());
    await user.keyboard('{Enter}');
    expect(screen.getByText('Caught 1 of 4')).toBeInTheDocument();
  });

  it('can be caught with Space as well', async () => {
    const user = userEvent.setup();
    render(<PhraseHunt motionOn />);
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    act(() => targets()[0]!.focus());
    await user.keyboard(' ');
    expect(screen.getByText('Caught 1 of 4')).toBeInTheDocument();
  });

  it('completes after all four are caught and can be replayed', async () => {
    const user = userEvent.setup();
    render(<PhraseHunt motionOn />);
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    for (let i = 0; i < HUNT_PHRASES.length; i += 1) {
      await user.click(targets()[0]!);
    }
    expect(screen.getByText('Caught 4 of 4')).toBeInTheDocument();
    expect(screen.getByText(/All caught/)).toBeInTheDocument();
    expect(targets()).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Hunt again' }));
    expect(screen.getByText('Caught 0 of 4')).toBeInTheDocument();
    expect(targets()).toHaveLength(1);
  });

  it('ending the hunt removes the targets', async () => {
    const user = userEvent.setup();
    render(<PhraseHunt motionOn />);
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    await user.click(screen.getByRole('button', { name: 'End hunt' }));
    expect(targets()).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Start hunt' })).toBeInTheDocument();
  });
});

describe('PhraseHunt with motion off', () => {
  it('shows every target stationary, with no timer pressure', async () => {
    render(<PhraseHunt motionOn={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Start hunt' }));
    expect(targets()).toHaveLength(4);
    for (const target of targets()) {
      expect(target).toHaveClass('is-still');
      expect(target).not.toHaveClass('is-weaving');
    }
    // A stray animationend does nothing: nothing vanishes
    animationEnd(targets()[0]!);
    expect(targets()).toHaveLength(4);
  });

  it('catches targets by keyboard at the player’s own pace', async () => {
    const user = userEvent.setup();
    render(<PhraseHunt motionOn={false} />);
    await user.click(screen.getByRole('button', { name: 'Start hunt' }));
    await user.tab(); // End hunt
    await user.tab(); // first target
    await user.keyboard('{Enter}');
    expect(screen.getByText('Caught 1 of 4')).toBeInTheDocument();
    expect(targets()).toHaveLength(3);
  });
});

