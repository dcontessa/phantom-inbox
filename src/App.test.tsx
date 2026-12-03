import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './state/storage';

function setup() {
  const user = userEvent.setup();
  const view = render(<App />);
  return { user, ...view };
}

const desk = () => screen.getByRole('complementary', { name: 'Investigation desk' });
const decision = (name: RegExp) => within(desk()).getByRole('button', { name });

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('initial view', () => {
  it('opens on the inbox with no modal and the simulation label', () => {
    setup();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Someone is counting on you to click.' })).toBeInTheDocument();
    expect(screen.getByText('0 of 3 resolved')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A small change to our invoice' })).toBeInTheDocument();
    expect(screen.getByText(/Training simulation · All people, companies and messages are fictional\./)).toBeInTheDocument();
    expect(screen.getByText('0 of 3 checks completed')).toBeInTheDocument();
    // Path is built from BASE_URL so it also works under a GitHub Pages /<repo>/ path.
    expect(screen.getByRole('img', { name: /skeleton in a tie/i })).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}images/haunted-office-crew.png`,
    );
  });

  it('survives corrupt, outdated and non-object stored data', () => {
    for (const raw of ['{bad json', JSON.stringify({ version: 99 }), '"text"', '[]']) {
      window.localStorage.setItem(STORAGE_KEY, raw);
      const { unmount } = render(<App />);
      expect(screen.getByText('0 of 3 resolved')).toBeInTheDocument();
      unmount();
    }
  });

  it('keeps working when storage writes fail', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Inspect sender' }));
    expect(screen.getByRole('dialog', { name: 'Sender check' })).toBeInTheDocument();
  });
});

describe('dialogs', () => {
  it('opens How to play only on request, traps focus, closes on Escape and returns focus', async () => {
    const { user } = setup();
    const trigger = screen.getByRole('button', { name: 'How to play' });
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'How to play' });
    expect(dialog).toHaveFocus();
    for (let i = 0; i < 8; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
    await user.tab({ shift: true });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('shows the scoring table in help', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'How to play' }));
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText(/does not mean you can spot every real-world scam/)).toBeInTheDocument();
  });

  it('returns focus to the evidence button after Escape', async () => {
    const { user } = setup();
    const button = screen.getByRole('button', { name: 'Inspect sender' });
    await user.click(button);
    expect(screen.getByRole('dialog', { name: 'Sender check' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: /Inspect sender/ })).toHaveFocus();
  });

  it('restores focus to the opener even when the browser never focused or already blurred it', async () => {
    // fireEvent.click does not move focus, so document.activeElement is <body> when the dialog
    // opens. This mirrors a real browser that blurs the opener once the page becomes inert.
    const { user } = setup();
    const button = screen.getByRole('button', { name: 'Inspect sender' });
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'Sender check' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: /Inspect sender/ })).toHaveFocus();

    const help = screen.getByRole('button', { name: 'How to play' });
    fireEvent.click(help);
    await user.keyboard('{Escape}');
    expect(help).toHaveFocus();
  });

  it('opens the invoice check from the attachment button', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Inspect invoice' }));
    expect(screen.getByRole('dialog', { name: 'Invoice comparison' })).toBeInTheDocument();
    expect(screen.getByText('Ending 7781')).toBeInTheDocument();
  });
});

describe('evidence', () => {
  it('records each check once and announces it', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Inspect sender' }));
    await user.click(screen.getByRole('button', { name: 'Back to the message' }));
    expect(screen.getByText('1 of 3 checks completed')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Check recorded: Inspect sender. 1 of 3 checks completed.');
    await user.click(screen.getByRole('button', { name: /Inspect sender/ }));
    await user.click(screen.getByRole('button', { name: 'Back to the message' }));
    await user.click(screen.getByRole('button', { name: /Inspect sender/ }));
    await user.keyboard('{Escape}');
    expect(screen.getByText('1 of 3 checks completed')).toBeInTheDocument();
  });

  it('shows an exact sender match for Case 1 without calling it spoofed', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Inspect sender' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/exact match/i);
    expect(dialog).toHaveTextContent(/does not make the request safe/i);
    expect(dialog.textContent?.toLowerCase()).not.toContain('spoof');
  });

  it('labels checks as simulated', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Call known contact/ }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/simulated/i);
  });
});

describe('full three-case flow', () => {
  it('runs inspect, decide, debrief, results, review and reset', async () => {
    const createObjectURL = vi.fn(() => 'blob:phantom');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const downloads: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download);
    });

    const { user } = setup();

    // Case 1: contact check then verify
    await user.click(screen.getByRole('button', { name: /Call known contact/ }));
    await user.keyboard('{Escape}');
    await user.click(decision(/^Verify independently/));
    expect(screen.getByRole('heading', { name: 'Preferred response' })).toBeInTheDocument();
    expect(screen.getByText(/mailbox was compromised/)).toBeInTheDocument();
    expect(screen.getByText('1 of 3 resolved')).toBeInTheDocument();
    expect(decision(/^Report as suspicious/)).toBeDisabled();
    expect(decision(/^Proceed with request/)).toBeDisabled();
    expect(within(screen.getByRole('article')).getByText(/100 of 100 points/)).toBeInTheDocument();

    // Learning view after the decision does not change coverage
    await user.click(within(desk()).getByRole('button', { name: 'Compare invoice' }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/not counted toward your score/i);
    await user.keyboard('{Escape}');
    expect(screen.getByText('1 of 3 checks completed before your decision')).toBeInTheDocument();

    // Case 2: report
    await user.click(screen.getByRole('button', { name: 'Next unresolved message' }));
    expect(screen.getByRole('heading', { name: 'Need this before midnight' })).toBeInTheDocument();
    await user.click(decision(/^Report as suspicious/));
    expect(screen.getByRole('heading', { name: 'Preferred response' })).toBeInTheDocument();

    // Case 3: bookmark check then proceed (conditional credit)
    await user.click(screen.getByRole('button', { name: 'Next unresolved message' }));
    expect(screen.getByRole('heading', { name: 'Your account needs attention' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open bookmarked service' }));
    await user.keyboard('{Escape}');
    await user.click(decision(/^Proceed with request/));

    // Final debrief is shown first, with a View results action
    expect(screen.getByRole('heading', { name: 'Supported by your bookmark check' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your results' })).toBeNull();
    expect(within(screen.getByRole('article')).getByText(/60 of 100 points/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /View results/ }));

    // Results: (100 + 100 + 60) / 3 = 87, coverage 2 of 9 = 22%
    expect(screen.getByRole('heading', { name: 'Your results' })).toBeInTheDocument();
    expect(screen.getByText('87')).toBeInTheDocument();
    expect(screen.getByText('22%')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Practical checklist' })).toBeInTheDocument();

    // Report download is client-side
    await user.click(screen.getByRole('button', { name: /Download report/ }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(downloads).toEqual(['phantom-inbox-report.txt']);

    // Review a case and come back without changing scores
    await user.click(screen.getAllByRole('button', { name: 'Review this case' })[1] as HTMLElement);
    expect(screen.getByRole('heading', { name: 'Need this before midnight' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /View results/ }));
    expect(screen.getByText('87')).toBeInTheDocument();

    // Reset needs confirmation
    await user.click(screen.getByRole('button', { name: /Play again/ }));
    const confirm = screen.getByRole('alertdialog', { name: 'Start over?' });
    await user.click(within(confirm).getByRole('button', { name: 'Keep my progress' }));
    expect(screen.getByText('87')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Play again/ }));
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Restart' }));
    expect(screen.getByText('0 of 3 resolved')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A small change to our invoice' })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}').cases.invoice.decision).toBeNull();
  });

  it('gives no credit for proceeding on the legitimate notice without the independent check', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Your account needs attention/ }));
    await user.click(decision(/^Proceed with request/));
    expect(within(screen.getByRole('article')).getByText(/\b0 of 100 points/)).toBeInTheDocument();
    // Conditional headline: never claims the learner checked when they did not
    expect(screen.getByRole('heading', { name: 'Not supported by evidence' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Supported by your bookmark check' })).toBeNull();
    expect(screen.getByText(/had not confirmed it through the bookmarked service/)).toBeInTheDocument();
    expect(screen.queryByText(/you checked first/i)).toBeNull();
  });

  it('uses a truthful headline when verifying without the bookmark check', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Your account needs attention/ }));
    await user.click(decision(/^Verify independently/));
    expect(screen.getByRole('heading', { name: 'Right instinct, check not done' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Preferred response' })).toBeNull();
    expect(within(screen.getByRole('article')).getByText(/80 of 100 points/)).toBeInTheDocument();
  });

  it('uses the preferred headline when verifying after the bookmark check', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Your account needs attention/ }));
    await user.click(screen.getByRole('button', { name: 'Open bookmarked service' }));
    await user.keyboard('{Escape}');
    await user.click(decision(/^Verify independently/));
    expect(screen.getByRole('heading', { name: 'Preferred response' })).toBeInTheDocument();
    expect(within(screen.getByRole('article')).getByText(/100 of 100 points/)).toBeInTheDocument();
  });

  it('is honest when reporting the invoice without the contact call', async () => {
    const { user } = setup();
    await user.click(decision(/^Report as suspicious/));
    expect(screen.getByRole('heading', { name: 'Safe, but not yet corroborated' })).toBeInTheDocument();
    expect(within(screen.getByRole('article')).getByText(/50 of 100 points/)).toBeInTheDocument();
  });

  it('gives supportive feedback when reporting the legitimate notice', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Your account needs attention/ }));
    await user.click(decision(/^Report as suspicious/));
    expect(screen.getByRole('heading', { name: 'Cautious, and this notice was genuine' })).toBeInTheDocument();
    expect(screen.getByText(/follow your team’s reporting process whenever you are unsure/)).toBeInTheDocument();
    expect(screen.queryByText(/costs your security contact time/i)).toBeNull();
    expect(screen.queryByText(/easier to ignore/i)).toBeNull();
    expect(within(screen.getByRole('article')).getByText(/40 of 100 points/)).toBeInTheDocument();
  });

  it('resumes progress after a reload', async () => {
    const first = setup();
    await first.user.click(screen.getByRole('button', { name: /Call known contact/ }));
    await first.user.keyboard('{Escape}');
    await first.user.click(decision(/^Report as suspicious/));
    first.unmount();

    render(<App />);
    expect(screen.getByText('1 of 3 resolved')).toBeInTheDocument();
    expect(within(screen.getByRole('article')).getByText(/80 of 100 points/)).toBeInTheDocument();
    expect(decision(/^Verify independently/)).toBeDisabled();
  });
});
