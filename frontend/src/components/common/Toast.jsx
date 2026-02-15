import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../../store/AppContext';

export default function Toast() {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info
  };

  const colors = {
    success: { bg: '#dcfce7', border: '#86efac', text: '#166534' },
    error: { bg: '#fee2e2', border: '#fca5a5', text: '#991b1b' },
    info: { bg: '#dbeafe', border: '#93c5fd', text: '#1e40af' }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      zIndex: 1000
    }}>
      {toasts.map(toast => {
        const Icon = icons[toast.type] || CheckCircle;
        const color = colors[toast.type] || colors.success;

        return (
          <div
            key={toast.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: color.bg,
              border: `1px solid ${color.border}`,
              borderRadius: '8px',
              boxShadow: 'var(--shadow-md)',
              animation: 'slideIn 0.2s ease'
            }}
          >
            <Icon size={20} style={{ color: color.text }} />
            <span style={{ color: color.text, fontSize: '14px', fontWeight: 500 }}>
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px',
                color: color.text,
                opacity: 0.7,
                marginLeft: '8px'
              }}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
