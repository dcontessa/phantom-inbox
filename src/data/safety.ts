import type { CaseId } from '../state/types';

/** Authored training examples, not predictions of an individual's losses. */
export const CASE_STAKES: Record<CaseId, { title: string; consequence: string; protection: string }> = {
  invoice: {
    title: 'The invoice that gets paid twice',
    consequence: 'In this fictional case, RM4,850 could go to a criminal while the real supplier still awaits payment. A single diverted payment can squeeze the money available for wages, stock or rent.',
    protection: 'Confirm any bank-detail change using a supplier contact already in your records, and follow your payment approval process.',
  },
  giftcards: {
    title: 'A familiar name. A disappearing balance.',
    consequence: 'Sharing the codes in this fictional RM1,200 request could let a scammer spend the gift cards. The person whose name was copied never receives the gift.',
    protection: 'Pause requests that mix authority, urgency and secrecy. Contact the real person through a known channel before buying or sharing anything.',
  },
  lumen: {
    title: 'Fear can interrupt real work, too',
    consequence: 'This account notice is legitimate. Treating every message as malicious can delay real work; trusting every familiar logo can expose an account to an impostor.',
    protection: 'Open the service from a saved bookmark or an address you know. Verify the notice there before acting. Evidence matters more than appearances.',
  },
};

export const SAFETY_SOURCES = [
  { label: 'Malaysia government: NSRC 997 and reporting', url: 'https://www.malaysia.gov.my/en/topics/hotline-nsrc-997' },
  { label: 'Bank Negara Malaysia: unauthorised transactions', url: 'https://www.bnm.gov.my/faqs/banking/all' },
  { label: 'UK NCSC: steps after sharing information or clicking', url: 'https://www.ncsc.gov.uk/collection/phishing-scams/what-to-do' },
  { label: 'US FTC: payments, gift cards and account recovery', url: 'https://consumer.ftc.gov/articles/what-do-if-you-were-scammed' },
  { label: 'US FTC: refund and recovery scams', url: 'https://consumer.ftc.gov/articles/refund-and-recovery-scams' },
] as const;
