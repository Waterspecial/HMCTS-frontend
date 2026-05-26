import { useRef } from 'react';
import type { TaskStatus } from '../types/task';

const FILTERS = [
  { value: 'all',         label: 'All',         swatch: null },
  { value: 'todo',        label: 'To do',       swatch: '#f5c842' },
  { value: 'in-progress', label: 'In progress', swatch: '#c5b8f0' },
  { value: 'completed',   label: 'Completed',   swatch: '#b9d39a' },
] as const;

type FilterStatus = 'all' | TaskStatus;

interface Props {
  statusFilter: FilterStatus;
  onFilterChange: (f: FilterStatus) => void;
  query: string;
  onQueryChange: (q: string) => void;
  counts: Record<string, number>;
}

export default function Toolbar({ statusFilter, onFilterChange, query, onQueryChange, counts }: Props) {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <div className="toolbar">
      <div className="filters">
        {FILTERS.map(f => (
          <button
            key={f.value}
            className={`pill ${statusFilter === f.value ? 'active' : ''}`}
            onClick={() => onFilterChange(f.value)}
          >
            {f.swatch && <span className="swatch" style={{ background: f.swatch }} />}
            <span>{f.label}</span>
            <span className="count">{counts[f.value] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="search">
        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
        </svg>
        <input
          ref={searchRef}
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          placeholder="Search tasks…"
        />
      </div>
    </div>
  );
}
