import { HiBars3, HiOutlineBell, HiArrowRightOnRectangle } from 'react-icons/hi2';
import { useAuth } from '../../app/AuthContext';

export default function Header({ onToggleSidebar }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Right side */}
        <div className="flex items-center gap-3">
          <button onClick={onToggleSidebar} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <HiBars3 className="h-6 w-6 text-gray-600" />
          </button>
          <h2 className="text-sm font-medium text-gray-600 hidden sm:block">مرحباً، {user?.email?.split('@')[0] || 'مدير'}</h2>
        </div>

        {/* Left side */}
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-gray-100 relative">
            <HiOutlineBell className="h-5 w-5 text-gray-600" />
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <HiArrowRightOnRectangle className="h-5 w-5" />
            <span className="hidden sm:block">خروج</span>
          </button>
        </div>
      </div>
    </header>
  );
}

