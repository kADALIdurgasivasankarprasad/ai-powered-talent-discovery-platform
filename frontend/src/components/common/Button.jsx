import { useState } from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  ...props
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const variants = {
    primary: {
      backgroundColor: isPressed ? '#4c51bf' : isHovered ? '#5558d4' : '#5e6ad2',
      color: 'white',
      border: 'none',
      boxShadow: isHovered ? '0 2px 8px rgba(94, 106, 210, 0.25)' : 'none'
    },
    secondary: {
      backgroundColor: isHovered ? 'var(--bg-hover)' : 'white',
      color: 'var(--gray-700)',
      border: '1px solid var(--border-default)'
    },
    danger: {
      backgroundColor: isPressed ? '#dc2626' : isHovered ? '#ef4444' : '#f87171',
      color: 'white',
      border: 'none'
    },
    ghost: {
      backgroundColor: isHovered ? 'var(--bg-hover)' : 'transparent',
      color: isHovered ? 'var(--gray-800)' : 'var(--gray-600)',
      border: 'none'
    },
    outline: {
      backgroundColor: isHovered ? 'var(--primary-light)' : 'transparent',
      color: 'var(--primary)',
      border: '1px solid var(--primary)'
    }
  };

  const sizes = {
    sm: { padding: '6px 10px', fontSize: '12px', borderRadius: '6px' },
    md: { padding: '8px 14px', fontSize: '13px', borderRadius: '8px' },
    lg: { padding: '10px 18px', fontSize: '14px', borderRadius: '8px' }
  };

  return (
    <button
      disabled={disabled || loading}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setIsPressed(false); }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        fontWeight: 500,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 150ms cubic-bezier(0.25, 0.1, 0.25, 1)',
        transform: isPressed ? 'scale(0.98)' : 'scale(1)',
        letterSpacing: '-0.01em',
        ...variants[variant],
        ...sizes[size],
        ...style
      }}
      {...props}
    >
      {loading && (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ animation: 'spin 1s linear infinite' }}
        >
          <path d="M12 2v4m0 12v4m-7-10H2m20 0h-3m-1.5-6.5L15 8m-6 8-2.5 2.5m11-11L15 8m-6 8-2.5 2.5" />
        </svg>
      )}
      {children}
    </button>
  );
}
