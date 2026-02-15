export function Input({ label, error, style, ...props }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: 500,
          color: 'var(--gray-700)',
          marginBottom: '6px'
        }}>
          {label}
        </label>
      )}
      <input
        style={{
          width: '100%',
          padding: '10px 12px',
          fontSize: '14px',
          border: `1px solid ${error ? 'var(--danger)' : 'var(--gray-300)'}`,
          borderRadius: '8px',
          outline: 'none',
          transition: 'border-color 0.15s ease',
          ...style
        }}
        {...props}
      />
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--danger)', marginTop: '4px', display: 'block' }}>
          {error}
        </span>
      )}
    </div>
  );
}

export function Select({ label, children, style, ...props }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: 500,
          color: 'var(--gray-700)',
          marginBottom: '6px'
        }}>
          {label}
        </label>
      )}
      <select
        style={{
          width: '100%',
          padding: '10px 12px',
          fontSize: '14px',
          border: '1px solid var(--gray-300)',
          borderRadius: '8px',
          outline: 'none',
          backgroundColor: 'white',
          cursor: 'pointer',
          ...style
        }}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, style, ...props }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: 500,
          color: 'var(--gray-700)',
          marginBottom: '6px'
        }}>
          {label}
        </label>
      )}
      <textarea
        style={{
          width: '100%',
          padding: '10px 12px',
          fontSize: '14px',
          border: '1px solid var(--gray-300)',
          borderRadius: '8px',
          outline: 'none',
          resize: 'vertical',
          minHeight: '100px',
          ...style
        }}
        {...props}
      />
    </div>
  );
}
