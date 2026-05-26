interface Props {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }: Props) {
  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-sm">
        <h3 className="font-bold text-lg mb-2">{title}</h3>
        <p className="text-base-content/70 mb-6">{message}</p>
        <div className="flex gap-3">
          <button className="btn btn-error flex-1" onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button className="btn btn-ghost flex-1" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onCancel} />
    </div>
  );
}
