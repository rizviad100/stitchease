import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface ProgressBarProps {
  steps: string[];
  currentIndex: number;
}

export default function ProgressBar({ steps, currentIndex }: ProgressBarProps) {
  const percent = (currentIndex / (steps.length - 1)) * 100;

  return (
    <div style={{ width: '100%', maxWidth: 640, margin: '0 auto' }}>
      {/* Track */}
      <div
        style={{
          position: 'relative',
          height: 4,
          background: 'var(--color-border)',
          borderRadius: 'var(--radius-pill)',
          overflow: 'hidden',
          marginBottom: 'var(--space-5)',
        }}
      >
        <motion.div
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'var(--color-primary)',
            borderRadius: 'var(--radius-pill)',
          }}
        />
      </div>

      {/* Step dots */}
      <div className="flex-between">
        {steps.map((label, i) => {
          const isComplete = i < currentIndex;
          const isActive = i === currentIndex;
          return (
            <div
              key={label}
              className="flex"
              style={{ flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.15 : 1,
                  backgroundColor: isComplete || isActive ? 'var(--color-primary)' : '#ffffff',
                }}
                transition={{ duration: 0.25 }}
                className="flex-center"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  border: `2px solid ${
                    isComplete || isActive ? 'var(--color-primary)' : 'var(--color-border)'
                  }`,
                  color: isComplete || isActive ? '#fff' : 'var(--color-text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                {isComplete ? <Check size={14} /> : i + 1}
              </motion.div>
              <span
                className="text-small"
                style={{
                  fontSize: '0.7rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  textAlign: 'center',
                  display: window.innerWidth < 640 && !isActive ? 'none' : 'block',
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
