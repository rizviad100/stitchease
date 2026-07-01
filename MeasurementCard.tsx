import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface MeasurementCardProps {
  label: string;
  valueCm: number;
  icon: ReactNode;
  unit: 'cm' | 'in';
  index?: number;
}

const CM_TO_IN = 0.393701;

export default function MeasurementCard({ label, valueCm, icon, unit, index = 0 }: MeasurementCardProps) {
  const displayValue = unit === 'cm' ? valueCm : valueCm * CM_TO_IN;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="card card-hover"
      style={{ padding: 'var(--space-5)' }}
    >
      <span
        className="flex-center"
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: 'var(--color-primary-light)',
          color: 'var(--color-primary-dark)',
          marginBottom: 'var(--space-3)',
        }}
      >
        {icon}
      </span>
      <p className="text-small" style={{ fontWeight: 600 }}>
        {label}
      </p>
      <p style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4, letterSpacing: '-0.02em' }}>
        {displayValue.toFixed(1)}
        <span className="text-small" style={{ fontSize: '0.9rem', fontWeight: 600, marginLeft: 4 }}>
          {unit}
        </span>
      </p>
    </motion.div>
  );
}
