import { useState } from 'react';
import toast from 'react-hot-toast';
import clientsService from '../../services/api/clients';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import SearchFilter from '../../components/filters/SearchFilter';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { USER_STATUS_MAP } from '../../utils/constants';

export default function ClientsPage() {
  const { data, meta, loading, error, fetchData, changePage, applyFilters } = useDataFetcher(clientsService.getAll, { page: 1, pageSize: 20 });
  const [detailModal, setDetailModal] = useState({ open: false, client: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await clientsService.delete(deleteDialog.id);
      toast.success('تم حذف العميل بنجاح');
      setDeleteDialog({ open: false, id: null });
      fetchData();
    } catch { /* handled */ }
    finally { setDeleteLoading(false); }
  };

  const columns = [
    { key: 'displayName', label: 'الاسم', render: (_, row) => row.displayName || `${row.firstName || ''} ${row.lastName || ''}`.trim() || '—' },
    { key: 'email', label: 'البريد الإلكتروني', render: (_, row) => <span dir="ltr">{row.user?.email || '—'}</span> },
    { key: 'phone', label: 'الهاتف', render: (_, row) => <span dir="ltr">{row.user?.phone || '—'}</span> },
    {
      key: 'status', label: 'الحالة', render: (_, row) => {
        const s = USER_STATUS_MAP[row.user?.status] || { label: row.user?.status, color: 'gray' };
        return <StatusBadge label={s.label} color={s.color} />;
      },
    },
    {
      key: 'createdAt', label: 'تاريخ التسجيل',
      render: (_, row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString('ar-SA') : '—',
    },
    {
      key: 'actions', label: 'إجراءات', render: (_, row) => (
        <div className="flex gap-2">
          <button onClick={(e) => { e.stopPropagation(); setDetailModal({ open: true, client: row }); }} className="text-primary-600 hover:underline text-xs">عرض</button>
          <button onClick={(e) => { e.stopPropagation(); setDeleteDialog({ open: true, id: row.id }); }} className="text-red-600 hover:underline text-xs">حذف</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="إدارة العملاء" subtitle={`${meta.totalItems || 0} عميل`} />

      <div className="card">
        <div className="mb-4">
          <SearchFilter placeholder="بحث بالاسم أو البريد..." onSearch={(search) => applyFilters({ search })} />
        </div>
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا يوجد عملاء" />
      </div>

      {/* Detail Modal */}
      <Modal isOpen={detailModal.open} onClose={() => setDetailModal({ open: false, client: null })} title="تفاصيل العميل" size="md">
        {detailModal.client && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-gray-500">الاسم:</span> <span className="font-medium">{detailModal.client.displayName || `${detailModal.client.firstName || ''} ${detailModal.client.lastName || ''}`}</span></div>
              <div><span className="text-gray-500">البريد:</span> <span className="font-medium" dir="ltr">{detailModal.client.user?.email}</span></div>
              <div><span className="text-gray-500">الهاتف:</span> <span className="font-medium" dir="ltr">{detailModal.client.user?.phone || '—'}</span></div>
              <div><span className="text-gray-500">الحالة:</span> <StatusBadge label={USER_STATUS_MAP[detailModal.client.user?.status]?.label || '—'} color={USER_STATUS_MAP[detailModal.client.user?.status]?.color || 'gray'} /></div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })} onConfirm={handleDelete} title="حذف العميل" message="هل أنت متأكد من حذف هذا العميل؟ لا يمكن التراجع عن هذا الإجراء." loading={deleteLoading} />
    </div>
  );
}

