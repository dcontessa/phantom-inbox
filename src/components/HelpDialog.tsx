import { HELP_NOTE, HELP_SCORING, HELP_STEPS } from '../data/content';
import { Dialog } from './Dialog';

export function HelpDialog({ onClose, returnFocusTo }: { onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  return (
    <Dialog
      titleId="help-title"
      title="How to play"
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      wide
      footer={
        <button type="button" className="btn btn-lime" onClick={onClose}>
          Back to the inbox
        </button>
      }
    >
      <ol className="help-steps">
        {HELP_STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h3>How scoring works</h3>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Points for each response in each case</caption>
          <thead>
            <tr>
              <th scope="col">Message</th>
              <th scope="col">Verify independently</th>
              <th scope="col">Report as suspicious</th>
              <th scope="col">Proceed with request</th>
            </tr>
          </thead>
          <tbody>
            {HELP_SCORING.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>{row.verify}</td>
                <td>{row.report}</td>
                <td>{row.proceed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small-note">{HELP_NOTE}</p>
    </Dialog>
  );
}
