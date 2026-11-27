import { AlertTriangle, CheckCircle, XCircle, Info, X } from 'lucide-react';

const icons = {
  error:   { Icon: XCircle,        color: 'text-red-500',    bg: 'bg-red-50',    border: 'border-red-200'   },
  warning: { Icon: AlertTriangle,  color: 'text-yellow-500', bg: 'bg-yellow-50', border: 'border-yellow-200'},
  success: { Icon: CheckCircle,    color: 'text-green-500',  bg: 'bg-green-50',  border: 'border-green-200' },
  info:    { Icon: Info,           color: 'text-blue-500',   bg: 'bg-blue-50',   border: 'border-blue-200'  },
};

// Alert modal — just an OK button
export function AlertModal({ type = 'info', title, message, onClose }) {
  const { Icon, color, bg, border } = icons[type] || icons.info;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className={`bg-white rounded-xl shadow-2xl w-full max-w-sm border ${border}`}>
        <div className={`flex items-start gap-3 p-5 ${bg} rounded-t-xl`}>
          <Icon className={`${color} shrink-0 mt-0.5`} size={22} />
          <div className="flex-1">
            {title && <p className="font-semibold text-gray-800 text-sm mb-1">{title}</p>}
            <p className="text-gray-600 text-sm">{message}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-5 py-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-900 text-white text-sm font-semibold rounded-lg hover:bg-blue-800 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

// Confirm modal — Cancel + Confirm buttons
export function ConfirmModal({ type = 'warning', title, message, confirmLabel = 'Delete', cancelLabel = 'Cancel', onConfirm, onCancel }) {
  const { Icon, color, bg, border } = icons[type] || icons.warning;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className={`bg-white rounded-xl shadow-2xl w-full max-w-sm border ${border}`}>
        <div className={`flex items-start gap-3 p-5 ${bg} rounded-t-xl`}>
          <Icon className={`${color} shrink-0 mt-0.5`} size={22} />
          <div className="flex-1">
            {title && <p className="font-semibold text-gray-800 text-sm mb-1">{title}</p>}
            <p className="text-gray-600 text-sm">{message}</p>
          </div>
        </div>
        <div className="px-5 py-3 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
