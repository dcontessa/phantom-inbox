import { Dialog } from './Dialog';

interface ConfirmDialogProps {
  onCancel: () => void;
  onConfirm: () => void;
  returnFocusTo?: HTMLElement | null;
}

export function ConfirmDialog({ onCancel, onConfirm, returnFocusTo }: ConfirmDialogProps) {
  return (
    <Dialog
      titleId="confirm-title"
      title="Start over?"
      role="alertdialog"
      onClose={onCancel}
      returnFocusTo={returnFocusTo}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Keep my progress
          </button>
          <button type="button" className="btn btn-lime" onClick={onConfirm}>
            Restart
          </button>
        </>
      }
    >
      <p>This clears your checks, decisions and scores for all three messages and returns to the start. It can’t be undone.</p>
    </Dialog>
  );
}
