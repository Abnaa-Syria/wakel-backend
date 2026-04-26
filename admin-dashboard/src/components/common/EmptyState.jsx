import { HiOutlineInbox } from 'react-icons/hi2';

export default function EmptyState({ title = 'لا توجد بيانات', description = '', icon: Icon = HiOutlineInbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="h-16 w-16 text-gray-300 mb-4" />
      <h3 className="text-lg font-medium text-gray-600">{title}</h3>
      {description && <p className="text-sm text-gray-400 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

