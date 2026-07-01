import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, Camera, Cpu, FileText, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    icon: User,
    title: 'Enter your profile',
    desc: 'Share your name, gender, and height. Height is the single calibration reference the AI uses to produce real centimeter values.',
  },
  {
    num: '02',
    icon: Camera,
    title: 'Take two photos',
    desc: 'A front-facing and a side-facing photo, taken with your phone camera or laptop webcam. No special equipment needed.',
  },
  {
    num: '03',
    icon: Cpu,
    title: 'AI detects your pose',
    desc: 'MediaPipe's 33-point Pose Landmarker maps your body landmarks on-device — nothing leaves your browser.',
  },
  {
    num: '04',
    icon: FileText,
    title: 'Download your sheet',
    desc: 'Get a tailor-ready PDF or CSV with shoulder, chest, waist, hip, neck, sleeve, inseam, and thigh measurements.',
  },
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <section
      className="section"
      id="how-it-works"
      style={{ background: 'var(--color-surface)' }}
    >
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto var(--space-7)' }}>
          <span className="badge badge-primary">Process</span>
          <h2 className="text-h1" style={{ marginTop: 'var(--space-4)' }}>
            Four steps to a perfect fit
          </h2>
          <p className="text-body" style={{ marginTop: 'var(--space-3)' }}>
            The whole flow takes under two minutes — faster than finding your tape measure.
          </p>
        </div>

        <div style={{ maxWidth: 780, margin: '0 auto' }}>
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isLast = i === STEPS.length - 1;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: 'flex', gap: 'var(--space-6)', position: 'relative' }}
              >
                {/* Vertical connector line */}
                {!isLast && (
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 23,
                      top: 48,
                      bottom: -32,
                      width: 2,
                      background: 'var(--color-border)',
                      borderRadius: 1,
                    }}
                  />
                )}

                {/* Step circle */}
                <div style={{ flexShrink: 0, zIndex: 1 }}>
                  <div
                    className="flex-center"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: 'var(--color-primary)',
                      color: '#fff',
                    }}
                  >
                    <Icon size={20} />
                  </div>
                </div>

                {/* Content */}
                <div style={{ paddingBottom: isLast ? 0 : 'var(--space-7)' }}>
                  <span
                    className="text-small"
                    style={{ fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '0.05em' }}
                  >
                    Step {step.num}
                  </span>
                  <h3 className="text-h3" style={{ marginTop: 4 }}>
                    {step.title}
                  </h3>
                  <p className="text-body" style={{ marginTop: 6, lineHeight: 1.6 }}>
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex-center" style={{ marginTop: 'var(--space-7)' }}>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate('/measure')}
          >
            Try it now — it's free
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
