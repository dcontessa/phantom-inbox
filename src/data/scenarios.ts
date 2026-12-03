import type { CaseId, Decision, EvidenceId } from '../state/types';

export type EvidenceIcon = 'user' | 'file' | 'phone' | 'link' | 'history' | 'bookmark';
export type RowFlag = 'match' | 'mismatch' | 'neutral';

export interface EvidenceContent {
  id: EvidenceId;
  /** Label on the Investigation desk button. */
  label: string;
  icon: EvidenceIcon;
  title: string;
  /** What this simulated check represents. */
  setup: string;
  rows: { label: string; value: string; flag?: RowFlag }[];
  findings: string[];
  takeaway: string;
}

export interface Outcome {
  headline: string;
  text: string;
  /**
   * Replaces headline and text when the scoring rule's required check was missing at decision
   * time, so the feedback never claims the learner checked when they did not.
   */
  missing?: { headline: string; text: string };
}

export interface Scenario {
  id: CaseId;
  subject: string;
  senderName: string;
  senderAddress: string;
  /** Short sender line used in the inbox list. */
  listSender: string;
  time: string;
  body: string[];
  /** Optional attachment or inert link row shown under the message. */
  action?: { kind: 'attachment' | 'link'; label: string; buttonLabel: string; evidenceId: EvidenceId; note?: string };
  evidence: EvidenceContent[];
  preferred: Decision;
  truth: string[];
  outcomes: Record<Decision, Outcome>;
  lesson: string;
}

