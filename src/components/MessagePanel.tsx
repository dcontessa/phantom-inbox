import { useRef } from 'react';
import { FileText, Link2 } from 'lucide-react';
import { APP_TEXT } from '../data/content';
import type { Scenario } from '../data/scenarios';
import { useFocusOnSignal } from '../hooks/useFocusOnSignal';
import type { EvidenceId } from '../state/types';

interface MessagePanelProps {
  scenario: Scenario;
  onEvidence: (id: EvidenceId) => void;
  focusSignal: number;
}

export function MessageBody({ scenario, onEvidence }: Pick<MessagePanelProps, 'scenario' | 'onEvidence'>) {
  const action = scenario.action;
  return (
    <>
      <div className="message-meta">
        <p>
          {scenario.senderName} &lt;{scenario.senderAddress}&gt;
        </p>
        <p>To: You · {scenario.time}</p>
      </div>
      <div className="message-body">
        {scenario.body.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>
      {action ? (
        <div className="attachment">
          {action.kind === 'attachment' ? (
            <FileText aria-hidden="true" size={34} strokeWidth={1.4} />
          ) : (
            <Link2 aria-hidden="true" size={30} strokeWidth={1.5} />
          )}
          <div className="attachment-text">
            <span>{action.label}</span>
            {action.note ? <small>{action.note}</small> : null}
          </div>
          <button type="button" className="btn btn-lime btn-sm" onClick={() => onEvidence(action.evidenceId)}>
            {action.buttonLabel}
          </button>
        </div>
      ) : null}
    </>
  );
}

export function MessagePanel({ scenario, onEvidence, focusSignal }: MessagePanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnSignal(headingRef, focusSignal, scenario.id);
  return (
    <article className="paper message" aria-labelledby="message-heading">
      <h2 id="message-heading" ref={headingRef} tabIndex={-1}>
        {scenario.subject}
      </h2>
      <MessageBody scenario={scenario} onEvidence={onEvidence} />
      <p className="reminder">{APP_TEXT.reminder}</p>
    </article>
  );
}
