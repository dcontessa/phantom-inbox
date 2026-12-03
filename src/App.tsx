import { useRef, useState, type MouseEvent } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DebriefPanel } from './components/DebriefPanel';
import { EvidenceDialog } from './components/EvidenceDialog';
import { HauntedStage } from './components/HauntedStage';
import { Header } from './components/Header';
import { HelpDialog } from './components/HelpDialog';
import { SafetyGuide } from './components/SafetyGuide';
import { OperaPlayer } from './components/OperaPlayer';
import { InboxRail } from './components/InboxRail';
import { InvestigationDesk } from './components/InvestigationDesk';
import { MessagePanel } from './components/MessagePanel';
import { ResultsScreen } from './components/ResultsScreen';
import { APP_TEXT } from './data/content';
import { SCENARIOS } from './data/scenarios';
import { downloadTextFile } from './download';
import { CALL_LABELS } from './audio/ghoul';
import { useHauntSettings } from './hooks/useHauntSettings';
import { useSession } from './hooks/useSession';
import { nextUnresolved } from './state/reducer';
import { buildReport } from './state/report';
import { allResolved, casePoints, pointsForCase } from './state/scoring';
import { clearSession } from './state/storage';
import { DECISION_LABELS, type CaseId, type Decision, type EvidenceId } from './state/types';

type Screen = 'case' | 'results';
type DialogState =
  | { kind: 'help' }
  | { kind: 'safety' }
  | { kind: 'confirm' }
  | { kind: 'evidence'; caseId: CaseId; evidenceId: EvidenceId }
  | null;

