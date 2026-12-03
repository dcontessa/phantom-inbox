export const APP_TEXT = {
  heroTitle: 'Someone is counting on you to click.',
  heroSub: 'Inspect the evidence. Make the call. Keep the office safe.',
  simulationLabel: 'Training simulation · All people, companies and messages are fictional.',
  reminder: 'Don’t decide on appearances. Check the evidence first.',
  simulatedNote:
    'Simulated check. Nothing was sent, opened or fetched. Addresses ending in .example are reserved for examples and cannot be reached.',
} as const;

export const HELP_STEPS = [
  'Pick a message in Tonight’s inbox.',
  'Use the investigation desk to look closer: inspect the sender, compare documents or links, and check with someone you already know or a service you open yourself. Each check counts once.',
  'Choose one response: verify independently, report as suspicious, or proceed. A decision is final and its score is locked.',
  'Read the debrief to see what was really going on. You can open any check you missed afterwards, but it will not change your score.',
  'Resolve all three messages to see your results and download a report.',
] as const;

export const HELP_SCORING = [
  { label: 'Invoice change', verify: '100', report: '80 (50 without the contact call)', proceed: '0' },
  { label: 'Director request', verify: '80', report: '100', proceed: '0' },
  { label: 'Account notice', verify: '100 (80 without the bookmark check)', report: '40', proceed: '60 only after the bookmark check, else 0' },
] as const;

export const HELP_NOTE =
  'Decision score is the average of the three case scores. Evidence coverage is the share of the nine checks you completed before deciding. This training uses three authored cases. A good score does not mean you can spot every real-world scam.';

export const CHECKLIST = [
  'Treat a matching sender address as one clue, not proof.',
  'Confirm changed bank details with a contact you already know, never one supplied in the message.',
  'Stop when a message combines urgency, secrecy and an unusual payment method.',
  'Open services from your own bookmarks instead of links in messages.',
  'Report messages you cannot verify, and check quickly first when a safe route is available.',
  'Write down what you checked and who confirmed it.',
] as const;

export const RESULTS_DISCLAIMER =
  'These scores reflect your decisions in three authored, simulated cases. They are not a measure of how well you would spot real fraud.';

/** Optional peekaboo hunt. Catching phrases never touches the training score. */
export const HUNT_PHRASES = [
  {
    id: 'boss',
    text: 'Trust me… I’m your boss',
    cue: 'Claims of authority can pressure you to act. Verify unusual requests through a known contact.',
  },
  {
    id: 'midnight',
    text: 'Pay before midnight',
    cue: 'Urgency can pressure you to skip checks. Verify payment requests through your established process.',
  },
  {
    id: 'secret',
    text: 'Keep this between us',
    cue: 'Secrecy can keep away people who could spot a scam. Check unusual requests with a trusted colleague.',
  },
  {
    id: 'bank',
    text: 'A new bank account… boo!',
    cue: 'Changed payment details need confirming with a contact you already know.',
  },
] as const;

export type HuntPhrase = (typeof HUNT_PHRASES)[number];
