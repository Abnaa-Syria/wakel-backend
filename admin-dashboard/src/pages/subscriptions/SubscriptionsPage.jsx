import subscriptionsService from '../../services/api/subscriptions';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { SUBSCRIPTION_STATUS_MAP, PLAN_CYCLE_MAP } from '../../utils/constants';

export default function SubscriptionsPage() {
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(subscriptionsService.getAll, { page: 1, pageSize: 20 });

  const columns = [
    { key: 'lawyer', label: 'المحامي', render: (_, row) => (
      <div>
        <p className="font-medium">{row.lawyerProfile?.displayName || '—'}</p>
        <p className="text-xs text-gray-400" dir="ltr">{row.lawyerProfile?.user?.email}</p>
      </div>
    )},
    { key: 'plan', label: 'الباقة', render: (_, row) => (
      <div>
        <p className="font-medium">{row.plan?.nameAr || row.plan?.nameEn}</p>
        <p className="text-xs text-gray-400">{PLAN_CYCLE_MAP[row.plan?.cycle]?.label} — {row.plan?.price} ريال</p>
      </div>
    )},
    { key: 'status', label: 'الحالة', render: (v) => <StatusBadge label={SUBSCRIPTION_STATUS_MAP[v]?.label || v} color={SUBSCRIPTION_STATUS_MAP[v]?.color || 'gray'} /> },
    { key: 'startDate', label: 'تاريخ البدء', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA') : '—' },
    { key: 'endDate', label: 'تاريخ الانتهاء', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA') : '—' },
    { key: 'createdAt', label: 'تاريخ الإنشاء', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA') : '—' },
  ];

  return (
    <div>
      <PageHeader title="إدارة الاشتراكات" subtitle={`${meta.totalItems || 0} اشتراك`} />
      <div className="card">
        <div className="mb-4">
          <select className="input-field w-auto" onChange={(e) => applyFilters({ status: e.target.value || undefined })}>
            <option value="">كل الحالات</option>
            {Object.entries(SUBSCRIPTION_STATUS_MAP).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد اشتراكات" />
      </div>
    </div>
  );
}

