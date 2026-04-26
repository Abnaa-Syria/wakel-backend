import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import lawyersService from '../../services/api/lawyers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { ONBOARDING_STATUS_MAP, VERIFICATION_STATUS_MAP, USER_STATUS_MAP } from '../../utils/constants';

export default function LawyerDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionDialog, setActionDialog] = useState({ open: false, type: '', loading: false });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await lawyersService.getById(id);
        setLawyer(res.data);
      } catch { navigate('/lawyers'); }
      finally { setLoading(false); }
    };
    load();
  }, [id, navigate]);

  const handleAction = async () => {
    setActionDialog((prev) => ({ ...prev, loading: true }));
    try {
      if (actionDialog.type === 'approve') {
        await lawyersService.approveOnboarding(id);
        toast.success('تمت الموافقة على المحامي');
      } else if (actionDialog.type === 'reject') {
        await lawyersService.rejectOnboarding(id, { rejectionNotes: 'تم الرفض من لوحة التحكم' });
        toast.success('تم رفض المحامي');
      }
      // Reload
      const res = await lawyersService.getById(id);
      setLawyer(res.data);
    } catch { /* handled */ }
    finally { setActionDialog({ open: false, type: '', loading: false }); }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!lawyer) return null;

  return (
    <div>
      <PageHeader
        title={lawyer.displayName || `${lawyer.firstName || ''} ${lawyer.lastName || ''}`}
        subtitle={lawyer.professionalTitle || ''}
        actions={
          <div className="flex gap-2">
            {['SUBMITTED', 'UNDER_REVIEW'].includes(lawyer.onboardingStatus) && (
              <>
                <button className="btn-success" onClick={() => setActionDialog({ open: true, type: 'approve', loading: false })}>
                  موافقة
                </button>
                <button className="btn-danger" onClick={() => setActionDialog({ open: true, type: 'reject', loading: false })}>
                  رفض
                </button>
              </>
            )}
            <button className="btn-secondary" onClick={() => navigate('/lawyers')}>رجوع</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="text-lg font-bold mb-4">المعلومات الأساسية</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <InfoRow label="البريد" value={lawyer.user?.email} dir="ltr" />
              <InfoRow label="الهاتف" value={lawyer.user?.phone} dir="ltr" />
              <InfoRow label="الجنس" value={lawyer.gender === 'MALE' ? 'ذكر' : lawyer.gender === 'FEMALE' ? 'أنثى' : '—'} />
              <InfoRow label="الجنسية" value={lawyer.nationality} />
              <InfoRow label="سنوات الخبرة" value={lawyer.yearsOfExperience} />
              <InfoRow label="رقم القيد" value={lawyer.barRegistrationNumber} dir="ltr" />
              <InfoRow label="درجة القيد" value={lawyer.registrationGrade} />
              <InfoRow label="سنة التخرج" value={lawyer.graduationYear} />
              <InfoRow label="عنوان المكتب" value={lawyer.officeAddress} className="col-span-2" />
            </div>
          </div>

          {/* Bio */}
          {lawyer.bio && (
            <div className="card">
              <h3 className="text-lg font-bold mb-3">نبذة</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{lawyer.bio}</p>
            </div>
          )}

          {/* Specializations */}
          {lawyer.specializations?.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold mb-3">التخصصات</h3>
              <div className="flex flex-wrap gap-2">
                {lawyer.specializations.map((s) => (
                  <StatusBadge key={s.id} label={s.specialization?.nameAr || s.specialization?.nameEn} color="blue" />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-bold mb-4">الحالة</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">حالة التسجيل</span>
                <StatusBadge label={ONBOARDING_STATUS_MAP[lawyer.onboardingStatus]?.label} color={ONBOARDING_STATUS_MAP[lawyer.onboardingStatus]?.color} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">التوثيق</span>
                <StatusBadge label={VERIFICATION_STATUS_MAP[lawyer.verificationStatus]?.label} color={VERIFICATION_STATUS_MAP[lawyer.verificationStatus]?.color} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">حالة الحساب</span>
                <StatusBadge label={USER_STATUS_MAP[lawyer.user?.status]?.label} color={USER_STATUS_MAP[lawyer.user?.status]?.color} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">اكتمال الملف</span>
                <span className="text-sm font-bold text-primary-600">{lawyer.profileCompleteness || 0}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">ظاهر للعملاء</span>
                <span className="text-sm font-medium">{lawyer.isPubliclyVisible ? 'نعم' : 'لا'}</span>
              </div>
            </div>
          </div>

          {lawyer.rejectionNotes && (
            <div className="card border-red-200 bg-red-50">
              <h3 className="text-sm font-bold text-red-700 mb-2">ملاحظات الرفض</h3>
              <p className="text-sm text-red-600">{lawyer.rejectionNotes}</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={actionDialog.open}
        onClose={() => setActionDialog({ open: false, type: '', loading: false })}
        onConfirm={handleAction}
        title={actionDialog.type === 'approve' ? 'تأكيد الموافقة' : 'تأكيد الرفض'}
        message={actionDialog.type === 'approve' ? 'هل تريد الموافقة على هذا المحامي وتفعيل ملفه الشخصي؟' : 'هل تريد رفض طلب هذا المحامي؟'}
        confirmText={actionDialog.type === 'approve' ? 'موافقة' : 'رفض'}
        variant={actionDialog.type === 'approve' ? 'success' : 'danger'}
        loading={actionDialog.loading}
      />
    </div>
  );
}

function InfoRow({ label, value, className = '', dir }) {
  return (
    <div className={className}>
      <span className="text-gray-500">{label}: </span>
      <span className="font-medium text-gray-900" dir={dir}>{value || '—'}</span>
    </div>
  );
}

