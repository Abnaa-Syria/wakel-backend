import adminLogsService from '../../services/api/adminLogs';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import SearchFilter from '../../components/filters/SearchFilter';

export default function AdminLogsPage() {
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(adminLogsService.getAll, { page: 1, pageSize: 30 });

  const columns = [
    { key: 'admin', label: 'المدير', render: (v) => (
      <div>
        <p className="font-medium" dir="ltr">{v?.email || '—'}</p>
        <p className="text-xs text-gray-400">{v?.role}</p>
      </div>
    )},
    { key: 'action', label: 'الإجراء', render: (v) => <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{v}</span> },
    { key: 'entity', label: 'الكيان', render: (v) => <span className="font-mono text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{v}</span> },
    { key: 'entityId', label: 'معرف الكيان', render: (v) => v ? <span className="text-xs font-mono" dir="ltr">{v.substring(0, 8)}...</span> : '—' },
    { key: 'details', label: 'التفاصيل', render: (v) => v ? <span className="text-xs text-gray-500">{v.method} {v.path}</span> : '—' },
    { key: 'ipAddress', label: 'IP', render: (v) => <span className="text-xs font-mono" dir="ltr">{v || '—'}</span> },
    { key: 'createdAt', label: 'التاريخ', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—' },
  ];

  return (
    <div>
      <PageHeader title="سجل العمليات" subtitle={`${meta.totalItems || 0} عملية مسجلة`} />
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <SearchFilter placeholder="بحث بالكيان أو الإجراء..." onSearch={(search) => applyFilters({ search })} />
          </div>
          <select className="input-field w-auto" onChange={(e) => applyFilters({ entity: e.target.value || undefined })}>
            <option value="">كل الكيانات</option>
            <option value="User">User</option>
            <option value="Lawyer">Lawyer</option>
            <option value="Request">Request</option>
            <option value="Review">Review</option>
            <option value="Plan">Plan</option>
            <option value="Setting">Setting</option>
            <option value="Payment">Payment</option>
          </select>
        </div>
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد عمليات مسجلة" />
      </div>
    </div>
  );
}

