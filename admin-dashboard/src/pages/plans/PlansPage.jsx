import { useState } from 'react';
import toast from 'react-hot-toast';
import plansService from '../../services/api/plans';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import { PLAN_CYCLE_MAP } from '../../utils/constants';

const emptyPlan = { nameEn: '', nameAr: '', descriptionEn: '', descriptionAr: '', cycle: 'MONTHLY', price: '', currency: 'SAR', isActive: true, sortOrder: 0 };

export default function PlansPage() {
  const { data, meta, loading, error, fetchData, changePage } = useDataFetcher(plansService.getAll, { page: 1, pageSize: 50 });
  const [formModal, setFormModal] = useState({ open: false, plan: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, loading: false });
  const [formData, setFormData] = useState(emptyPlan);
  const [saving, setSaving] = useState(false);

  const openCreate = () => { setFormData(emptyPlan); setFormModal({ open: true, plan: null }); };
  const openEdit = (plan) => {
    setFormData({ nameEn: plan.nameEn, nameAr: plan.nameAr, descriptionEn: plan.descriptionEn || '', descriptionAr: plan.descriptionAr || '', cycle: plan.cycle, price: plan.price, currency: plan.currency, isActive: plan.isActive, sortOrder: plan.sortOrder || 0 });
    setFormModal({ open: true, plan });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData, price: parseFloat(formData.price), sortOrder: parseInt(formData.sortOrder) };
      if (formModal.plan) {
        await plansService.update(formModal.plan.id, payload);
        toast.success('تم تحديث الباقة');
      } else {
        await plansService.create(payload);
        toast.success('تم إنشاء الباقة');
      }
      setFormModal({ open: false, plan: null });
      fetchData();
    } catch { /* handled */ }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    try {
      await plansService.delete(deleteDialog.id);
      toast.success('تم حذف الباقة');
      setDeleteDialog({ open: false, id: null, loading: false });
      fetchData();
    } catch { setDeleteDialog((prev) => ({ ...prev, loading: false })); }
  };

  const columns = [
    { key: 'nameAr', label: 'الاسم (عربي)', render: (v) => <span className="font-medium">{v}</span> },
    { key: 'nameEn', label: 'الاسم (إنجليزي)' },
    { key: 'cycle', label: 'الدورة', render: (v) => PLAN_CYCLE_MAP[v]?.label || v },
    { key: 'price', label: 'السعر', render: (v, row) => `${v} ${row.currency}` },
    { key: 'isActive', label: 'الحالة', render: (v) => <StatusBadge label={v ? 'نشط' : 'غير نشط'} color={v ? 'green' : 'gray'} /> },
    { key: '_count', label: 'المشتركين', render: (v) => v?.subscriptions ?? 0 },
    { key: 'actions', label: '', render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={(e) => { e.stopPropagation(); openEdit(row); }} className="text-primary-600 hover:underline text-xs">تعديل</button>
        <button onClick={(e) => { e.stopPropagation(); setDeleteDialog({ open: true, id: row.id, loading: false }); }} className="text-red-600 hover:underline text-xs">حذف</button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="إدارة الباقات" subtitle={`${meta.totalItems || 0} باقة`} actions={<button className="btn-primary" onClick={openCreate}>+ إضافة باقة</button>} />
      <div className="card">
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد باقات" />
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={formModal.open} onClose={() => setFormModal({ open: false, plan: null })} title={formModal.plan ? 'تعديل الباقة' : 'إضافة باقة جديدة'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label-field">الاسم (عربي)</label><input className="input-field" value={formData.nameAr} onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })} required /></div>
            <div><label className="label-field">الاسم (إنجليزي)</label><input className="input-field" dir="ltr" value={formData.nameEn} onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })} required /></div>
            <div><label className="label-field">الوصف (عربي)</label><textarea className="input-field" rows={2} value={formData.descriptionAr} onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })} /></div>
            <div><label className="label-field">الوصف (إنجليزي)</label><textarea className="input-field" dir="ltr" rows={2} value={formData.descriptionEn} onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })} /></div>
            <div><label className="label-field">الدورة</label><select className="input-field" value={formData.cycle} onChange={(e) => setFormData({ ...formData, cycle: e.target.value })}><option value="MONTHLY">شهري</option><option value="YEARLY">سنوي</option></select></div>
            <div><label className="label-field">السعر</label><input className="input-field" type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required dir="ltr" /></div>
            <div><label className="label-field">الترتيب</label><input className="input-field" type="number" value={formData.sortOrder} onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })} dir="ltr" /></div>
            <div className="flex items-center gap-2 pt-6"><input type="checkbox" id="isActive" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} /><label htmlFor="isActive" className="text-sm">نشط</label></div>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button type="button" className="btn-secondary" onClick={() => setFormModal({ open: false, plan: null })}>إلغاء</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null, loading: false })} onConfirm={handleDelete} title="حذف الباقة" message="هل أنت متأكد من حذف هذه الباقة؟" loading={deleteDialog.loading} />
    </div>
  );
}

