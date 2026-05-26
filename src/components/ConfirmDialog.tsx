interface Props {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({ message, onConfirm, onCancel }: Props) {
  return (
    <div
      className="dialog-scrim show"
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="dialog" style={{ maxWidth: 360 }} role="alertdialog" aria-modal="true">
        <div className="dialog-head">
          <h2>Delete task</h2>
        </div>
        <div className="dialog-body">
          <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)' }}>{message}</p>
        </div>
        <div className="dialog-foot">
          <button className="btn" type="button" onClick={onCancel}>Cancel</button>
          <button className="btn danger" type="button" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}
