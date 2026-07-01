import { useCallback, useRef, useState, type DragEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, ImageIcon, X, RefreshCw } from 'lucide-react';

interface UploadBoxProps {
  label: string;
  hint: string;
  exampleSrc?: string;
  value: { previewUrl: string; file: File } | null;
  onChange: (value: { previewUrl: string; file: File } | null) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 12;

export default function UploadBox({ label, hint, value, onChange }: UploadBoxProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | undefined) => {
      setError(null);
      if (!file) return;

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError('Please upload a JPG, PNG, or WEBP image.');
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`Image must be under ${MAX_SIZE_MB}MB.`);
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      onChange({ previewUrl, file });
    },
    [onChange]
  );

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const clear = () => {
    if (value) URL.revokeObjectURL(value.previewUrl);
    onChange(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div style={{ width: '100%' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-2)' }}>
        <span className="label" style={{ marginBottom: 0 }}>
          {label}
        </span>
        {value && (
          <button
            type="button"
            onClick={clear}
            className="btn-ghost"
            style={{
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 8px',
              borderRadius: 8,
            }}
          >
            <RefreshCw size={13} /> Replace
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {value ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1.5px solid var(--color-border)',
              aspectRatio: '3 / 4',
              maxHeight: 360,
            }}
          >
            <img
              src={value.previewUrl}
              alt={`${label} preview`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <button
              type="button"
              onClick={clear}
              className="btn-icon"
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 32,
                height: 32,
                background: 'rgba(30,30,30,0.6)',
                color: '#fff',
                backdropFilter: 'blur(4px)',
              }}
              aria-label="Remove image"
            >
              <X size={16} />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
            style={{
              border: `1.5px dashed ${isDragging ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-md)',
              background: isDragging ? 'var(--color-primary-light)' : 'var(--color-surface-alt)',
              aspectRatio: '3 / 4',
              maxHeight: 360,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-3)',
              cursor: 'pointer',
              transition: 'all 150ms ease',
              padding: 'var(--space-5)',
              textAlign: 'center',
            }}
          >
            <span
              className="flex-center"
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                background: 'var(--color-primary-light)',
                color: 'var(--color-primary-dark)',
              }}
            >
              {isDragging ? <ImageIcon size={22} /> : <UploadCloud size={22} />}
            </span>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {isDragging ? 'Drop it here' : 'Click or drag a photo'}
              </p>
              <p className="text-small" style={{ marginTop: 4 }}>
                {hint}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        capture="environment"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {error && (
        <p className="text-small" style={{ color: 'var(--color-error)', marginTop: 8 }}>
          {error}
        </p>
      )}
    </div>
  );
}
