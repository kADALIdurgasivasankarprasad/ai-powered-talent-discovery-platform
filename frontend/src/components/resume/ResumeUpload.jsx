import { useState, useRef } from 'react';
import { Upload, FileText, X, Loader2, AlertCircle } from 'lucide-react';

/**
 * ResumeUpload Component
 * Handles file upload with drag-and-drop support
 */
export default function ResumeUpload({ onUploadSuccess, isUploading, error: externalError }) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');

  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'text/plain'
  ];

  const allowedExtensions = ['pdf', 'docx', 'doc', 'txt'];

  const validateFile = (selectedFile) => {
    setError('');

    if (!selectedFile) {
      return false;
    }

    const fileExtension = selectedFile.name.split('.').pop()?.toLowerCase();
    const isValidType = allowedTypes.includes(selectedFile.type) ||
                        allowedExtensions.includes(fileExtension);

    if (!isValidType) {
      setError('Invalid file type. Please upload a PDF, DOCX, DOC, or TXT file.');
      return false;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return false;
    }

    return true;
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
      onUploadSuccess?.(selectedFile);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile);
      onUploadSuccess?.(droppedFile);
    }
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayError = error || externalError;

  return (
    <div style={styles.container}>
      {/* Upload Area */}
      {!file ? (
        <div
          style={{
            ...styles.uploadArea,
            ...(dragActive ? styles.uploadAreaActive : {}),
          }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />

          <div style={styles.uploadIcon}>
            <Upload size={32} color="var(--primary)" />
          </div>

          <div style={styles.uploadText}>
            <p style={styles.uploadTitle}>
              {dragActive ? 'Drop your resume here' : 'Click to upload or drag and drop'}
            </p>
            <p style={styles.uploadHint}>
              PDF, DOCX, DOC or TXT (max 10MB)
            </p>
          </div>
        </div>
      ) : (
        /* Selected File Display */
        <div style={styles.fileDisplay}>
          <div style={styles.fileInfo}>
            <div style={styles.fileIcon}>
              <FileText size={24} color="var(--primary)" />
            </div>
            <div style={styles.fileDetails}>
              <p style={styles.fileName}>{file.name}</p>
              <p style={styles.fileSize}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>

          {isUploading ? (
            <div style={styles.loadingIndicator}>
              <Loader2 size={20} style={styles.spinner} />
              <span>Parsing...</span>
            </div>
          ) : (
            <button onClick={clearFile} style={styles.removeBtn} title="Remove file">
              <X size={18} />
            </button>
          )}
        </div>
      )}

      {/* Error Message */}
      {displayError && (
        <div style={styles.errorMessage}>
          <AlertCircle size={16} />
          <span>{displayError}</span>
        </div>
      )}

      {/* Processing Message */}
      {isUploading && (
        <div style={styles.processingMessage}>
          <Loader2 size={18} style={styles.spinner} />
          <span>Analyzing resume and extracting information...</span>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
  },
  uploadArea: {
    border: '2px dashed var(--gray-300)',
    borderRadius: '12px',
    padding: '48px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: 'var(--gray-50)',
  },
  uploadAreaActive: {
    borderColor: 'var(--primary)',
    backgroundColor: '#eff6ff',
  },
  uploadIcon: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    backgroundColor: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  uploadText: {
    marginTop: '8px',
  },
  uploadTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--gray-700)',
    marginBottom: '8px',
  },
  uploadHint: {
    fontSize: '14px',
    color: 'var(--gray-500)',
  },
  fileDisplay: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px',
    backgroundColor: '#f0fdf4',
    borderRadius: '10px',
    border: '1px solid #86efac',
  },
  fileInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  fileIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  fileName: {
    fontSize: '15px',
    fontWeight: 500,
    color: 'var(--gray-800)',
    marginBottom: '2px',
  },
  fileSize: {
    fontSize: '13px',
    color: 'var(--gray-500)',
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    padding: '8px',
    cursor: 'pointer',
    color: 'var(--danger)',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.15s ease',
  },
  loadingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--primary)',
    fontSize: '14px',
    fontWeight: 500,
  },
  errorMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '12px',
    padding: '12px 16px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: 'var(--danger)',
    fontSize: '14px',
  },
  processingMessage: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginTop: '16px',
    padding: '14px',
    backgroundColor: '#eff6ff',
    borderRadius: '8px',
    color: 'var(--primary)',
    fontSize: '14px',
    fontWeight: 500,
  },
  spinner: {
    animation: 'spin 1s linear infinite',
  },
};
