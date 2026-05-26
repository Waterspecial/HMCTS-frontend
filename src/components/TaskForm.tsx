import { useState, useEffect } from 'react';
import type { Task, CreateTaskPayload, TaskStatus } from '../types/task';

interface Props {
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
  onClose: () => void;
  existingTask?: Task;
}

export default function TaskForm({ onSubmit, onClose, existingTask }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existingTask) {
      setTitle(existingTask.title);
      setDescription(existingTask.description || '');
      setStatus(existingTask.status);
      setDueDate(existingTask.due_date.slice(0, 16));
    }
  }, [existingTask]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!dueDate) {
      setError('Due date is required');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        due_date: new Date(dueDate).toISOString(),
      });
      onClose();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal modal-open">
      <div className="modal-box w-full max-w-lg">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">
            {existingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button className="btn btn-sm btn-ghost" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Title <span className="text-error">*</span></span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="e.g. Review appeal documents"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={255}
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Description <span className="text-base-content/50">(optional)</span></span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              placeholder="Add any additional details..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={1000}
              rows={3}
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Status</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={status}
              onChange={e => setStatus(e.target.value as TaskStatus)}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Due date <span className="text-error">*</span></span>
            </label>
            <input
              type="datetime-local"
              className="input input-bordered w-full"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button type="submit" className="btn btn-success text-white flex-1" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm" /> : existingTask ? 'Save changes' : 'Create task'}
            </button>
            <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}
