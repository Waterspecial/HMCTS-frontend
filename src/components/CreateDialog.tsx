import { useState, useEffect, useRef } from 'react';
import type { CreateTaskPayload, TaskStatus } from '../types/task';

const STATUSES = [
  { id: 'todo' as TaskStatus,        label: 'To do',       swatch: '#f5c842' },
  { id: 'in-progress' as TaskStatus, label: 'In progress', swatch: '#c5b8f0' },
  { id: 'completed' as TaskStatus,   label: 'Completed',   swatch: '#b9d39a' },
];

interface Props {
  open: boolean;
  initialStatus: TaskStatus;
  onClose: () => void;
  onCreate: (payload: CreateTaskPayload) => void;
}

export default function CreateDialog({ open, initialStatus, onClose, onCreate }: Props) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [due, setDue] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTitle(''); setDesc(''); setStatus(initialStatus); setDue('');
      setTimeout(() => titleRef.current?.focus(), 60);
    }
  }, [open, initialStatus]);

  function submit() {
    const t = title.trim();
    if (!t) { titleRef.current?.focus(); return; }
    onCreate({
      title: t,
      description: desc.trim() || undefined,
      status,
      due_date: due ? new Date(due + 'T12:00:00').toISOString() : new Date(Date.now() + 86400000 * 7).toISOString(),
    });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); submit(); }
  }

  const currentStatus = STATUSES.find(s => s.id === status);

  return (
    <div
      className={`dialog-scrim ${open ? 'show' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="dialog" onKeyDown={onKeyDown} role="dialog" aria-modal="true">
        <div className="dialog-head">
          <h2>New task</h2>
          <span className="sub">{currentStatus?.label}</span>
        </div>
        <div className="dialog-body">
          <div className="field">
            <label className="field-lbl">Title</label>
            <input
              ref={titleRef}
              className="field-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }}
            />
          </div>
          <div className="field">
            <label className="field-lbl">Description</label>
            <textarea
              className="field-input"
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="Add a bit more context… (optional)"
              rows={3}
            />
          </div>
          <div className="field">
            <label className="field-lbl">Status</label>
            <div className="field-status">
              {STATUSES.map(s => (
                <button
                  key={s.id}
                  type="button"
                  data-status={s.id}
                  data-active={status === s.id}
                  onClick={() => setStatus(s.id)}
                >
                  <span className="swatch" style={{ background: s.swatch }} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="field-lbl">
              Due date <span style={{ opacity: 0.5, fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>— optional</span>
            </label>
            <input
              type="date"
              className="field-input"
              value={due}
              onChange={e => setDue(e.target.value)}
              style={{ fontFamily: "'Geist Mono', monospace" }}
            />
          </div>
        </div>
        <div className="dialog-foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="btn primary"
            onClick={submit}
            disabled={!title.trim()}
          >
            Create task
          </button>
        </div>
      </div>
    </div>
  );
}
