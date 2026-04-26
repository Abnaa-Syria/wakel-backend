import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import ErrorState from '../common/ErrorState';
import Pagination from '../common/Pagination';

/**
 * Reusable data table component.
 * @param {Array} columns - [{ key, label, render?, className? }]
 * @param {Array} data - Array of row objects
 * @param {Object} meta - Pagination meta
 * @param {boolean} loading
 * @param {string} error
 * @param {Function} onPageChange
 * @param {Function} onRowClick
 * @param {Function} onRetry
 */
export default function DataTable({ columns, data, meta, loading, error, onPageChange, onRowClick, onRetry, emptyTitle, emptyDescription }) {
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (!data || data.length === 0) return <EmptyState title={emptyTitle || 'لا توجد بيانات'} description={emptyDescription} />;

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap ${col.headerClassName || ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={row.id || idx}
                className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {meta && <Pagination meta={meta} onPageChange={onPageChange} />}
    </div>
  );
}