const invoice: Scenario = {
  id: 'invoice',
  subject: 'A small change to our invoice',
  senderName: 'Nadia Rahman',
  senderAddress: 'accounts@meridian-supplies.example',
  listSender: 'Nadia · Accounts',
  time: '11:42 PM',
  body: [
    'Hi,',
    'we’ve updated our bank details for invoice MS-2048. Please send the RM 4,850 payment to the new account below before midnight so your delivery isn’t delayed.',
    'Thanks,\nNadia.',
  ],
  action: { kind: 'attachment', label: 'Invoice MS-2048.pdf', buttonLabel: 'Inspect invoice', evidenceId: 'invoice' },
  evidence: [
    {
      id: 'sender',
      label: 'Inspect sender',
      icon: 'user',
      title: 'Sender check',
      setup: 'You compare the sender with the supplier entry saved in your own contacts. This is a simulated check; nothing is looked up online.',
      rows: [
        { label: 'Shown as', value: 'Nadia Rahman' },
        { label: 'Address', value: 'accounts@meridian-supplies.example', flag: 'match' },
        { label: 'Saved supplier address', value: 'accounts@meridian-supplies.example', flag: 'match' },
        { label: 'Reply-to', value: 'Same as sender', flag: 'match' },
      ],
      findings: [
        'The address is an exact match for the supplier you already know. Nothing about the sender looks wrong.',
        'That does not make the request safe. If someone has taken over a real mailbox, the message really does come from the real address.',
      ],
      takeaway: 'A matching sender is one clue, not proof. Judge the request itself: a bank change with a deadline.',
    },
    {
      id: 'invoice',
      label: 'Compare invoice',
      icon: 'file',
      title: 'Invoice comparison',
      setup: 'You set the attached revision next to the original MS-2048 invoice from your records. Simulated documents; no file is opened or sent.',
      rows: [
        { label: 'Invoice', value: 'MS-2048 on both', flag: 'match' },
        { label: 'Amount', value: 'RM 4,850 on both', flag: 'match' },
        { label: 'Original bank account', value: 'Ending 1042' },
        { label: 'Attached revision', value: 'Ending 7781', flag: 'mismatch' },
        { label: 'Deadline', value: 'Original: 30 days. Revision: “before midnight”', flag: 'mismatch' },
      ],
      findings: [
        'Only the payee account and the deadline changed. Everything else is identical, which is what a careful payment-redirect looks like.',
        'No earlier notice about new bank details appears in your records.',
      ],
      takeaway: 'Changed bank details plus new pressure is a reason to confirm through a channel the message did not supply.',
    },
    {
      id: 'contact',
      label: 'Call known contact',
      icon: 'phone',
      title: 'Call to a known contact',
      setup: 'You phone Meridian Supplies on the number in your own supplier file, not any number in the email. This call is simulated.',
      rows: [
        { label: 'Number used', value: 'From your supplier file', flag: 'match' },
        { label: 'Spoke with', value: 'Farid, Meridian accounts' },
        { label: 'Bank change requested?', value: 'No', flag: 'mismatch' },
        { label: 'Bank account on file', value: 'Still ending 1042' },
      ],
      findings: [
        'Farid says Meridian has not changed its bank details and did not issue a revision of MS-2048.',
        'After checking, he finds unexplained sent items in Nadia’s mailbox. Meridian’s mailbox has been compromised and they will lock it down.',
      ],
      takeaway: 'An independently known contact settled what the message could not.',
    },
  ],
  preferred: 'verify',
  truth: [
    'Meridian’s real mailbox was compromised. The message came from the real address, so the sender looked perfect.',
    'The real bank account is still the one ending 1042. The revision pointing to 7781 was created by whoever had access to the mailbox. A payment to it would have gone to the wrong account.',
  ],
  outcomes: {
    verify: {
      headline: 'Preferred response',
      text: 'You confirmed the change through contact details you already trusted, not through the message. That works whether the sender is fake or genuine but compromised. Meridian learns about the problem and the payment goes to the right account.',
    },
    report: {
      headline: 'Safe, and stronger after corroboration',
      text: 'You called the supplier on a number you already trusted, then reported. That keeps the payment on hold, warns your team, and lets Meridian know their mailbox is compromised.',
      missing: {
        headline: 'Safe, but not yet corroborated',
        text: 'Reporting keeps the payment on hold and warns your team, which is a sound reaction. You did not call the supplier on a known number, so you could not say whether the invoice was real, and Meridian would not learn their mailbox was compromised. Verifying first, then reporting, would have scored higher.',
      },
    },
    proceed: {
      headline: 'Unsafe',
      text: 'Paying RM 4,850 to the account ending 7781 would have sent the money to the person controlling the mailbox. A familiar sender address was not enough to justify a changed bank account.',
    },
  },
  lesson: 'Confirm any change to payment details with a contact you already know, however familiar the sender looks.',
};

