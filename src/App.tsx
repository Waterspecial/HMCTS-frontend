import { useState, useEffect, useCallback } from 'react';
import type { Task, TaskStatus, CreateTaskPayload } from './types/task';
import * as api from './services/api';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';
import ConfirmDialog from './components/ConfirmDialog';

type FilterStatus = 'all' | TaskStatus;

const FILTERS: { label: string; value: FilterStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Completed', value: 'completed' },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [deletingTask, setDeletingTask] = useState<Task | undefined>();

  const fetchTasks = useCallback(async () => {
    try {
      setError('');
      const data = await api.getAllTasks();
      setTasks(data);
    } catch {
      setError('Failed to load tasks. Make sure the API is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  async function handleCreate(payload: CreateTaskPayload) {
    const task = await api.createTask(payload);
    setTasks(prev => [task, ...prev]);
  }

  async function handleEdit(payload: CreateTaskPayload) {
    if (!editingTask) return;
    const updated = await api.updateTaskStatus(editingTask.id, payload.status ?? editingTask.status);
    const fresh = await api.getAllTasks();
    setTasks(fresh);
    void updated;
  }

  async function handleStatusChange(id: string, status: TaskStatus) {
    await api.updateTaskStatus(id, status);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  }

  async function handleDelete() {
    if (!deletingTask) return;
    await api.deleteTask(deletingTask.id);
    setTasks(prev => prev.filter(t => t.id !== deletingTask.id));
    setDeletingTask(undefined);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingTask(undefined);
  }

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header */}
      <header className="bg-neutral text-neutral-content shadow-md">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-3 h-8 bg-primary rounded-sm" />
          <div>
            <div className="text-xs font-semibold tracking-widest uppercase opacity-70">HM Courts &amp; Tribunals Service</div>
            <div className="text-lg font-bold leading-tight">Task Manager</div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Page top */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Caseworker Tasks</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + New Task
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="alert alert-error mb-6">
            <span>{error}</span>
          </div>
        )}

        {/* Filter tabs */}
        <div className="tabs tabs-bordered mb-6">
          {FILTERS.map(f => {
            const count = f.value === 'all' ? tasks.length : tasks.filter(t => t.status === f.value).length;
            return (
              <button
                key={f.value}
                className={`tab tab-bordered font-semibold ${filter === f.value ? 'tab-active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
                <span className="ml-2 badge badge-sm">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Task list */}
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-base-content/50">
            <p className="text-lg">No tasks found.</p>
            {filter === 'all' && (
              <p className="text-sm mt-1">Click <strong>+ New Task</strong> to get started.</p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onEdit={openEdit}
                onDelete={setDeletingTask}
              />
            ))}
          </div>
        )}
      </main>

      {/* Task form modal */}
      {showForm && (
        <TaskForm
          onSubmit={editingTask ? handleEdit : handleCreate}
          onClose={closeForm}
          existingTask={editingTask}
        />
      )}

      {/* Delete confirmation */}
      {deletingTask && (
        <ConfirmDialog
          title="Delete task"
          message={`Are you sure you want to delete "${deletingTask.title}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTask(undefined)}
        />
      )}
    </div>
  );
}
