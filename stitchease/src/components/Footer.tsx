import { Scissors } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--color-border)', marginTop: 'auto' }} id="about">
      <div
        className="container flex-between"
        style={{
          padding: 'var(--space-6) 0',
          flexWrap: 'wrap',
          gap: 'var(--space-4)',
        }}
      >
        <div className="flex" style={{ alignItems: 'center', gap: 10 }}>
          <span
            className="flex-center"
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'var(--color-primary)',
              color: '#fff',
            }}
          >
            <Scissors size={15} />
          </span>
          <span style={{ fontWeight: 700 }}>StitchEase</span>
        </div>

        <p className="text-small">
          Built for Evolothon 1.0 · All processing happens on-device, nothing leaves your
          browser.
        </p>

        <p className="text-small">
          &copy; {new Date().getFullYear()} StitchEase. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
