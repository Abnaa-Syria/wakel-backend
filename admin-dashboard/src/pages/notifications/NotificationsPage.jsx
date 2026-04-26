import { useState } from 'react';
import toast from 'react-hot-toast';
import notificationsService from '../../services/api/notifications';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';

export default function NotificationsPage() {
  const [broadcastModal, setBroadcastModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', body: '', type: 'ADMIN_BROADCAST' });
  const [sending, setSending] = useState(false);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('يرجى إدخال عنوان الإشعار');
      return;
    }
    setSending(true);
    try {
      await notificationsService.broadcast(formData);
      toast.success('تم إرسال الإشعار بنجاح');
      setBroadcastModal(false);
      setFormData({ title: '', body: '', type: 'ADMIN_BROADCAST' });
    } catch { /* handled */ }
    finally { setSending(false); }
  };

  return (
    <div>
      <PageHeader
        title="الإشعارات والبث"
        subtitle="إرسال إشعارات جماعية لمستخدمي المنصة"
        actions={<button className="btn-primary" onClick={() => setBroadcastModal(true)}>+ إرسال إشعار جماعي</button>}
      />

      <div className="card">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">📢</span>
          </div>
          <h3 className="text-lg font-bold text-gray-700 mb-2">إشعارات النظام</h3>
          <p className="text-sm text-gray-500 mb-4">يمكنك إرسال إشعارات جماعية لجميع المستخدمين من هنا</p>
          <button className="btn-primary" onClick={() => setBroadcastModal(true)}>إرسال إشعار جديد</button>
        </div>
      </div>

      <Modal isOpen={broadcastModal} onClose={() => setBroadcastModal(false)} title="إرسال إشعار جماعي" size="md">
        <form onSubmit={handleBroadcast} className="space-y-4">
          <div>
            <label className="label-field">عنوان الإشعار</label>
            <input className="input-field" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="مثال: تحديث جديد في المنصة" required />
          </div>
          <div>
            <label className="label-field">محتوى الإشعار</label>
            <textarea className="input-field" rows={4} value={formData.body} onChange={(e) => setFormData({ ...formData, body: e.target.value })} placeholder="اكتب محتوى الإشعار هنا..." />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button type="button" className="btn-secondary" onClick={() => setBroadcastModal(false)}>إلغاء</button>
            <button type="submit" className="btn-primary" disabled={sending}>{sending ? 'جاري الإرسال...' : 'إرسال'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

