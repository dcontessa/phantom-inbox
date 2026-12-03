import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './state/storage';

beforeEach(() => window.localStorage.clear());

describe('scam survival guide', () => {
  it('opens recovery steps without changing progress, and returns focus on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    const before = window.localStorage.getItem(STORAGE_KEY);
    const opener = screen.getByRole('button', { name: /The Real Horror/ });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'The Real Horror' });
    expect(dialog).toHaveFocus();
    await user.click(within(dialog).getByRole('button', { name: 'I need help now' }));
    expect(within(dialog).getByRole('link', { name: '997' })).toHaveAttribute('href', 'tel:997');
    expect(within(dialog).getByText(/Report even if time has passed/)).toBeInTheDocument();
    await user.click(within(dialog).getByText('I clicked a suspicious link', { exact: true }));
    expect(within(dialog).getByText(/A click alone does not prove/)).toBeVisible();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(before);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('ties the first debrief to its real-world consequence without altering the locked decision', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Proceed with request' }));
    expect(screen.getByRole('heading', { name: /Beyond the screen: The invoice that gets paid twice/ })).toBeInTheDocument();
    const locked = window.localStorage.getItem(STORAGE_KEY);
    await user.click(screen.getByRole('button', { name: 'Open the scam survival guide' }));
    await user.click(screen.getByRole('button', { name: 'Back to the inbox' }));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(locked);
    expect(screen.getByText('1 of 3 resolved')).toBeInTheDocument();
  });
});
