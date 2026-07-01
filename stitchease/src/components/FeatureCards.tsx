import { motion } from 'framer-motion';
import { Camera, ScanLine, FileDown, Webcam } from 'lucide-react';

const FEATURES = [
  {
    icon: Camera,
    title: 'Two Simple Photos',
    desc: 'Capture a front-facing and side-facing photo with your phone or laptop camera — no special equipment needed.',
  },
  {
    icon: ScanLine,
    title: 'AI Pose Detection',
    desc: 'MediaPipe\u2019s 33-point pose landmarker maps your body in real time and calibrates against your height.',
  },
  {
    icon: Webcam,
    title: 'Live Webcam Mode',
    desc: 'Prefer not to upload photos? Get measured live with real-time skeleton overlay and instant feedback.',
  },
  {
    icon: FileDown,
    title: 'Tailor-Ready Export',
    desc: 'Download a polished PDF or CSV measurement sheet, ready to hand straight to your tailor.',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
};

export default function FeatureCards() {
  return (
    <section className="section" id="features">
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto var(--space-7)' }}>
          <span className="badge badge-accent">How it works</span>
          <h2 className="text-h1" style={{ marginTop: 'var(--space-4)' }}>
            From photo to perfect fit
          </h2>
          <p className="text-body" style={{ marginTop: 'var(--space-3)' }}>
            Four steps stand between you and accurate, tailor-ready measurements.
          </p>
        </div>

        <div
          className="grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 'var(--space-5)',
          }}
        >
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={cardVariants}
                className="card card-hover"
                style={{ padding: 'var(--space-6)' }}
              >
                <span
                  className="flex-center"
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: 'var(--color-primary-light)',
                    color: 'var(--color-primary-dark)',
                    marginBottom: 'var(--space-4)',
                  }}
                >
                  <Icon size={22} />
                </span>
                <h3 className="text-h3">{f.title}</h3>
                <p className="text-small" style={{ marginTop: 8, lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
