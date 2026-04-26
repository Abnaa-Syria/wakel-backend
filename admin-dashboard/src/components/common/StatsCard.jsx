import clsx from 'clsx';

export default function StatsCard({ title, value, icon: Icon, change, changeType, color = 'blue', className }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className={clsx('card flex items-center gap-4', className)}>
      {Icon && (
        <div className={clsx('p-3 rounded-xl', colorMap[color])}>
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 truncate">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value ?? 0}</p>
        {change !== undefined && (
          <p className={`text-xs mt-1 ${changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
            {changeType === 'increase' ? '↑' : '↓'} {change}
          </p>
        )}
      </div>
    </div>
  );
}

