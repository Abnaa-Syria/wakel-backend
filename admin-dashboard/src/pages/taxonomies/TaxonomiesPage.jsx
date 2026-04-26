import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import taxonomiesService from '../../services/api/taxonomies';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TABS = [
  { key: 'countries', label: 'الدول', fetchFn: 'getCountries', createFn: 'createCountry', updateFn: 'updateCountry', deleteFn: 'deleteCountry' },
  { key: 'governorates', label: 'المحافظات', fetchFn: 'getGovernorates', createFn: 'createGovernorate', updateFn: 'updateGovernorate', deleteFn: 'deleteGovernorate' },
  { key: 'areas', label: 'المناطق', fetchFn: 'getAreas', createFn: 'createArea', updateFn: 'updateArea', deleteFn: 'deleteArea' },
  { key: 'specializations', label: 'التخصصات', fetchFn: 'getSpecializations', createFn: 'createSpecialization', updateFn: 'updateSpecialization', deleteFn: 'deleteSpecialization' },
  { key: 'languages', label: 'اللغات', fetchFn: 'getLanguages', createFn: 'createLanguage', updateFn: 'updateLanguage', deleteFn: 'deleteLanguage' },
];

export default function TaxonomiesPage() {
  const [activeTab, setActiveTab] = useState('countries');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formModal, setFormModal] = useState({ open: false, item: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, loading: false });
  const [formData, setFormData] = useState({ nameEn: '', nameAr: '', isActive: true, sortOrder: 0 });
  const [saving, setSaving] = useState(false);

  const tab = TABS.find((t) => t.key === activeTab);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taxonomiesService[tab.fetchFn]({ page: 1, pageSize: 100 });
      setData(res.data || []);
    } catch { /* handled */ }
    finally { setLoading(false); }
  }, [tab.fetchFn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setFormData({ nameEn: '', nameAr: '', isActive: true, sortOrder: 0, code: '', phoneCode: '', description: '', slug: '', countryId: '', governorateId: '' });
    setFormModal({ open: true, item: null });
  };

  const openEdit = (item) => {
    setFormData({
      nameEn: item.nameEn || '', nameAr: item.nameAr || '', isActive: item.isActive !== false, sortOrder: item.sortOrder || 0,
      code: item.code || '', slug: item.slug || '', phoneCode: item.phoneCode || '',
      countryId: item.countryId || '', governorateId: item.governorateId || '',
      description: item.description || '',
    });
    setFormModal({ open: true, item });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData, sortOrder: parseInt(formData.sortOrder) };
      Object.keys(payload).forEach((k) => { if (payload[k] === '') delete payload[k]; });
      if (formModal.item) {
        await taxonomiesService[tab.updateFn](formModal.item.id, payload);
        toast.success('تم التحديث');
      } else {
        await taxonomiesService[tab.createFn](payload);
        toast.success('تم الإنشاء');
      }
      setFormModal({ open: false, item: null });
      fetchData();
    } catch { /* handled */ }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    try {
      await taxonomiesService[tab.deleteFn](deleteDialog.id);
      toast.success('تم الحذف');
      setDeleteDialog({ open: false, id: null, loading: false });
      fetchData();
    } catch { setDeleteDialog((prev) => ({ ...prev, loading: false })); }
  };

  const columns = [
    { key: 'nameAr', label: 'الاسم (عربي)', render: (v) => <span className="font-medium">{v}</span> },
    { key: 'nameEn', label: 'الاسم (إنجليزي)' },
    ...(activeTab === 'countries' ? [{ key: 'code', label: 'الرمز' }, { key: 'phoneCode', label: 'رمز الهاتف' }] : []),
    ...(activeTab === 'specializations' ? [{ key: 'slug', label: 'Slug' }] : []),
    { key: 'isActive', label: 'الحالة', render: (v) => <StatusBadge label={v !== false ? 'نشط' : 'غير نشط'} color={v !== false ? 'green' : 'gray'} /> },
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
      <PageHeader title="إدارة التصنيفات" actions={<button className="btn-primary" onClick={openCreate}>+ إضافة</button>} />

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-gray-200 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === t.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <DataTable columns={columns} data={data} loading={false} error={null} onRetry={fetchData} emptyTitle={`لا توجد ${tab.label}`} />
        )}
      </div>

      <Modal isOpen={formModal.open} onClose={() => setFormModal({ open: false, item: null })} title={formModal.item ? `تعديل` : `إضافة`} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div><label className="label-field">الاسم (عربي)</label><input className="input-field" value={formData.nameAr} onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })} required /></div>
          <div><label className="label-field">الاسم (إنجليزي)</label><input className="input-field" dir="ltr" value={formData.nameEn} onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })} required /></div>
          {activeTab === 'countries' && (
            <>
              <div><label className="label-field">الرمز</label><input className="input-field" dir="ltr" value={formData.code || ''} onChange={(e) => setFormData({ ...formData, code: e.target.value })} /></div>
              <div><label className="label-field">رمز الهاتف</label><input className="input-field" dir="ltr" value={formData.phoneCode || ''} onChange={(e) => setFormData({ ...formData, phoneCode: e.target.value })} /></div>
            </>
          )}
          {activeTab === 'specializations' && (
            <div><label className="label-field">الوصف</label><textarea className="input-field" rows={2} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label-field">الترتيب</label><input className="input-field" type="number" value={formData.sortOrder} onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })} dir="ltr" /></div>
            <div className="flex items-center gap-2 pt-6"><input type="checkbox" id="taxActive" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} /><label htmlFor="taxActive" className="text-sm">نشط</label></div>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button type="button" className="btn-secondary" onClick={() => setFormModal({ open: false, item: null })}>إلغاء</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null, loading: false })} onConfirm={handleDelete} title="حذف العنصر" message="هل أنت متأكد من حذف هذا العنصر؟" loading={deleteDialog.loading} />
    </div>
  );
}
