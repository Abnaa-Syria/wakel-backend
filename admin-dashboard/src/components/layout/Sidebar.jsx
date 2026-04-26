import { NavLink } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineBriefcase,
  HiOutlineDocumentText,
  HiOutlineStar,
  HiOutlineCreditCard,
  HiOutlineChatBubbleLeftRight,
  HiOutlineBell,
  HiOutlineQuestionMarkCircle,
  HiOutlineGlobeAlt,
  HiOutlineClipboardDocumentList,
  HiOutlineCog6Tooth,
  HiOutlineRectangleStack,
  HiOutlineDocumentCheck,
} from 'react-icons/hi2';

const navItems = [
  { path: '/', label: 'لوحة التحكم', icon: HiOutlineHome },
  { type: 'divider', label: 'إدارة المستخدمين' },
  { path: '/clients', label: 'العملاء', icon: HiOutlineUsers },
  { path: '/lawyers', label: 'المحامين', icon: HiOutlineBriefcase },
  { type: 'divider', label: 'الطلبات' },
  { path: '/requests', label: 'الطلبات القانونية', icon: HiOutlineDocumentText },
  { path: '/request-applications', label: 'العروض المقدمة', icon: HiOutlineDocumentCheck },
  { type: 'divider', label: 'المحتوى' },
  { path: '/reviews', label: 'التقييمات', icon: HiOutlineStar },
  { path: '/faqs', label: 'الأسئلة الشائعة', icon: HiOutlineQuestionMarkCircle },
  { type: 'divider', label: 'المالية' },
  { path: '/plans', label: 'الباقات', icon: HiOutlineRectangleStack },
  { path: '/subscriptions', label: 'الاشتراكات', icon: HiOutlineCreditCard },
  { type: 'divider', label: 'التصنيفات' },
  { path: '/taxonomies', label: 'التصنيفات', icon: HiOutlineGlobeAlt },
  { type: 'divider', label: 'النظام' },
  { path: '/notifications', label: 'الإشعارات', icon: HiOutlineBell },
  { path: '/admin-logs', label: 'سجل العمليات', icon: HiOutlineClipboardDocumentList },
  { path: '/settings', label: 'الإعدادات', icon: HiOutlineCog6Tooth },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed top-0 right-0 z-40 h-full w-64 bg-sidebar-bg transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-gray-700">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">و</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">وّكل</h1>
            <p className="text-sidebar-text text-[10px]">لوحة التحكم</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="py-4 px-3 overflow-y-auto h-[calc(100vh-64px)]">
          {navItems.map((item, idx) => {
            if (item.type === 'divider') {
              return (
                <p key={idx} className="text-sidebar-text text-[11px] font-medium px-3 mt-5 mb-2 uppercase tracking-wider">
                  {item.label}
                </p>
              );
            }

            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-0.5 ${
                    isActive ? 'bg-sidebar-active text-sidebar-textActive' : 'text-sidebar-text hover:bg-sidebar-hover hover:text-white'
                  }`
                }
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

