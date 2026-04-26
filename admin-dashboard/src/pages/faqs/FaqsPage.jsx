import { useState } from 'react';
import toast from 'react-hot-toast';
import faqsService from '../../services/api/faqs';
import useDataFetcher from '../../hooks/useDataFetcher';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';

const emptyFaq = { questionEn: '', questionAr: '', answerEn: '', answerAr: '', category: '', isActive: true, sortOrder: 0 };

export default function FaqsPage() {
  const { data, meta, loading, error, fetchData, changePage } = useDataFetcher(faqsService.getAll, { page: 1, pageSize: 50 });
  const [formModal, setFormModal] = useState({ open: false, faq: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, loading: false });
  const [formData, setFormData] = useState(emptyFaq);
  const [saving, setSaving] = useState(false);

  const openCreate = () => { setFormData(emptyFaq); setFormModal({ open: true, faq: null }); };
  const openEdit = (faq) => {
    setFormData({ questionEn: faq.questionEn, questionAr: faq.questionAr, answerEn: faq.answerEn, answerAr: faq.answerAr, category: faq.category || '', isActive: faq.isActive, sortOrder: faq.sortOrder || 0 });
    setFormModal({ open: true, faq });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData, sortOrder: parseInt(formData.sortOrder) };
      if (formModal.faq) {
        await faqsService.update(formModal.faq.id, payload);
        toast.success('تم تحديث السؤال');
      } else {
        await faqsService.create(payload);
        toast.success('تم إنشاء السؤال');
      }
      setFormModal({ open: false, faq: null });
      fetchData();
    } catch { /* handled */ }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    try {
      await faqsService.delete(deleteDialog.id);
      toast.success('تم حذف السؤال');
      setDeleteDialog({ open: false, id: null, loading: false });
      fetchData();
    } catch { setDeleteDialog((prev) => ({ ...prev, loading: false })); }
  };

  const columns = [
    { key: 'questionAr', label: 'السؤال (عربي)', render: (v) => <span className="font-medium">{v}</span> },
    { key: 'category', label: 'التصنيف', render: (v) => v || '—' },
    { key: 'isActive', label: 'الحالة', render: (v) => <StatusBadge label={v ? 'نشط' : 'غير نشط'} color={v ? 'green' : 'gray'} /> },
    { key: 'sortOrder', label: 'الترتيب' },
    { key: 'actions', label: '', render: (_, row) => (
      <div className="flex gap-2">
        <button onClick={(e) => { e.stopPropagation(); openEdit(row); }} className="text-primary-600 hover:underline text-xs">تعديل</button>
        <button onClick={(e) => { e.stopPropagation(); setDeleteDialog({ open: true, id: row.id, loading: false }); }} className="text-red-600 hover:underline text-xs">حذف</button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="الأسئلة الشائعة" subtitle={`${meta.totalItems || 0} سؤال`} actions={<button className="btn-primary" onClick={openCreate}>+ إضافة سؤال</button>} />
      <div className="card">
        <DataTable columns={columns} data={data} meta={meta} loading={loading} error={error} onPageChange={changePage} onRetry={fetchData} emptyTitle="لا توجد أسئلة" />
      </div>

      <Modal isOpen={formModal.open} onClose={() => setFormModal({ open: false, faq: null })} title={formModal.faq ? 'تعديل السؤال' : 'إضافة سؤال جديد'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div><label className="label-field">السؤال (عربي)</label><input className="input-field" value={formData.questionAr} onChange={(e) => setFormData({ ...formData, questionAr: e.target.value })} required /></div>
          <div><label className="label-field">الإجابة (عربي)</label><textarea className="input-field" rows={3} value={formData.answerAr} onChange={(e) => setFormData({ ...formData, answerAr: e.target.value })} required /></div>
          <div><label className="label-field">السؤال (إنجليزي)</label><input className="input-field" dir="ltr" value={formData.questionEn} onChange={(e) => setFormData({ ...formData, questionEn: e.target.value })} required /></div>
          <div><label className="label-field">الإجابة (إنجليزي)</label><textarea className="input-field" dir="ltr" rows={3} value={formData.answerEn} onChange={(e) => setFormData({ ...formData, answerEn: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="label-field">التصنيف</label><input className="input-field" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /></div>
            <div><label className="label-field">الترتيب</label><input className="input-field" type="number" value={formData.sortOrder} onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })} dir="ltr" /></div>
            <div className="flex items-center gap-2 pt-6"><input type="checkbox" id="faqActive" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} /><label htmlFor="faqActive" className="text-sm">نشط</label></div>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button type="button" className="btn-secondary" onClick={() => setFormModal({ open: false, faq: null })}>إلغاء</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null, loading: false })} onConfirm={handleDelete} title="حذف السؤال" message="هل أنت متأكد من حذف هذا السؤال؟" loading={deleteDialog.loading} />
    </div>
  );
}

