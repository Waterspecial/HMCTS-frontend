import type { Task, TaskStatus } from '../types/task';

interface Props {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const statusConfig: Record<TaskStatus, { label: string; badge: string }> = {
  'todo': { label: 'To Do', badge: 'badge-ghost' },
  'in-progress': { label: 'In Progress', badge: 'badge-warning' },
  'completed': { label: 'Completed', badge: 'badge-success' },
};

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }: Props) {
  const due = new Date(task.due_date);
  const isOverdue = due < new Date() && task.status !== 'completed';
  const formattedDate = due.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  const { label, badge } = statusConfig[task.status];

  return (
    <div className={`card bg-base-100 shadow-sm border-l-4 ${
      task.status === 'completed' ? 'border-success opacity-80' :
      isOverdue ? 'border-error' : 'border-primary'
    }`}>
      <div className="card-body p-5">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 min-w-0">
            <h3 className={`card-title text-base font-bold mb-1 ${task.status === 'completed' ? 'line-through text-base-content/50' : ''}`}>
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm text-base-content/60 mb-3">{task.description}</p>
            )}
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`badge ${badge} badge-sm font-semibold`}>{label}</span>
              <span className={`text-xs ${isOverdue ? 'text-error font-bold' : 'text-base-content/50'}`}>
                {isOverdue ? '⚠ Overdue · ' : 'Due: '}{formattedDate}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <select
              className="select select-bordered select-xs"
              value={task.status}
              onChange={e => onStatusChange(task.id, e.target.value as TaskStatus)}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button className="btn btn-xs btn-outline" onClick={() => onEdit(task)}>
              Edit
            </button>
            <button className="btn btn-xs btn-error btn-outline" onClick={() => onDelete(task)}>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
