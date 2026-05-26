import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Task, TaskStatus, CreateTaskPayload } from './types/task';
import * as api from './services/api';
import Toolbar from './sections/Toolbar';
import Board from './sections/Board';
import CreateDialog from './components/CreateDialog';
import ConfirmDialog from './components/ConfirmDialog';
import SidePanel from './components/SidePanel';

type FilterStatus = 'all' | TaskStatus;

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [createDialog, setCreateDialog] = useState<{ status: TaskStatus } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      setError('');
      setTasks(await api.getAllTasks());
    } catch {
      setError('Failed to load tasks. Make sure the API is running on port 3001.');
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter(t => {
      if (q && !(t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q))) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      return true;
    });
  }, [tasks, query, statusFilter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: tasks.length, todo: 0, 'in-progress': 0, completed: 0 };
    for (const t of tasks) c[t.status] = (c[t.status] ?? 0) + 1;
    return c;
  }, [tasks]);

  async function handleCreate(payload: CreateTaskPayload) {
    try {
      const task = await api.createTask(payload);
      setTasks(prev => [task, ...prev]);
      setCreateDialog(null);
    } catch {
      setError('Failed to create task.');
    }
  }

  async function handlePanelChange(patch: Partial<Task>) {
    if (!openId) return;
    const original = tasks.find(t => t.id === openId);
    if (!original) return;
    setTasks(prev => prev.map(t => t.id === openId ? { ...t, ...patch } : t));
    try {
      if (patch.status && patch.status !== original.status) {
        await api.updateTaskStatus(openId, patch.status);
      }
    } catch {
      setTasks(prev => prev.map(t => t.id === openId ? original : t));
      setError('Failed to update task.');
    }
  }

  async function handleDelete() {
    if (!openId) return;
    try {
      await api.deleteTask(openId);
      setTasks(prev => prev.filter(t => t.id !== openId));
      setOpenId(null);
      setConfirmDelete(false);
    } catch {
      setError('Failed to delete task.');
    }
  }

  const openTask = openId ? tasks.find(t => t.id === openId) ?? null : null;

  return (
    <div className="app">
      {error && <div className="error-banner">{error}</div>}

      <Toolbar
        statusFilter={statusFilter}
        onFilterChange={setStatusFilter}
        query={query}
        onQueryChange={setQuery}
        counts={counts}
      />

      <Board
        tasks={filtered}
        onCardClick={setOpenId}
        onColAdd={status => setCreateDialog({ status })}
      />

      <button className="fab" onClick={() => setCreateDialog({ status: 'todo' })} aria-label="New task">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      </button>

      <CreateDialog
        open={!!createDialog}
        initialStatus={createDialog?.status ?? 'todo'}
        onClose={() => setCreateDialog(null)}
        onCreate={handleCreate}
      />

      <div className={`scrim ${openTask ? 'show' : ''}`} onClick={() => setOpenId(null)} />
      <aside className={`panel ${openTask ? 'show' : ''}`}>
        {openTask && (
          <SidePanel
            task={openTask}
            onChange={handlePanelChange}
            onClose={() => setOpenId(null)}
            onDelete={() => setConfirmDelete(true)}
          />
        )}
      </aside>

      {confirmDelete && openTask && (
        <ConfirmDialog
          message={`Are you sure you want to delete "${openTask.title}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  );
}
