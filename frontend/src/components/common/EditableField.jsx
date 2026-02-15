import { useState } from 'react';
import { Check, X, Pencil, AlertCircle, CheckCircle } from 'lucide-react';

/**
 * EditableField Component
 * Allows inline editing of text fields with save/cancel functionality
 * Shows detection status for ATS-like functionality
 */
export default function EditableField({
  label,
  value,
  onChange,
  type = 'text',
  isArray = false,
  placeholder = 'Not detected',
  disabled = false,
  detected = true  // Whether the field was detected from resume
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleEdit = () => {
    setTempValue(value);
    setIsEditing(true);
  };

  const handleSave = () => {
    onChange(tempValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && type !== 'textarea') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  // Determine container style based on detection status
  const containerStyle = {
    ...styles.container,
    ...(detected ? {} : styles.containerNotDetected),
  };

  // Handle array values (like skills, education)
  if (isArray) {
    const arrayValue = Array.isArray(value) ? value : [];
    const tempArrayValue = Array.isArray(tempValue) ? tempValue : [];

    return (
      <div style={containerStyle}>
        <div style={styles.labelRow}>
          <label style={styles.label}>{label}</label>
          {detected ? (
            <span style={styles.detectedBadge}>
              <CheckCircle size={12} />
              Detected
            </span>
          ) : (
            <span style={styles.notDetectedBadge}>
              <AlertCircle size={12} />
              Not Detected
            </span>
          )}
        </div>
        {isEditing ? (
          <div style={styles.editMode}>
            <textarea
              value={tempArrayValue.join(', ')}
              onChange={(e) => setTempValue(
                e.target.value.split(',').map(s => s.trim()).filter(s => s)
              )}
              onKeyDown={(e) => e.key === 'Escape' && handleCancel()}
              rows={3}
              placeholder="Enter values separated by commas"
              style={styles.textarea}
              autoFocus
            />
            <div style={styles.editActions}>
              <button onClick={handleSave} style={styles.saveBtn} title="Save">
                <Check size={16} />
                Save
              </button>
              <button onClick={handleCancel} style={styles.cancelBtn} title="Cancel">
                <X size={16} />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div style={styles.viewMode}>
            <div style={styles.skillTags}>
              {arrayValue.length > 0 ? (
                arrayValue.map((item, index) => (
                  <span key={index} style={styles.skillTag}>{item}</span>
                ))
              ) : (
                <span style={styles.emptyValue}>{placeholder}</span>
              )}
            </div>
            {!disabled && (
              <button onClick={handleEdit} style={styles.editBtn} title="Edit">
                <Pencil size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // Handle single values
  const hasValue = value && (typeof value === 'string' ? value.trim() : true);

  return (
    <div style={containerStyle}>
      <div style={styles.labelRow}>
        <label style={styles.label}>{label}</label>
        {detected && hasValue ? (
          <span style={styles.detectedBadge}>
            <CheckCircle size={12} />
            Detected
          </span>
        ) : (
          <span style={styles.notDetectedBadge}>
            <AlertCircle size={12} />
            Not Detected
          </span>
        )}
      </div>
      {isEditing ? (
        <div style={styles.editMode}>
          {type === 'textarea' ? (
            <textarea
              value={tempValue || ''}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={6}
              placeholder={placeholder}
              style={styles.textarea}
              autoFocus
            />
          ) : (
            <input
              type={type}
              value={tempValue || ''}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              style={styles.input}
              autoFocus
            />
          )}
          <div style={styles.editActions}>
            <button onClick={handleSave} style={styles.saveBtn} title="Save">
              <Check size={16} />
              Save
            </button>
            <button onClick={handleCancel} style={styles.cancelBtn} title="Cancel">
              <X size={16} />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div style={type === 'textarea' ? styles.viewModeTextarea : styles.viewMode}>
          {type === 'textarea' ? (
            <>
              <div style={styles.textareaHeader}>
                {!disabled && (
                  <button onClick={handleEdit} style={styles.editBtn} title="Edit">
                    <Pencil size={14} />
                    Edit
                  </button>
                )}
              </div>
              <div style={hasValue ? styles.textareaValue : styles.emptyValue}>
                {hasValue ? value : placeholder}
              </div>
            </>
          ) : (
            <>
              <span style={hasValue ? styles.fieldValue : styles.emptyValue}>
                {hasValue ? value : placeholder}
              </span>
              {!disabled && (
                <button onClick={handleEdit} style={styles.editBtn} title="Edit">
                  <Pencil size={14} />
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '16px',
    backgroundColor: 'var(--gray-50)',
    borderRadius: '10px',
    border: '1px solid var(--gray-200)',
  },
  containerNotDetected: {
    backgroundColor: '#fffbeb',
    border: '1px solid #fde68a',
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--gray-500)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  detectedBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '11px',
    fontWeight: 500,
    color: '#047857',
    backgroundColor: '#d1fae5',
    padding: '2px 8px',
    borderRadius: '10px',
  },
  notDetectedBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '11px',
    fontWeight: 500,
    color: '#b45309',
    backgroundColor: '#fef3c7',
    padding: '2px 8px',
    borderRadius: '10px',
  },
  viewMode: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
  },
  viewModeTextarea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  textareaHeader: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  fieldValue: {
    fontSize: '15px',
    color: 'var(--gray-800)',
    lineHeight: 1.5,
    flex: 1,
    wordBreak: 'break-word',
  },
  textareaValue: {
    fontSize: '15px',
    color: 'var(--gray-800)',
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    display: 'block',
    maxHeight: 'none',
    overflow: 'visible',
  },
  emptyValue: {
    fontSize: '15px',
    color: 'var(--gray-400)',
    fontStyle: 'italic',
    flex: 1,
  },
  skillTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    flex: 1,
  },
  skillTag: {
    backgroundColor: 'var(--primary)',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '16px',
    fontSize: '13px',
    fontWeight: 500,
  },
  editBtn: {
    background: 'transparent',
    border: '1px solid var(--gray-300)',
    color: 'var(--gray-500)',
    padding: '6px 10px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '13px',
    transition: 'all 0.15s ease',
    flexShrink: 0,
  },
  editMode: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '15px',
    border: '2px solid var(--primary)',
    borderRadius: '8px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '15px',
    border: '2px solid var(--primary)',
    borderRadius: '8px',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  editActions: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end',
  },
  saveBtn: {
    backgroundColor: 'var(--success)',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '14px',
    fontWeight: 500,
  },
  cancelBtn: {
    backgroundColor: 'var(--gray-200)',
    color: 'var(--gray-700)',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '14px',
    fontWeight: 500,
  },
};
