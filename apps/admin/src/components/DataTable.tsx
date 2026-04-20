'use client';

import { useState } from 'react';

export interface Column<T> {
  id: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

export interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

interface DataTableProps<T extends Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  onRowClick?: (row: T) => void;
  pagination?: PaginationProps;
  selectable?: boolean;
  onSelectionChange?: (selected: T[]) => void;
}

function SkeletonRow({ colCount }: { colCount: number }) {
  return (
    <tr>
      {Array.from({ length: colCount }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 rounded animate-pulse" style={{ background: '#E2E5EB', width: `${60 + Math.random() * 30}%` }} />
        </td>
      ))}
    </tr>
  );
}

export default function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading,
  onRowClick,
  pagination,
  selectable,
  onSelectionChange,
}: DataTableProps<T>) {
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const handleSort = (colId: string) => {
    if (sortBy === colId) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(colId);
      setSortDir('asc');
    }
  };

  const toggleAll = () => {
    if (selected.size === data.length) {
      setSelected(new Set());
      onSelectionChange?.([]);
    } else {
      const allIndexes = new Set(data.map((_, i) => i));
      setSelected(allIndexes);
      onSelectionChange?.(data);
    }
  };

  const toggleRow = (index: number) => {
    const next = new Set(selected);
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
    }
    setSelected(next);
    onSelectionChange?.(Array.from(next).map((i) => data[i]));
  };

  const totalPages = pagination ? Math.ceil(pagination.total / pagination.limit) : 1;
  const currentPage = pagination?.page ?? 1;

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr style={{ background: '#F5F6F9' }}>
              {selectable && (
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={selected.size === data.length && data.length > 0}
                    onChange={toggleAll}
                    className="w-4 h-4 accent-sawaarifly-navy"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={`px-4 py-3 text-left text-xs font-semibold whitespace-nowrap select-none ${
                    col.sortable ? 'cursor-pointer hover:bg-gray-200 transition-colors' : ''
                  }`}
                  style={{ color: '#8E95A4' }}
                  onClick={col.sortable ? () => handleSort(col.id) : undefined}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      <span className="text-gray-400">
                        {sortBy === col.id ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <SkeletonRow key={i} colCount={columns.length + (selectable ? 1 : 0)} />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-12 text-center"
                  style={{ color: '#8E95A4' }}
                >
                  <div className="text-3xl mb-2">🗂️</div>
                  <div className="font-semibold">Koi data nahi</div>
                  <div className="text-xs mt-1">No records found for this filter</div>
                </td>
              </tr>
            ) : (
              data.map((row, ri) => (
                <tr
                  key={ri}
                  className={`border-t border-gray-100 transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-blue-50/40' : ''
                  } ${selected.has(ri) ? 'bg-blue-50' : 'bg-white'}`}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {selectable && (
                    <td
                      className="px-4 py-3 w-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRow(ri);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(ri)}
                        onChange={() => toggleRow(ri)}
                        className="w-4 h-4 accent-sawaarifly-navy"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className="px-4 py-3 whitespace-nowrap"
                      style={{ color: '#0F1729' }}
                      onClick={col.id === 'actions' ? (e) => e.stopPropagation() : undefined}
                    >
                      {col.render ? col.render(row) : String(row[col.id] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 px-1">
          <div className="text-xs" style={{ color: '#8E95A4' }}>
            Showing {((currentPage - 1) * pagination.limit) + 1}–
            {Math.min(currentPage * pagination.limit, pagination.total)} of{' '}
            {pagination.total} records
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => pagination.onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              style={{ color: '#5A6478' }}
            >
              ← Prev
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => pagination.onPageChange(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    p === currentPage
                      ? 'text-white'
                      : 'border border-gray-200 hover:bg-gray-50'
                  }`}
                  style={
                    p === currentPage
                      ? { background: '#1B2D4F', color: '#fff' }
                      : { color: '#5A6478' }
                  }
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => pagination.onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              style={{ color: '#5A6478' }}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
