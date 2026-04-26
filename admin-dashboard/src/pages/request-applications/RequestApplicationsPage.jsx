import requestApplicationsService from '../../services/api/requestApplications';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { APPLICATION_STATUS_MAP } from '../../utils/constants';

export default function RequestApplicationsPage() {
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(requestApplicationsService.getAll, { page: 1, pageSize: 20 });

  const columns = [
    { key: 'lawyer', label: 'المحامي', render: (_, row) => row.lawyerProfile?.displayName || '—' },
    { key: 'request', label: 'الطلب', render: (_, row) => row.legalRequest?.title || '—' },
    { key: 'proposedPrice', label: 'السعر المقترح', render: (v) => v ? `${v} ريال` : '—' },
    { key: 'status', label: 'الحالة', render: (v) => <StatusBadge label={APPLICATION_STATUS_MAP[v]?.label || v} color={APPLICATION_STATUS_MAP[v]?.color || 'gray'} /> },
    { key: 'submittedAt', label: 'تاريخ التقديم', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA') : '—' },
    { key: 'proposalMessage', label: 'الرسالة', render: (v) => v ? <span className="truncate max-w-[200px] inline-block">{v}</span> : '—' },
  ];

  return (
    <div>
      <PageHeader title="العروض المقدمة" subtitle={`${meta.totalItems || 0} عرض`} />
      <div className="card">
        <div className="mb-4">
          <select className="input-field w-auto" onChange={(e) => applyFilters({ status: e.target.value || undefined })}>
            <option value="">كل الحالات</option>
            {Object.entries(APPLICATION_STATUS_MAP).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد عروض" />
      </div>
    </div>
  );
}

