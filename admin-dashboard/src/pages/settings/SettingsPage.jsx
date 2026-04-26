import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import settingsService from '../../services/api/settings';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function SettingsPage() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editValues, setEditValues] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const res = await settingsService.getAll();
        const list = res.data || [];
        setSettings(list);
        const vals = {};
        list.forEach((s) => { vals[s.key] = s.value; });
        setEditValues(vals);
      } catch { /* handled */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = Object.entries(editValues).map(([key, value]) => {
        const existing = settings.find((s) => s.key === key);
        return { key, value, group: existing?.group || 'general', description: existing?.description };
      });
      await settingsService.bulkUpsert(payload);
      toast.success('تم حفظ الإعدادات');
    } catch { /* handled */ }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  // Group settings
  const groups = {};
  settings.forEach((s) => {
    const group = s.group || 'general';
    if (!groups[group]) groups[group] = [];
    groups[group].push(s);
  });

  const groupLabels = {
    general: 'إعدادات عامة',
    contact: 'معلومات التواصل',
  };

  return (
    <div>
      <PageHeader
        title="الإعدادات"
        subtitle="إعدادات النظام والمنصة"
        actions={<button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</button>}
      />

      <div className="space-y-6">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{groupLabels[group] || group}</h3>
            <div className="space-y-4">
              {items.map((setting) => (
                <div key={setting.key} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{setting.key}</p>
                    {setting.description && <p className="text-xs text-gray-400">{setting.description}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      className="input-field"
                      value={editValues[setting.key] || ''}
                      onChange={(e) => setEditValues({ ...editValues, [setting.key]: e.target.value })}
                      dir={/^[a-zA-Z]/.test(editValues[setting.key] || '') ? 'ltr' : 'rtl'}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {settings.length === 0 && (
          <div className="card text-center py-8">
            <p className="text-gray-400">لا توجد إعدادات. سيتم إنشاؤها تلقائياً عند تشغيل ملف البذور (seed).</p>
          </div>
        )}
      </div>
    </div>
  );
}

