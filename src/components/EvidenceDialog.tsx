import { Check, X } from 'lucide-react';
import { APP_TEXT } from '../data/content';
import type { EvidenceContent, RowFlag } from '../data/scenarios';
import { Dialog } from './Dialog';
import { EvidenceIcon } from './EvidenceIcon';

interface EvidenceDialogProps {
  returnFocusTo?: HTMLElement | null;
  evidence: EvidenceContent;
  /** True when this view does not count toward the score (case already resolved). */
  learningOnly: boolean;
  onClose: () => void;
}

const FLAG_TEXT: Record<RowFlag, string> = {
  match: 'Matches',
  mismatch: 'Stands out',
  neutral: '',
};

export function EvidenceDialog({ evidence, learningOnly, onClose, returnFocusTo }: EvidenceDialogProps) {
  return (
    <Dialog
      titleId="evidence-title"
      title={evidence.title}
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      wide
      footer={
        <button type="button" className="btn btn-lime" onClick={onClose}>
          Back to the message
        </button>
      }
    >
      <p className="dialog-status">
        <EvidenceIcon name={evidence.icon} size={20} />
        <span>
          {learningOnly
            ? 'Learning view. This is not counted toward your score or coverage.'
            : 'Check recorded. Each check counts once.'}
        </span>
      </p>
      <p>{evidence.setup}</p>
      <dl className="evidence-rows">
        {evidence.rows.map((row) => (
          <div key={row.label} className={`evidence-row${row.flag ? ` flag-${row.flag}` : ''}`}>
            <dt>{row.label}</dt>
            <dd>
              <span>{row.value}</span>
              {row.flag === 'match' ? <Check aria-hidden="true" size={16} strokeWidth={2} /> : null}
              {row.flag === 'mismatch' ? <X aria-hidden="true" size={16} strokeWidth={2} /> : null}
              {row.flag && row.flag !== 'neutral' ? <span className="sr-only"> ({FLAG_TEXT[row.flag]})</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      <h3>What this shows</h3>
      {evidence.findings.map((f) => (
        <p key={f}>{f}</p>
      ))}
      <p className="takeaway">{evidence.takeaway}</p>
      <p className="small-note">{APP_TEXT.simulatedNote}</p>
    </Dialog>
  );
}