export default function App() {
  const [session, dispatch] = useSession();
  const haunt = useHauntSettings();
  const [screen, setScreen] = useState<Screen>(() => (allResolved(session) ? 'results' : 'case'));
  const [dialog, setDialog] = useState<DialogState>(null);
  const [announcement, setAnnouncement] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);
  // The control that opened the current dialog. Recorded on click capture, before any handler
  // makes the page inert, because browsers drop focus to <body> once the opener becomes inert.
  const openerRef = useRef<HTMLElement | null>(null);
  const rememberOpener = (event: MouseEvent<HTMLElement>) => {
    const target = event.target instanceof Element ? event.target.closest('button') : null;
    if (target) openerRef.current = target;
  };

  const bumpFocus = () => setFocusSignal((n) => n + 1);
  const caseId = session.selectedCaseId;
  const scenario = SCENARIOS[caseId];
  const progress = session.cases[caseId];
  const everyCaseResolved = allResolved(session);
  const showResults = screen === 'results' && everyCaseResolved;

  const selectCase = (id: CaseId) => {
    dispatch({ type: 'SELECT_CASE', caseId: id });
    setScreen('case');
    setAnnouncement(`Opened message: ${SCENARIOS[id].subject}.`);
    bumpFocus();
  };

  const openEvidence = (evidenceId: EvidenceId) => {
    const item = scenario.evidence.find((e) => e.id === evidenceId);
    if (!item) return;
    if (progress.decision === null && !progress.checks.includes(evidenceId)) {
      dispatch({ type: 'RECORD_CHECK', caseId, evidenceId });
      setAnnouncement(`Check recorded: ${item.label}. ${progress.checks.length + 1} of 3 checks completed.`);
    } else if (progress.decision !== null) {
      setAnnouncement(`${item.label} opened for learning. It does not change your score.`);
    }
    setDialog({ kind: 'evidence', caseId, evidenceId });
  };

  const decide = (decision: Decision) => {
    if (progress.decision !== null) return;
    const points = casePoints(caseId, decision, progress.checks);
    dispatch({ type: 'DECIDE', caseId, decision });
    setAnnouncement(`Decision locked: ${DECISION_LABELS[decision]}. ${points} of 100 points. Debrief shown.`);
    bumpFocus();
  };

  const viewResults = () => {
    setScreen('results');
    setAnnouncement('Results shown.');
    bumpFocus();
  };

  const confirmReset = () => {
    clearSession();
    dispatch({ type: 'RESET' });
    setScreen('case');
    setDialog(null);
    setAnnouncement('Progress cleared. Back to the first message.');
    bumpFocus();
  };

  const download = () => {
    downloadTextFile('phantom-inbox-report.txt', buildReport(session, new Date()));
    setAnnouncement('Report downloaded as phantom-inbox-report.txt.');
  };

  const openEvidenceItem =
    dialog?.kind === 'evidence' ? SCENARIOS[dialog.caseId].evidence.find((e) => e.id === dialog.evidenceId) : undefined;

  const toggleMotion = () => {
    const on = haunt.toggleMotion();
    setAnnouncement(on ? 'Haunting motion on.' : 'Haunting motion off. Decorations are now still.');
  };

  const summonScare = () => {
    const kind = haunt.summon();
    if (kind) setAnnouncement(`Summoned ${CALL_LABELS[kind]}.`);
  };

  const toggleSound = () => {
    const on = haunt.toggleSound();
    setAnnouncement(on ? 'Ghoul sound on.' : 'Ghoul sound off.');
  };

  return (
    <div className="app" data-motion={haunt.motionOn ? 'on' : 'off'}>
      <HauntedStage />
      <div className="shell" inert={dialog !== null} onClickCapture={rememberOpener}>
        <a className="skip-link" href="#main">
          Skip to the message
        </a>
        <Header
          onHelp={() => setDialog({ kind: 'help' })}
          onRestart={() => setDialog({ kind: 'confirm' })}
          motionOn={haunt.motionOn}
          soundOn={haunt.soundOn}
          soundUnavailable={haunt.soundUnavailable}
          onToggleMotion={toggleMotion}
          volume={haunt.volume}
          onVolumeChange={haunt.setVolume}
          onSummon={summonScare}
          onToggleSound={toggleSound}
        />
        <OperaPlayer />
        <aside className="safety-entry" aria-label="Scam survival guide">
          <p>The haunt is fictional. The lessons stay with you.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDialog({ kind: 'safety' })}>
            The Real Horror · scam survival guide
          </button>
        </aside>
        <main id="main" tabIndex={-1}>
          {showResults ? (
            <ResultsScreen
              state={session}
              focusSignal={focusSignal}
              onReview={selectCase}
              onDownload={download}
              onReplay={() => setDialog({ kind: 'confirm' })}
            />
          ) : (
            <div className="workspace">
              <InboxRail state={session} onSelect={selectCase} />
              {progress.decision !== null ? (
                <DebriefPanel
                  scenario={scenario}
                  progress={{ ...progress, decision: progress.decision }}
                  points={pointsForCase(session, caseId) ?? 0}
                  nextCaseId={nextUnresolved(session, caseId)}
                  allResolved={everyCaseResolved}
                  onNext={() => {
                    const next = nextUnresolved(session, caseId);
                    if (next) selectCase(next);
                  }}
                  onViewResults={viewResults}
                  onEvidence={openEvidence}
                  onSafety={() => setDialog({ kind: 'safety' })}
                  focusSignal={focusSignal}
                />
              ) : (
                <MessagePanel scenario={scenario} onEvidence={openEvidence} focusSignal={focusSignal} />
              )}
              <InvestigationDesk
                scenario={scenario}
                progress={progress}
                onEvidence={openEvidence}
                onDecide={decide}
                motionOn={haunt.motionOn}
                onAnnounce={setAnnouncement}
              />
            </div>
          )}
        </main>
        <footer className="site-footer">
          <p>{APP_TEXT.simulationLabel}</p>
        </footer>
      </div>

      {dialog?.kind === 'help' ? <HelpDialog onClose={() => setDialog(null)} returnFocusTo={openerRef.current} /> : null}
      {dialog?.kind === 'safety' ? <SafetyGuide onClose={() => setDialog(null)} returnFocusTo={openerRef.current} /> : null}
      {dialog?.kind === 'confirm' ? (
        <ConfirmDialog onCancel={() => setDialog(null)} onConfirm={confirmReset} returnFocusTo={openerRef.current} />
      ) : null}
      {dialog?.kind === 'evidence' && openEvidenceItem ? (
        <EvidenceDialog
          returnFocusTo={openerRef.current}
          evidence={openEvidenceItem}
          learningOnly={session.cases[dialog.caseId].decision !== null}
          onClose={() => setDialog(null)}
        />
      ) : null}

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
