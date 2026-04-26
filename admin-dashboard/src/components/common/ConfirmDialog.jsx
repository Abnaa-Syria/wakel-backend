import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title = 'تأكيد', message = 'هل أنت متأكد؟', confirmText = 'تأكيد', cancelText = 'إلغاء', variant = 'danger', loading = false }) {
  const variantClasses = {
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    primary: 'bg-primary-600 hover:bg-primary-700 text-white',
    success: 'bg-green-600 hover:bg-green-700 text-white',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-gray-600 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} className="btn-secondary" disabled={loading}>
          {cancelText}
        </button>
        <button
          onClick={onConfirm}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${variantClasses[variant]} ${loading ? 'opacity-50' : ''}`}
          disabled={loading}
        >
          {loading ? 'جاري...' : confirmText}
        </button>
      </div>
    </Modal>
  );
}

