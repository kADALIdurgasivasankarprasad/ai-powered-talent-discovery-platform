export default function Badge({ children, color = 'gray', size = 'md', removable, onRemove }) {
  const colors = {
    gray: { bg: 'var(--gray-100)', text: 'var(--gray-700)' },
    blue: { bg: '#dbeafe', text: '#1e40af' },
    green: { bg: '#dcfce7', text: '#166534' },
    yellow: { bg: '#fef3c7', text: '#92400e' },
    red: { bg: '#fee2e2', text: '#991b1b' },
    purple: { bg: '#f3e8ff', text: '#7c3aed' }
  };

  const sizes = {
    sm: { padding: '2px 8px', fontSize: '11px' },
    md: { padding: '4px 10px', fontSize: '12px' },
    lg: { padding: '6px 12px', fontSize: '13px' }
  };

  const c = colors[color] || colors.gray;
  const s = sizes[size] || sizes.md;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        backgroundColor: c.bg,
        color: c.text,
        borderRadius: '9999px',
        fontWeight: 500,
        ...s
      }}
    >
      {children}
      {removable && (
        <button
          onClick={onRemove}
          style={{
            background: 'none',
            border: 'none',
            padding: '0',
            marginLeft: '2px',
            color: 'inherit',
            opacity: 0.7,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          ×
        </button>
      )}
    </span>
  );
}
