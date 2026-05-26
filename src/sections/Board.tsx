import type { Task, TaskStatus } from '../types/task';
import TaskCard from '../components/TaskCard';

const COLUMNS = [
  { id: 'todo' as TaskStatus,        label: 'To do',       },
  { id: 'in-progress' as TaskStatus, label: 'In progress', },
  { id: 'completed' as TaskStatus,   label: 'Completed',   },
];

const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="M12 5v14M5 12h14"/>
  </svg>
);

interface Props {
  tasks: Task[];
  onCardClick: (id: string) => void;
  onColAdd: (status: TaskStatus) => void;
}

export default function Board({ tasks, onCardClick, onColAdd }: Props) {
  return (
    <div className="view-wrap">
      <div className="board">
        {COLUMNS.map(col => {
          const list = tasks.filter(t => t.status === col.id);
          return (
            <div className="col" key={col.id}>
              <div className="col-head" data-status={col.id}>
                <h3>{col.label}</h3>
                <span className="count">({list.length})</span>
                <span className="spacer" />
                <button
                  className="col-add"
                  onClick={() => onColAdd(col.id)}
                  aria-label={`Add task to ${col.label}`}
                >
                  <PlusIcon />
                </button>
              </div>

              <div className="col-body">
                {list.map(t => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    onClick={() => onCardClick(t.id)}
                  />
                ))}
                {list.length === 0 && (
                  <button className="quick-add" onClick={() => onColAdd(col.id)}>
                    <div className="plus"><PlusIcon /></div>
                    <span>Add a task…</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