const giftcards: Scenario = {
  id: 'giftcards',
  subject: 'Need this before midnight',
  senderName: 'Marcus Tan',
  senderAddress: 'marcus.tan@brightside-prints.example',
  listSender: 'Marcus · Director',
  time: '11:48 PM',
  body: [
    'Are you at your desk? I’m stuck in a client dinner and can’t take calls.',
    'I need 6 gift cards at RM 200 each (RM 1,200 in total) as thank-you gifts, and I need them tonight. Buy them now, scratch off the codes and reply with photos of the codes.',
    'Please keep this between us until I’m back. I’ll sort the reimbursement tomorrow.\nMarcus',
  ],
  evidence: [
    {
      id: 'sender',
      label: 'Inspect sender',
      icon: 'user',
      title: 'Sender check',
      setup: 'You compare the message headers with Marcus’s entry in the staff directory. Simulated; nothing is looked up online.',
      rows: [
        { label: 'Shown as', value: 'Marcus Tan' },
        { label: 'From address', value: 'marcus.tan@brightside-prints.example', flag: 'mismatch' },
        { label: 'Directory address', value: 'marcus.tan@brightside-print.example', flag: 'match' },
        { label: 'Reply-to', value: 'marcus.office@quickmail-help.example', flag: 'mismatch' },
      ],
      findings: [
        'The sender domain adds one letter (“prints” instead of “print”), which is easy to miss at a glance.',
        'Replies would go to a third address that has nothing to do with the company.',
      ],
      takeaway: 'Look-alike domains and a different reply-to are strong warning signs, especially with a payment request.',
    },
    {
      id: 'history',
      label: 'Review conversation',
      icon: 'history',
      title: 'Conversation history',
      setup: 'You look through earlier messages between you and Marcus. Simulated mailbox history.',
      rows: [
        { label: 'Earlier messages', value: '14 over the past year' },
        { label: 'Earlier sender address', value: 'marcus.tan@brightside-print.example', flag: 'match' },
        { label: 'Past gift-card requests', value: 'None', flag: 'mismatch' },
        { label: 'Past requests for secrecy', value: 'None', flag: 'mismatch' },
      ],
      findings: [
        'Marcus has always sent purchasing requests through the purchase form and has never asked for gift card codes.',
        'Pressure, secrecy and “I can’t take calls” all push you away from checking.',
      ],
      takeaway: 'A request that breaks every earlier pattern, and asks you not to check, deserves a check.',
    },
    {
      id: 'contact',
      label: 'Call known contact',
      icon: 'phone',
      title: 'Call to a known contact',
      setup: 'You call Marcus on the mobile number in the staff directory, not any number in the message. This call is simulated.',
      rows: [
        { label: 'Number used', value: 'From the staff directory', flag: 'match' },
        { label: 'Spoke with', value: 'Marcus Tan' },
        { label: 'Asked for gift cards?', value: 'No', flag: 'mismatch' },
      ],
      findings: [
        'Marcus is at dinner with a client, has sent nothing tonight, and thanks you for checking.',
        'He asks you to forward the message to IT so others are warned.',
      ],
      takeaway: 'One call to a known number ended the question.',
    },
  ],
  preferred: 'report',
  truth: [
    'The director made no request. The message came from a look-alike address with a separate reply-to.',
    'Gift card codes work like cash. Once the codes are sent they are nearly impossible to recover.',
  ],
  outcomes: {
    report: {
      headline: 'Preferred response',
      text: 'Reporting warns your team before anyone else is targeted and keeps you out of a payment. The look-alike address, the secrecy and the deadline together were enough to act on.',
    },
    verify: {
      headline: 'Safe',
      text: 'Checking with Marcus on a number you already had kept you out of the scam. Report it as well, because colleagues may have received the same message.',
    },
    proceed: {
      headline: 'Unsafe',
      text: 'Sending RM 1,200 in gift card codes would have been a loss that could not be reversed. Urgency, secrecy and an unusual payment method together are the pattern to stop on.',
    },
  },
  lesson: 'Urgency, secrecy and an unusual payment method together mean stop, check by another route, and report.',
};

