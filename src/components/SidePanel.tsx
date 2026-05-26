import { useRef, useEffect } from 'react';
import type { Task, TaskStatus } from '../types/task';

const STATUSES = [
  { id: 'todo' as TaskStatus,        label: 'To do',       swatch: '#f5c842' },
  { id: 'in-progress' as TaskStatus, label: 'In progress', swatch: '#c5b8f0' },
  { id: 'completed' as TaskStatus,   label: 'Completed',   swatch: '#b9d39a' },
];

interface Props {
  task: Task;
  onChange: (patch: Partial<Task>) => void;
  onClose: () => void;
  onDelete: () => void;
}

function autoSize(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
}

export default function SidePanel({ task, onChange, onClose, onDelete }: Props) {
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    autoSize(titleRef.current);
    autoSize(descRef.current);
  }, [task.id]);

  const status = STATUSES.find(s => s.id === task.status);

  return (
    <>
      <div className="panel-head">
        <div className="crumbs">
          <span className="swatch" style={{ background: status?.swatch }} />
          {status?.label}
        </div>
        <div className="acts">
          <button className="btn" onClick={onClose} aria-label="Close">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <div className="panel-body">
        <textarea
          ref={titleRef}
          className="panel-title"
          value={task.title}
          rows={1}
          onChange={e => { onChange({ title: e.target.value }); autoSize(e.target); }}
          placeholder="Task title"
        />
        <textarea
          ref={descRef}
          className="panel-desc"
          value={task.description || ''}
          onChange={e => { onChange({ description: e.target.value }); autoSize(e.target); }}
          placeholder="Add a description…"
        />

        <div className="panel-row">
          <span className="lbl">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22V4M4 4h13l-2 5 2 5H4"/></svg>
            Status
          </span>
          <div className="status-opts">
            {STATUSES.map(s => (
              <button
                key={s.id}
                type="button"
                className="status-opt"
                data-status={s.id}
                data-active={task.status === s.id}
                onClick={() => onChange({ status: s.id })}
              >
                <span className="swatch" style={{ background: s.swatch }} />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="panel-row">
          <span className="lbl">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>
            Due
          </span>
          <div>
            <input
              type="date"
              className="date-input"
              value={task.due_date ? task.due_date.slice(0, 10) : ''}
              onChange={e => onChange({ due_date: e.target.value ? new Date(e.target.value + 'T12:00:00').toISOString() : '' })}
            />
          </div>
        </div>

        <div className="panel-row" style={{ borderBottom: 0 }}>
          <span className="lbl">Created</span>
          <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: 12, color: 'var(--ink-3)' }}>
            {new Date(task.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
          </span>
        </div>
      </div>

      <div className="panel-foot">
        <button className="btn danger" type="button" onClick={onDelete}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/></svg>
          Delete
        </button>
        <button className="btn primary" type="button" onClick={onClose}>Done</button>
      </div>
    </>
  );
}
