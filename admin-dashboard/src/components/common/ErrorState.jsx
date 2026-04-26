import { HiExclamationTriangle } from 'react-icons/hi2';

export default function ErrorState({ message = 'حدث خطأ في تحميل البيانات', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <HiExclamationTriangle className="h-16 w-16 text-red-300 mb-4" />
      <h3 className="text-lg font-medium text-gray-600">{message}</h3>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 btn-primary">
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}

