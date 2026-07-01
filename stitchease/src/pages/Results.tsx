import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  Download,
  FileSpreadsheet,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Move,
  Shirt,
  PersonStanding,
  CircleDot,
  Footprints,
  ArrowUpDown,
  Activity,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MeasurementCard from '../components/MeasurementCard';
import ResultTable from '../components/ResultTable';
import { loadPoseSession, clearPoseSession, type PoseSessionData } from '../ai/session';
import { saveToHistory, getHistoryEntry } from '../ai/history';
import type { BodyMeasurements, MeasurementResult } from '../types/measurement';

const CARD_META: { key: keyof BodyMeasurements; label: string; icon: ReactNode }[] = [
  { key: 'shoulder', label: 'Shoulder', icon: <Move size={18} /> },
  { key: 'chest', label: 'Chest', icon: <Shirt size={18} /> },
  { key: 'waist', label: 'Waist', icon: <CircleDot size={18} /> },
  { key: 'hip', label: 'Hip', icon: <PersonStanding size={18} /> },
  { key: 'neck', label: 'Neck', icon: <ArrowUpDown size={18} /> },
  { key: 'sleeve', label: 'Sleeve Length', icon: <Activity size={18} /> },
  { key: 'inseam', label: 'Inseam', icon: <Footprints size={18} /> },
  { key: 'thigh', label: 'Thigh', icon: <CircleDot size={18} /> },
];

