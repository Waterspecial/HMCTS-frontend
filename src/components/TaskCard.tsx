import type { Task } from '../types/task';

interface Props {
  task: Task;
  onClick: () => void;
}

function formatDue(isoDate: string): { label: string; tone: string } {
  const day = 86400000;
  const now = new Date();
  const d = new Date(isoDate);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((target - today) / day);
  if (diff === 0) return { label: 'Today', tone: 'urgent' };
  if (diff === 1) return { label: 'Tomorrow', tone: 'soon' };
  if (diff === -1) return { label: 'Yesterday', tone: 'urgent' };
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, tone: 'urgent' };
  if (diff < 7) return { label: `In ${diff}d`, tone: '' };
  return { label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), tone: '' };
}

export default function TaskCard({ task, onClick }: Props) {
  const isDone = task.status === 'completed';
  const due = task.due_date ? formatDue(task.due_date) : null;

  return (
    <div
      className={[
        'card',
        isDone ? 'done' : '',
        !task.description ? 'no-desc' : '',
        !task.due_date ? 'no-date' : '',
      ].filter(Boolean).join(' ')}
      onClick={onClick}
    >
      {due && (
        <div className="card-top">
          <span className={`date-chip ${due.tone}`}>
            {(due.tone === 'urgent' || due.tone === 'soon') && <span className="pulse" />}
            {due.label}
          </span>
        </div>
      )}
      <h4 className="title">{task.title}</h4>
      {task.description && <p className="desc">{task.description}</p>}
    </div>
  );
}
