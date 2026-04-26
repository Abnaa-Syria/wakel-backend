import { useState } from 'react';
import toast from 'react-hot-toast';
import requestsService from '../../services/api/requests';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import SearchFilter from '../../components/filters/SearchFilter';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { REQUEST_STATUS_MAP, REQUEST_TYPE_MAP } from '../../utils/constants';

export default function RequestsPage() {
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(requestsService.getAll, { page: 1, pageSize: 20 });
  const [detailModal, setDetailModal] = useState({ open: false, request: null });
  const [cancelDialog, setCancelDialog] = useState({ open: false, id: null, loading: false });

  const handleCancel = async () => {
    setCancelDialog((prev) => ({ ...prev, loading: true }));
    try {
      await requestsService.cancel(cancelDialog.id);
      toast.success('تم إلغاء الطلب');
      setCancelDialog({ open: false, id: null, loading: false });
      fetchData();
    } catch { setCancelDialog((prev) => ({ ...prev, loading: false })); }
  };

  const columns = [
    { key: 'title', label: 'العنوان', render: (v) => <span className="font-medium">{v || '—'}</span> },
    { key: 'requestType', label: 'النوع', render: (v) => REQUEST_TYPE_MAP[v]?.label || v },
    { key: 'status', label: 'الحالة', render: (v) => <StatusBadge label={REQUEST_STATUS_MAP[v]?.label || v} color={REQUEST_STATUS_MAP[v]?.color || 'gray'} /> },
    { key: 'client', label: 'العميل', render: (_, row) => row.clientProfile?.displayName || '—' },
    { key: 'specialization', label: 'التخصص', render: (_, row) => row.specialization?.nameAr || '—' },
    { key: 'governorate', label: 'المحافظة', render: (_, row) => row.governorate?.nameAr || '—' },
    { key: 'budget', label: 'الميزانية', render: (_, row) => row.budgetMin || row.budgetMax ? `${row.budgetMin || 0} - ${row.budgetMax || 0} ريال` : '—' },
    { key: 'createdAt', label: 'التاريخ', render: (v) => v ? new Date(v).toLocaleDateString('ar-SA') : '—' },
    { key: 'actions', label: '', render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={(e) => { e.stopPropagation(); setDetailModal({ open: true, request: row }); }} className="text-primary-600 hover:underline text-xs">عرض</button>
        {['OPEN', 'PUBLISHED'].includes(row.status) && (
          <button onClick={(e) => { e.stopPropagation(); setCancelDialog({ open: true, id: row.id, loading: false }); }} className="text-red-600 hover:underline text-xs">إلغاء</button>
        )}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="إدارة الطلبات القانونية" subtitle={`${meta.totalItems || 0} طلب`} />
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <SearchFilter placeholder="بحث بالعنوان..." onSearch={(search) => applyFilters({ search })} />
          </div>
          <select className="input-field w-auto" onChange={(e) => applyFilters({ status: e.target.value || undefined })}>
            <option value="">كل الحالات</option>
            {Object.entries(REQUEST_STATUS_MAP).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
          </select>
          <select className="input-field w-auto" onChange={(e) => applyFilters({ requestType: e.target.value || undefined })}>
            <option value="">كل الأنواع</option>
            {Object.entries(REQUEST_TYPE_MAP).map(([key, val]) => <option key={key} value={key}>{val.label}</option>)}
          </select>
        </div>
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد طلبات" />
      </div>

      <Modal isOpen={detailModal.open} onClose={() => setDetailModal({ open: false, request: null })} title="تفاصيل الطلب" size="lg">
        {detailModal.request && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-gray-500">العنوان:</span> <span className="font-medium">{detailModal.request.title}</span></div>
              <div><span className="text-gray-500">النوع:</span> {REQUEST_TYPE_MAP[detailModal.request.requestType]?.label}</div>
              <div><span className="text-gray-500">الحالة:</span> <StatusBadge label={REQUEST_STATUS_MAP[detailModal.request.status]?.label} color={REQUEST_STATUS_MAP[detailModal.request.status]?.color} /></div>
              <div><span className="text-gray-500">التخصص:</span> {detailModal.request.specialization?.nameAr || '—'}</div>
              <div><span className="text-gray-500">المحافظة:</span> {detailModal.request.governorate?.nameAr || '—'}</div>
              <div><span className="text-gray-500">الميزانية:</span> {detailModal.request.budgetMin} - {detailModal.request.budgetMax} ريال</div>
            </div>
            {detailModal.request.description && (
              <div>
                <span className="text-gray-500">الوصف:</span>
                <p className="mt-1 text-gray-700 leading-relaxed">{detailModal.request.description}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={cancelDialog.open} onClose={() => setCancelDialog({ open: false, id: null, loading: false })} onConfirm={handleCancel} title="إلغاء الطلب" message="هل أنت متأكد من إلغاء هذا الطلب؟" loading={cancelDialog.loading} />
    </div>
  );
}