export default function Results() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const historyId = searchParams.get('id');

  const [session, setSession] = useState<PoseSessionData | null>(null);
  const [historicalResult, setHistoricalResult] = useState<MeasurementResult | null>(null);
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [exporting, setExporting] = useState<'pdf' | 'csv' | null>(null);
  const hasSavedRef = useRef(false);
  const printableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyId) {
      const entry = getHistoryEntry(historyId);
      setHistoricalResult(entry);
      return;
    }
    const fresh = loadPoseSession();
    setSession(fresh);

    if (fresh && !hasSavedRef.current) {
      hasSavedRef.current = true;
      saveToHistory({
        profile: fresh.profile,
        measurements: fresh.measurements,
        confidence: fresh.confidence,
        generatedAt: fresh.capturedAt,
      });
    }
  }, [historyId]);

  const result: MeasurementResult | null = useMemo(() => {
    if (historicalResult) return historicalResult;
    if (session) {
      return {
        profile: session.profile,
        measurements: session.measurements,
        confidence: session.confidence,
        generatedAt: session.capturedAt,
      };
    }
    return null;
  }, [historicalResult, session]);

  const handleExportPdf = async () => {
    if (!printableRef.current || !result) return;
    setExporting('pdf');
    try {
      const canvas = await html2canvas(printableRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth - 64;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 32;

      pdf.addImage(imgData, 'PNG', 32, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 32;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 32, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${result.profile.name.replace(/\s+/g, '_')}_measurements.pdf`);
    } catch (err) {
      console.error('PDF export failed', err);
    } finally {
      setExporting(null);
    }
  };

  const handleExportCsv = () => {
    if (!result) return;
    setExporting('csv');
    try {
      const rows = [
        ['Measurement', 'Centimeters', 'Inches'],
        ...CARD_META.map(({ key, label }) => {
          const cm = result.measurements[key];
          return [label, cm.toFixed(1), (cm * 0.393701).toFixed(1)];
        }),
        [],
        ['Name', result.profile.name],
        ['Gender', result.profile.gender],
        ['Height (cm)', String(result.profile.heightCm)],
        ['Confidence (%)', String(result.confidence)],
        ['Generated', new Date(result.generatedAt).toISOString()],
      ];
      const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${result.profile.name.replace(/\s+/g, '_')}_measurements.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(null);
    }
  };

  const handleMeasureAgain = () => {
    clearPoseSession();
    navigate('/measure');
  };

  if (!result) {
    return (
      <>
        <Navbar />
        <main className="flex-center" style={{ minHeight: 'calc(100vh - 72px)', flexDirection: 'column', gap: 16 }}>
          <ShieldQuestion size={40} color="var(--color-text-muted)" />
          <h2 className="text-h2">No measurement data found</h2>
          <p className="text-body" style={{ textAlign: 'center', maxWidth: 380 }}>
            We couldn't find a recent measurement session. Run the wizard to generate one.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/measure')}>
            Start Measuring
          </button>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="section" style={{ paddingTop: 'var(--space-7)' }}>
        <div className="container" style={{ maxWidth: 980 }}>
          {/* Header */}
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16, marginBottom: 'var(--space-6)' }}>
            <div>
              <h1 className="text-h1">Your Measurements</h1>
              <p className="text-body" style={{ marginTop: 6 }}>
                Generated for {result.profile.name} on{' '}
                {new Date(result.generatedAt).toLocaleDateString()}
              </p>
            </div>
            <ConfidenceMeter confidence={result.confidence} />
          </div>

          {/* Body diagram */}
          {session && (
            <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
              <h3 className="text-h3" style={{ marginBottom: 'var(--space-4)' }}>
                Detected Pose
              </h3>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                <div>
                  <p className="text-small" style={{ marginBottom: 6, fontWeight: 600 }}>Front</p>
                  <img
                    src={session.frontOverlayDataUrl}
                    alt="Front pose skeleton overlay"
                    style={{ width: '100%', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)' }}
                  />
                </div>
                <div>
                  <p className="text-small" style={{ marginBottom: 6, fontWeight: 600 }}>Side</p>
                  <img
                    src={session.sideOverlayDataUrl}
                    alt="Side pose skeleton overlay"
                    style={{ width: '100%', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Unit toggle + export actions */}
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16, marginBottom: 'var(--space-5)' }}>
            <div className="panel flex" style={{ padding: 4, gap: 4 }}>
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className="btn"
                  style={{
                    padding: '8px 18px',
                    background: unit === u ? 'var(--color-primary)' : 'transparent',
                    color: unit === u ? '#fff' : 'var(--color-text-secondary)',
                  }}
                >
                  {u === 'cm' ? 'Centimeters' : 'Inches'}
                </button>
              ))}
            </div>

            <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn btn-secondary"
                onClick={handleExportCsv}
                disabled={exporting !== null}
              >
                <FileSpreadsheet size={16} />
                {exporting === 'csv' ? 'Exporting…' : 'Export CSV'}
              </button>
              <button
                className="btn btn-primary"
                onClick={handleExportPdf}
                disabled={exporting !== null}
              >
                <Download size={16} />
                {exporting === 'pdf' ? 'Exporting…' : 'Export PDF'}
              </button>
            </div>
          </div>

          {/* Measurement cards */}
          <div
            className="grid"
            style={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 'var(--space-4)',
              marginBottom: 'var(--space-6)',
            }}
          >
            {CARD_META.map((meta, i) => (
              <MeasurementCard
                key={meta.key}
                label={meta.label}
                valueCm={result.measurements[meta.key]}
                icon={meta.icon}
                unit={unit}
                index={i}
              />
            ))}
          </div>

          {/* Printable tailor sheet (captured for PDF export) */}
          <div ref={printableRef}>
            <ResultTable
              profile={result.profile}
              measurements={result.measurements}
              confidence={result.confidence}
              generatedAt={result.generatedAt}
            />
          </div>

          <div className="flex-center" style={{ marginTop: 'var(--space-7)' }}>
            <button className="btn btn-secondary" onClick={handleMeasureAgain}>
              <RefreshCw size={16} />
              Measure Again
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function ConfidenceMeter({ confidence }: { confidence: number }) {
  const tier =
    confidence >= 80 ? 'high' : confidence >= 55 ? 'medium' : 'low';

  const tierMeta = {
    high: { color: 'var(--color-success)', bg: 'rgba(47,168,106,0.12)', icon: <ShieldCheck size={18} />, label: 'High confidence' },
    medium: { color: 'var(--color-accent-dark)', bg: 'rgba(244,177,131,0.18)', icon: <ShieldQuestion size={18} />, label: 'Moderate confidence' },
    low: { color: 'var(--color-error)', bg: 'rgba(217,83,79,0.1)', icon: <ShieldAlert size={18} />, label: 'Low confidence — retake recommended' },
  }[tier];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex"
      style={{
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        borderRadius: 'var(--radius-pill)',
        background: tierMeta.bg,
        color: tierMeta.color,
      }}
    >
      {tierMeta.icon}
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{confidence}% &middot; {tierMeta.label}</div>
      </div>
    </motion.div>
  );
}

function escapeCsvCell(cell: string): string {
  if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}
