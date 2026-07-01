import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, Menu, X, History } from 'lucide-react';

const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: scrolled ? 'rgba(248, 246, 242, 0.85)' : 'transparent',
        backdropFilter: scrolled ? 'saturate(180%) blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--color-border)' : '1px solid transparent',
        transition: 'all 250ms ease',
      }}
    >
      <nav className="container flex-between" style={{ height: 72 }}>
        <Link to="/" className="flex" style={{ alignItems: 'center', gap: 10 }}>
          <span
            className="flex-center"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'var(--color-primary)',
              color: '#fff',
            }}
          >
            <Scissors size={18} strokeWidth={2.4} />
          </span>
          <span style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em' }}>
            StitchEase
          </span>
        </Link>

        <div
          className="flex"
          style={{ alignItems: 'center', gap: 36 }}
          data-desktop-nav
        >
          <div className="flex desktop-links" style={{ gap: 32 }}>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-small"
                style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}
              >
                {link.label}
              </a>
            ))}
          </div>
          <button
            className="btn btn-ghost desktop-cta"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => navigate('/dashboard')}
          >
            <History size={15} /> History
          </button>
          <button
            className="btn btn-primary desktop-cta"
            onClick={() => navigate('/measure')}
          >
            Get Measured
          </button>
          <button
            className="btn-icon mobile-toggle"
            style={{ display: 'none' }}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden', borderTop: '1px solid var(--color-border)' }}
            className="mobile-menu"
          >
            <div className="container" style={{ padding: '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  style={{ fontWeight: 600 }}
                >
                  {link.label}
                </a>
              ))}
              <button
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/dashboard');
                }}
              >
                <History size={15} /> History
              </button>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/measure');
                }}
              >
                Get Measured
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .desktop-links, .desktop-cta { display: none !important; }
          .mobile-toggle { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu { display: none !important; }
        }
      `}</style>
    </header>
  );
}
