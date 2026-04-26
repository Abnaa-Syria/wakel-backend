import { useState, useEffect } from 'react';
import { HiOutlineUsers, HiOutlineBriefcase, HiOutlineDocumentText, HiOutlineStar, HiOutlineCreditCard, HiOutlineCheckCircle, HiOutlineClock, HiOutlineXCircle } from 'react-icons/hi2';
import dashboardService from '../../services/api/dashboard';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PageHeader from '../../components/common/PageHeader';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardService.getOverview();
        setStats(res.data);
      } catch { /* handled by interceptor */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div>
      <PageHeader title="لوحة التحكم" subtitle="نظرة عامة على منصة وّكل" />

      {/* Users stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard title="إجمالي العملاء" value={stats?.users?.totalClients} icon={HiOutlineUsers} color="blue" />
        <StatsCard title="إجمالي المحامين" value={stats?.users?.totalLawyers} icon={HiOutlineBriefcase} color="purple" />
        <StatsCard title="المحامين المعتمدين" value={stats?.users?.approvedLawyers} icon={HiOutlineCheckCircle} color="green" />
        <StatsCard title="بانتظار الموافقة" value={stats?.users?.pendingLawyers} icon={HiOutlineClock} color="yellow" />
      </div>

      {/* Requests stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard title="إجمالي الطلبات" value={stats?.requests?.totalRequests} icon={HiOutlineDocumentText} color="blue" />
        <StatsCard title="الطلبات المفتوحة" value={stats?.requests?.openRequests} icon={HiOutlineDocumentText} color="green" />
        <StatsCard title="الطلبات المسندة" value={stats?.requests?.assignedRequests} icon={HiOutlineDocumentText} color="yellow" />
        <StatsCard title="الطلبات المكتملة" value={stats?.requests?.completedRequests} icon={HiOutlineCheckCircle} color="green" />
      </div>

      {/* Other stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard title="إجمالي التقييمات" value={stats?.reviews?.totalReviews} icon={HiOutlineStar} color="yellow" />
        <StatsCard title="الاشتراكات النشطة" value={stats?.subscriptions?.activeSubscriptions} icon={HiOutlineCreditCard} color="green" />
        <StatsCard title="المحامين المرفوضين" value={stats?.users?.rejectedLawyers} icon={HiOutlineXCircle} color="red" />
        <StatsCard title="المستخدمين الموقوفين" value={stats?.users?.suspendedUsers} icon={HiOutlineUsers} color="red" />
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-bold text-gray-900 mb-4">النشاط الأخير</h3>
        {stats?.recentActivity && stats.recentActivity.length > 0 ? (
          <div className="space-y-3">
            {stats.recentActivity.slice(0, 10).map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary-500" />
                  <div>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">{log.admin?.email}</span> — {log.action} {log.entity}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-400" dir="ltr">
                  {new Date(log.createdAt).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">لا يوجد نشاط حديث</p>
        )}
      </div>
    </div>
  );
}

