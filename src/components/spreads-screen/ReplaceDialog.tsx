import { useEffect, useRef } from 'react';
import type { Scope } from '../edit-text-toolbar';
import './replace-dialog.css';

interface ReplaceDialogProps {
  /** What gets replaced, for example "page numbers". */
  subject: string;
  scope: Scope;
  onCancel: () => void;
  onReplace: () => void;
}

/** Native modal dialog: it traps focus, and Escape cancels. */
export function ReplaceDialog({ subject, scope, onCancel, onReplace }: ReplaceDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} className="ett-dialog" aria-labelledby="ett-dialog-title" onClose={onCancel}>
      <h2 id="ett-dialog-title">Replace {subject} on {scope === 'book' ? 'all spreads' : 'this spread'}?</h2>
      <p>Some pages have different settings.</p>
      <div>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="ett-dialog-primary" onClick={onReplace}>
          {scope === 'book' ? 'Replace all' : 'Replace'}
        </button>
      </div>
    </dialog>
  );
}
