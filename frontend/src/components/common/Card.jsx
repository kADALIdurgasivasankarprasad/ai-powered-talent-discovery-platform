export default function Card({ children, style, hover = false, padding = '20px', ...props }) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid var(--border-light)',
        padding: padding,
        transition: 'all 200ms cubic-bezier(0.25, 0.1, 0.25, 1)',
        ...(hover && {
          cursor: 'pointer',
        }),
        ...style
      }}
      onMouseEnter={hover ? (e) => {
        e.currentTarget.style.borderColor = 'var(--border-default)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      } : undefined}
      onMouseLeave={hover ? (e) => {
        e.currentTarget.style.borderColor = 'var(--border-light)';
        e.currentTarget.style.boxShadow = 'none';
      } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
