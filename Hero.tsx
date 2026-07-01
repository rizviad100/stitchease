import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { type ReactNode } from 'react';
import { ArrowRight, Sparkles, Ruler, ShieldCheck } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section
      className="section"
      style={{
        position: 'relative',
        overflow: 'hidden',
        paddingTop: 'var(--space-8)',
      }}
    >
      {/* Ambient background glow */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: -120,
          right: -120,
          width: 480,
          height: 480,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(20,139,166,0.16) 0%, rgba(20,139,166,0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          bottom: -160,
          left: -160,
          width: 420,
          height: 420,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(244,177,131,0.18) 0%, rgba(244,177,131,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div className="container" style={{ position: 'relative' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            maxWidth: 820,
            margin: '0 auto',
          }}
        >
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="badge badge-primary"
          >
            <Sparkles size={14} />
            AI-Powered Body Measurement
          </motion.div>

          <motion.h1
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-display"
            style={{ marginTop: 'var(--space-5)' }}
          >
            Perfect Fit.
            <br />
            <span className="text-gradient">Personalized for You.</span>
          </motion.h1>

          <motion.p
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-body"
            style={{ marginTop: 'var(--space-5)', fontSize: '1.15rem', maxWidth: 600 }}
          >
            Stop guessing your measurements. StitchEase uses computer vision to turn two
            smartphone photos into tailor-grade body measurements — right in your
            browser, in under a minute.
          </motion.p>

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="flex"
            style={{ gap: 16, marginTop: 'var(--space-6)', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/measure')}
            >
              Start Measuring
              <ArrowRight size={18} />
            </button>
            <a href="#how-it-works" className="btn btn-secondary btn-lg">
              See how it works
            </a>
          </motion.div>

          <motion.div
            custom={4}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="flex"
            style={{
              gap: 'var(--space-7)',
              marginTop: 'var(--space-8)',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <Stat icon={<Ruler size={18} />} label="8 measurements" sub="from 2 photos" />
            <Stat icon={<ShieldCheck size={18} />} label="100% on-device" sub="no photo upload" />
            <Stat icon={<Sparkles size={18} />} label="MediaPipe AI" sub="33-point pose model" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Stat({ icon, label, sub }: { icon: ReactNode; label: string; sub: string }) {
  return (
    <div className="flex" style={{ alignItems: 'center', gap: 10 }}>
      <span
        className="flex-center"
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: 'var(--color-primary-light)',
          color: 'var(--color-primary-dark)',
        }}
      >
        {icon}
      </span>
      <div style={{ textAlign: 'left' }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{label}</div>
        <div className="text-small">{sub}</div>
      </div>
    </div>
  );
}
