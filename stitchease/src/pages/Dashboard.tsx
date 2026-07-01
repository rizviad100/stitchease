import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Eye, Plus, History as HistoryIcon } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getHistory, deleteFromHistory, type HistoryEntry } from '../ai/history';

export default function Dashboard() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setEntries(getHistory());
  }, []);

  const handleDelete = (id: string) => {
    deleteFromHistory(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <>
      <Navbar />
      <main className="section" style={{ paddingTop: 'var(--space-7)', minHeight: 'calc(100vh - 72px)' }}>
        <div className="container" style={{ maxWidth: 860 }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16, marginBottom: 'var(--space-6)' }}>
            <div>
              <h1 className="text-h1">Measurement History</h1>
              <p className="text-body" style={{ marginTop: 6 }}>
                Past sessions are stored locally in this browser — nothing is sent to a server.
              </p>
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/measure')}>
              <Plus size={16} /> New Measurement
            </button>
          </div>

          {entries.length === 0 ? (
            <div className="card flex-center" style={{ flexDirection: 'column', gap: 14, padding: 'var(--space-8)' }}>
              <HistoryIcon size={36} color="var(--color-text-muted)" />
              <h3 className="text-h3">No measurements yet</h3>
              <p className="text-body" style={{ textAlign: 'center', maxWidth: 360 }}>
                Run the measurement wizard once and your results will show up here for quick
                re-access and export.
              </p>
              <button className="btn btn-primary" onClick={() => navigate('/measure')}>
                Start Measuring
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <AnimatePresence>
                {entries.map((entry, i) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
                    className="card flex-between"
                    style={{ padding: 'var(--space-5)', flexWrap: 'wrap', gap: 12 }}
                  >
                    <div>
                      <p style={{ fontWeight: 700 }}>{entry.profile.name}</p>
                      <p className="text-small" style={{ marginTop: 2 }}>
                        {new Date(entry.generatedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        &middot; {entry.profile.heightCm}cm &middot; {entry.profile.gender}
                      </p>
                    </div>

                    <div className="flex" style={{ alignItems: 'center', gap: 10 }}>
                      <span className="badge badge-primary">{entry.confidence}%</span>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '8px 14px' }}
                        onClick={() => navigate(`/results?id=${entry.id}`)}
                      >
                        <Eye size={15} /> View
                      </button>
                      <button
                        className="btn-icon"
                        style={{
                          background: 'rgba(217,83,79,0.08)',
                          color: 'var(--color-error)',
                          width: 38,
                          height: 38,
                        }}
                        onClick={() => handleDelete(entry.id)}
                        aria-label="Delete entry"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
