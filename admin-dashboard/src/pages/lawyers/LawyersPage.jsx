import { useNavigate } from 'react-router-dom';
import lawyersService from '../../services/api/lawyers';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import SearchFilter from '../../components/filters/SearchFilter';
import StatusBadge from '../../components/common/StatusBadge';
import { ONBOARDING_STATUS_MAP, VERIFICATION_STATUS_MAP } from '../../utils/constants';

export default function LawyersPage() {
  const navigate = useNavigate();
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(lawyersService.getAll, { page: 1, pageSize: 20 });

  const columns = [
    { key: 'displayName', label: 'الاسم', render: (_, row) => (
      <div className="flex items-center gap-3">
        {row.profileImageUrl ? (
          <img src={row.profileImageUrl} className="w-8 h-8 rounded-full object-cover" alt="" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-bold">
            {(row.displayName || row.firstName || '?')[0]}
          </div>
        )}
        <div>
          <p className="font-medium text-gray-900">{row.displayName || `${row.firstName || ''} ${row.lastName || ''}`}</p>
          <p className="text-xs text-gray-400" dir="ltr">{row.user?.email}</p>
        </div>
      </div>
    )},
    { key: 'specializations', label: 'التخصص', render: (_, row) => (
      row.specializations?.slice(0, 2).map((s) => s.specialization?.nameAr).join('، ') || '—'
    )},
    { key: 'yearsOfExperience', label: 'الخبرة', render: (v) => v ? `${v} سنة` : '—' },
    { key: 'onboardingStatus', label: 'حالة التسجيل', render: (v) => {
      const s = ONBOARDING_STATUS_MAP[v] || { label: v, color: 'gray' };
      return <StatusBadge label={s.label} color={s.color} />;
    }},
    { key: 'verificationStatus', label: 'التوثيق', render: (v) => {
      const s = VERIFICATION_STATUS_MAP[v] || { label: v, color: 'gray' };
      return <StatusBadge label={s.label} color={s.color} />;
    }},
    { key: 'profileCompleteness', label: 'الاكتمال', render: (v) => (
      <div className="flex items-center gap-2">
        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${v || 0}%` }} />
        </div>
        <span className="text-xs text-gray-500">{v || 0}%</span>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="إدارة المحامين" subtitle={`${meta.totalItems || 0} محامي`} />

      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <SearchFilter placeholder="بحث بالاسم أو البريد..." onSearch={(search) => applyFilters({ search })} />
          </div>
          <select className="input-field w-auto" onChange={(e) => applyFilters({ onboardingStatus: e.target.value || undefined })}>
            <option value="">كل الحالات</option>
            {Object.entries(ONBOARDING_STATUS_MAP).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
        </div>
        <DataTable
          columns={columns}
          data={data}
          meta={meta}
          loading={loading}
          error={error}
          onPageChange={changePage}
          onRetry={fetchData}
          onRowClick={(row) => navigate(`/lawyers/${row.id}`)}
          emptyTitle="لا يوجد محامين"
        />
      </div>
    </div>
  );
}

