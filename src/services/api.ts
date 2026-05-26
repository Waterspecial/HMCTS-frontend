import axios from 'axios';
import type { Task, CreateTaskPayload, TaskStatus } from '../types/task';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
});

export async function getAllTasks(): Promise<Task[]> {
  const res = await api.get('/api/tasks');
  return res.data.data;
}

export async function getTaskById(id: string): Promise<Task> {
  const res = await api.get(`/api/tasks/${id}`);
  return res.data.data;
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const res = await api.post('/api/tasks', payload);
  return res.data.data;
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  const res = await api.patch(`/api/tasks/${id}/status`, { status });
  return res.data.data;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/api/tasks/${id}`);
}
