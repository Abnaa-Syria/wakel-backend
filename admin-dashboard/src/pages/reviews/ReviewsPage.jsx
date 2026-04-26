import { useState } from 'react';
import toast from 'react-hot-toast';
import reviewsService from '../../services/api/reviews';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { REVIEW_STATUS_MAP } from '../../utils/constants';

export default function ReviewsPage() {
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(reviewsService.getAll, { page: 1, pageSize: 20 });
  const [actionDialog, setActionDialog] = useState({ open: false, id: null, action: '', loading: false });

  const handleAction = async () => {
    setActionDialog((prev) => ({ ...prev, loading: true }));
    try {
      await reviewsService.moderate(actionDialog.id, { moderationStatus: actionDialog.action });
      toast.success('تم تحديث حالة التقييم');
      setActionDialog({ open: false, id: null, action: '', loading: false });
      fetchData();
    } catch { setActionDialog((prev) => ({ ...prev, loading: false })); }
  };

  const columns = [
    { key: 'score', label: 'التقييم', render: (v) => (
      <div className="flex items-center gap-1">
        {'★'.repeat(v)}{'☆'.repeat(5 - v)}
        <span className="text-xs text-gray-500 mr-1">({v})</span>
      </div>
    )},
    { key: 'title', label: 'العنوان', render: (v) => v || '—' },
    { key: 'comment', label: 'التعليق', render: (v) => v ? <span className="truncate max-w-[200px] inline-block text-gray-600">{v}</span> : '—' },
    { key: 'lawyer', label: 'المحامي', render: (_, row) => row.lawyerProfile?.displayName || '—' },
    { key: 'client', label: 'العميل', render: (_, row) => row.clientProfile?.displayName || '—' },
    { key: 'moderationStatus', label: 'الحالة', render: (v) => <StatusBadge label={REVIEW_STATUS_MAP[v]?.label || v} color={REVIEW_STATUS_MAP[v]?.color || 'gray'} /> },
    { key: 'createdAt', label: 'التاريخ', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA') : '—' },
    { key: 'actions', label: '', render: (_, row) => (
      <div className="flex gap-2">
        {row.moderationStatus !== 'APPROVED' && (
          <button onClick={(e) => { e.stopPropagation(); setActionDialog({ open: true, id: row.id, action: 'APPROVED', loading: false }); }} className="text-green-600 hover:underline text-xs">قبول</button>
        )}
        {row.moderationStatus !== 'REJECTED' && (
          <button onClick={(e) => { e.stopPropagation(); setActionDialog({ open: true, id: row.id, action: 'REJECTED', loading: false }); }} className="text-red-600 hover:underline text-xs">رفض</button>
        )}
        {row.moderationStatus !== 'HIDDEN' && (
          <button onClick={(e) => { e.stopPropagation(); setActionDialog({ open: true, id: row.id, action: 'HIDDEN', loading: false }); }} className="text-gray-600 hover:underline text-xs">إخفاء</button>
        )}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="إدارة التقييمات" subtitle={`${meta.totalItems || 0} تقييم`} />
      <div className="card">
        <div className="mb-4">
          <select className="input-field w-auto" onChange={(e) => applyFilters({ moderationStatus: e.target.value || undefined })}>
            <option value="">كل الحالات</option>
            {Object.entries(REVIEW_STATUS_MAP).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد تقييمات" />
      </div>

      <ConfirmDialog
        isOpen={actionDialog.open}
        onClose={() => setActionDialog({ open: false, id: null, action: '', loading: false })}
        onConfirm={handleAction}
        title="تغيير حالة التقييم"
        message={`هل تريد تغيير حالة هذا التقييم إلى "${REVIEW_STATUS_MAP[actionDialog.action]?.label || ''}"؟`}
        variant={actionDialog.action === 'APPROVED' ? 'success' : actionDialog.action === 'REJECTED' ? 'danger' : 'primary'}
        loading={actionDialog.loading}
      />
    </div>
  );
}