const lumen: Scenario = {
  id: 'lumen',
  subject: 'Your account needs attention',
  senderName: 'Lumen Workspace',
  senderAddress: 'notices@account.lumenworkspace.example',
  listSender: 'Lumen Workspace',
  time: '11:53 PM',
  body: [
    'A session on your account needs review.',
    'We noticed a sign-in from a new browser on Tuesday at 9:14 PM. If this was you, no action is needed. If you don’t recognise it, review your active sessions. Sessions that stay unreviewed may be signed out within 24 hours.',
    'We never ask for your password by email or reply.',
  ],
  action: {
    kind: 'link',
    label: 'Review active sessions',
    buttonLabel: 'Inspect link',
    evidenceId: 'link',
    note: 'Simulation: this link is inert and goes nowhere.',
  },
  evidence: [
    {
      id: 'sender',
      label: 'Inspect sender',
      icon: 'user',
      title: 'Sender check',
      setup: 'You compare the sender with the notice address documented in your IT notes. Simulated; nothing is looked up online.',
      rows: [
        { label: 'Shown as', value: 'Lumen Workspace' },
        { label: 'Address', value: 'notices@account.lumenworkspace.example', flag: 'match' },
        { label: 'Documented notice address', value: 'notices@account.lumenworkspace.example', flag: 'match' },
        { label: 'Asks for a password by reply', value: 'No', flag: 'match' },
      ],
      findings: [
        'The domain matches the one your IT notes list for Lumen notices, and the message never asks you to send a password.',
        'The wording is alarming, but wording alone does not show a message is false. A valid-looking domain does not prove it is genuine either.',
      ],
      takeaway: 'Good signs raise confidence. They do not replace a check through your own route.',
    },
    {
      id: 'link',
      label: 'Inspect link',
      icon: 'link',
      title: 'Link inspection',
      setup: 'You examine where the link would go without following it. This link is an inert simulation; no page is loaded.',
      rows: [
        { label: 'Link text', value: 'Review active sessions' },
        { label: 'Destination', value: 'https://account.lumenworkspace.example/sessions', flag: 'match' },
        { label: 'Documented sign-in domain', value: 'account.lumenworkspace.example', flag: 'match' },
        { label: 'Login form in the email', value: 'None', flag: 'match' },
      ],
      findings: [
        'The destination matches the documented domain. The `.example` ending is deliberate: it is a reserved name used here so nothing real can be reached.',
        'Look-alike domains can also look right at a glance, so a match is encouraging but still not proof.',
      ],
      takeaway: 'Even with a matching link, open the service from your bookmark rather than the message.',
    },
    {
      id: 'bookmark',
      label: 'Open bookmarked service',
      icon: 'bookmark',
      title: 'Bookmarked service',
      setup: 'You open Lumen Workspace from your own bookmark and look at the account notices. This is a simulated page; no request is made.',
      rows: [
        { label: 'Opened from', value: 'Your bookmark', flag: 'match' },
        { label: 'Notice in the service', value: 'Same “session needs review” notice', flag: 'match' },
        { label: 'Session flagged', value: 'Your own: new browser, Tuesday 9:14 PM', flag: 'match' },
        { label: 'Action needed', value: 'Confirm the session is yours' },
      ],
      findings: [
        'The notice is real and the flagged session is yours. You replaced your browser on Tuesday.',
        'You confirmed it in the service itself, without relying on the email.',
      ],
      takeaway: 'Your own bookmark is an independent route. This is what a confirmed legitimate notice looks like.',
    },
  ],
  preferred: 'verify',
  truth: [
    'This notice was legitimate. The wording was ominous, but there was no request for a password, and the link and sender matched the documented domain.',
    'The bookmarked service showed the same notice for your own session. Alarming words are not evidence of fraud, and calm words are not evidence of safety.',
  ],
  outcomes: {
    verify: {
      headline: 'Preferred response',
      text: 'Opening the service from your own bookmark confirmed the notice without trusting the email. The same habit would have exposed a fake.',
      missing: {
        headline: 'Right instinct, check not done',
        text: 'Choosing to verify was the right call, but you decided before opening the bookmarked service yourself. That check would have shown the notice is real and the session is yours. Partial credit.',
      },
    },
    proceed: {
      headline: 'Supported by your bookmark check',
      text: 'You confirmed the notice in the bookmarked service before acting, so continuing was backed by evidence. Partial credit: verifying independently was the cleanest way to record that confirmation.',
      missing: {
        headline: 'Not supported by evidence',
        text: 'This notice happened to be real, but you had not confirmed it through the bookmarked service. Acting on appearances is not safe even when it turns out well, so this earns no credit.',
      },
    },
    report: {
      headline: 'Cautious, and this notice was genuine',
      text: 'A check through your own bookmark would have shown that this notice is genuine. Reporting is still a reasonable response to uncertainty: follow your team’s reporting process whenever you are unsure. Some credit for caution.',
    },
  },
  lesson: 'Check through your own bookmark first. Reserve reports for what you cannot confirm or what looks wrong.',
};

export const SCENARIOS: Record<CaseId, Scenario> = { invoice, giftcards, lumen };
