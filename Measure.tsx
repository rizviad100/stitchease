import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  User,
  Ruler,
  ScanFace,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Webcam as WebcamIcon,
  UploadCloud,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import UploadBox from '../components/UploadBox';
import WebcamCapture from '../components/WebcamCapture';
import { WIZARD_STEPS, type CapturedImage, type Gender, type WizardStep } from '../types/measurement';
import {
  detectPose,
  drawSkeletonOverlay,
  getDetectionConfidence,
  loadImageElement,
  preloadPoseLandmarker,
  NoPoseDetectedError,
  ModelLoadError,
} from '../ai/mediapipe';
import { savePoseSession } from '../ai/session';
import { computeMeasurements } from '../ai/measurement';

const STEP_LABELS = ['Name', 'Gender', 'Height', 'Front', 'Side', 'Process'];

export default function Measure() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep: WizardStep = WIZARD_STEPS[stepIndex];

  // ---- wizard state ----
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [heightCm, setHeightCm] = useState<number | ''>('');
  const [frontImage, setFrontImage] = useState<CapturedImage | null>(null);
  const [sideImage, setSideImage] = useState<CapturedImage | null>(null);
  const [frontMode, setFrontMode] = useState<'upload' | 'webcam'>('upload');
  const [sideMode, setSideMode] = useState<'upload' | 'webcam'>('upload');

  useEffect(() => {
    preloadPoseLandmarker();
  }, []);

  const goNext = () => setStepIndex((i) => Math.min(i + 1, WIZARD_STEPS.length - 1));
  const goBack = () => setStepIndex((i) => Math.max(i - 1, 0));
  const goToStep = (step: WizardStep) => setStepIndex(WIZARD_STEPS.indexOf(step));

  const isStepValid = (): boolean => {
    switch (currentStep) {
      case 'name':
        return name.trim().length >= 2;
      case 'gender':
        return gender !== null;
      case 'height':
        return typeof heightCm === 'number' && heightCm >= 100 && heightCm <= 230;
      case 'front-image':
        return frontImage !== null;
      case 'side-image':
        return sideImage !== null;
      default:
        return true;
    }
  };

  return (
    <>
      <Navbar />
      <main className="section" style={{ minHeight: 'calc(100vh - 72px)', paddingTop: 'var(--space-7)' }}>
        <div className="container" style={{ maxWidth: 720 }}>
          <ProgressBar steps={STEP_LABELS} currentIndex={stepIndex} />

          <div
            className="card"
            style={{
              marginTop: 'var(--space-7)',
              padding: 'var(--space-7)',
              minHeight: 420,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
              >
                {currentStep === 'name' && (
                  <StepShell
                    icon={<User size={20} />}
                    title="What's your name?"
                    subtitle="We'll use this to label your measurement sheet."
                  >
                    <input
                      className="input"
                      placeholder="e.g. Aanya Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoFocus
                    />
                  </StepShell>
                )}

                {currentStep === 'gender' && (
                  <StepShell
                    icon={<ScanFace size={20} />}
                    title="Select your gender"
                    subtitle="This helps the AI apply the right body proportion model."
                  >
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                      {(['male', 'female', 'other'] as Gender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGender(g)}
                          className="panel"
                          style={{
                            padding: '18px 8px',
                            textAlign: 'center',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            border: `1.5px solid ${gender === g ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: gender === g ? 'var(--color-primary-light)' : 'var(--color-surface)',
                            color: gender === g ? 'var(--color-primary-dark)' : 'var(--color-text-primary)',
                            transition: 'all 150ms ease',
                          }}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </StepShell>
                )}

                {currentStep === 'height' && (
                  <StepShell
                    icon={<Ruler size={20} />}
                    title="What's your height?"
                    subtitle="This is the calibration reference for every other measurement — accuracy matters here."
                  >
                    <div className="flex" style={{ alignItems: 'center', gap: 12 }}>
                      <input
                        className="input"
                        type="number"
                        min={100}
                        max={230}
                        placeholder="170"
                        value={heightCm}
                        onChange={(e) =>
                          setHeightCm(e.target.value === '' ? '' : Number(e.target.value))
                        }
                        autoFocus
                      />
                      <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>cm</span>
                    </div>
                    <p className="text-small" style={{ marginTop: 10 }}>
                      Accepted range: 100cm – 230cm
                    </p>
                  </StepShell>
                )}

                {currentStep === 'front-image' && (
                  <StepShell
                    icon={<ScanFace size={20} />}
                    title="Front-facing photo"
                    subtitle="Stand straight, arms slightly away from your body, facing the camera directly."
                  >
                    <CaptureModeToggle mode={frontMode} onChange={setFrontMode} />
                    {frontMode === 'upload' ? (
                      <UploadBox
                        label="Front photo"
                        hint="Full body, good lighting, plain background works best"
                        value={frontImage}
                        onChange={setFrontImage}
                      />
                    ) : (
                      <WebcamCapture label="Front photo" value={frontImage} onChange={setFrontImage} />
                    )}
                  </StepShell>
                )}

                {currentStep === 'side-image' && (
                  <StepShell
                    icon={<ScanFace size={20} />}
                    title="Side-facing photo"
                    subtitle="Turn 90°, stand naturally, arms relaxed by your sides."
                  >
                    <CaptureModeToggle mode={sideMode} onChange={setSideMode} />
                    {sideMode === 'upload' ? (
                      <UploadBox
                        label="Side photo"
                        hint="Full body, same lighting and distance as your front photo"
                        value={sideImage}
                        onChange={setSideImage}
                      />
                    ) : (
                      <WebcamCapture label="Side photo" value={sideImage} onChange={setSideImage} />
                    )}
                  </StepShell>
                )}

                {currentStep === 'processing' && (
                  <ProcessingStep
                    name={name}
                    gender={gender as Gender}
                    heightCm={heightCm as number}
                    frontImage={frontImage as CapturedImage}
                    sideImage={sideImage as CapturedImage}
                    onComplete={() => navigate('/results')}
                    goToStep={goToStep}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {currentStep !== 'processing' && (
              <div className="flex-between" style={{ marginTop: 'var(--space-7)' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={goBack}
                  disabled={stepIndex === 0}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={goNext}
                  disabled={!isStepValid()}
                >
                  {currentStep === 'side-image' ? 'Analyze' : 'Continue'}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

function CaptureModeToggle({
  mode,
  onChange,
}: {
  mode: 'upload' | 'webcam';
  onChange: (mode: 'upload' | 'webcam') => void;
}) {
  return (
    <div className="panel flex" style={{ padding: 4, gap: 4, marginBottom: 'var(--space-4)', width: 'fit-content' }}>
      <button
        type="button"
        className="btn"
        style={{
          padding: '8px 16px',
          fontSize: '0.85rem',
          background: mode === 'upload' ? 'var(--color-primary)' : 'transparent',
          color: mode === 'upload' ? '#fff' : 'var(--color-text-secondary)',
        }}
        onClick={() => onChange('upload')}
      >
        <UploadCloud size={14} /> Upload
      </button>
      <button
        type="button"
        className="btn"
        style={{
          padding: '8px 16px',
          fontSize: '0.85rem',
          background: mode === 'webcam' ? 'var(--color-primary)' : 'transparent',
          color: mode === 'webcam' ? '#fff' : 'var(--color-text-secondary)',
        }}
        onClick={() => onChange('webcam')}
      >
        <WebcamIcon size={14} /> Webcam
      </button>
    </div>
  );
}

function StepShell({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <span
        className="flex-center"
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: 'var(--color-primary-light)',
          color: 'var(--color-primary-dark)',
          marginBottom: 'var(--space-4)',
        }}
      >
        {icon}
      </span>
      <h2 className="text-h2">{title}</h2>
      <p className="text-body" style={{ marginTop: 6, marginBottom: 'var(--space-6)' }}>
        {subtitle}
      </p>
      {children}
    </div>
  );
}

type ProcessingPhase =
  | 'loading-model'
  | 'analyzing-front'
  | 'analyzing-side'
  | 'done'
  | 'error';

interface ProcessingError {
  step: 'front-image' | 'side-image' | 'model';
  message: string;
}

const PHASE_LABEL: Record<ProcessingPhase, string> = {
  'loading-model': 'Loading AI pose model…',
  'analyzing-front': 'Analyzing front photo…',
  'analyzing-side': 'Analyzing side photo…',
  done: 'Analysis complete',
  error: 'Something went wrong',
};

/**
 * Runs the real MediaPipe Pose Landmarker pipeline against both captured
 * photos: decodes each image, detects the 33-point skeleton, renders the
 * overlay for visual confirmation, computes a visibility-based confidence
 * score, and persists everything needed for the Results page. Measurement
 * math itself (cm values from pixel landmarks) is intentionally NOT done
 * here — that's calibration.ts / measurement.ts in the next step. This step
 * only proves real landmarks are being produced from real photos.
 */
function ProcessingStep({
  name,
  gender,
  heightCm,
  frontImage,
  sideImage,
  onComplete,
  goToStep,
}: {
  name: string;
  gender: Gender;
  heightCm: number;
  frontImage: CapturedImage;
  sideImage: CapturedImage;
  onComplete: () => void;
  goToStep: (step: WizardStep) => void;
}) {
  const [phase, setPhase] = useState<ProcessingPhase>('loading-model');
  const [error, setError] = useState<ProcessingError | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);

  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const sideCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setError(null);
      setPhase('loading-model');

      try {
        const [frontImg, sideImg] = await Promise.all([
          loadImageElement(frontImage.file),
          loadImageElement(sideImage.file),
        ]);

        if (cancelled) return;
        setPhase('analyzing-front');
        const frontDetection = await detectPose(frontImg);
        if (cancelled) return;
        if (frontCanvasRef.current) {
          drawSkeletonOverlay(frontCanvasRef.current, frontImg, frontDetection.landmarks);
        }

        setPhase('analyzing-side');
        const sideDetection = await detectPose(sideImg);
        if (cancelled) return;
        if (sideCanvasRef.current) {
          drawSkeletonOverlay(sideCanvasRef.current, sideImg, sideDetection.landmarks);
        }

        const frontConfidence = getDetectionConfidence(frontDetection.landmarks);
        const sideConfidence = getDetectionConfidence(sideDetection.landmarks);
        const overallConfidence = Math.round((frontConfidence + sideConfidence) / 2);

        const measurements = computeMeasurements({
          frontLandmarks: frontDetection.landmarks,
          frontImageWidth: frontDetection.imageWidth,
          frontImageHeight: frontDetection.imageHeight,
          heightCm,
          gender,
        });

        const frontOverlayDataUrl = frontCanvasRef.current?.toDataURL('image/jpeg', 0.8) ?? '';
        const sideOverlayDataUrl = sideCanvasRef.current?.toDataURL('image/jpeg', 0.8) ?? '';

        savePoseSession({
          profile: { name, gender, heightCm },
          measurements,
          confidence: overallConfidence,
          frontLandmarks: frontDetection.landmarks,
          frontImageWidth: frontDetection.imageWidth,
          frontImageHeight: frontDetection.imageHeight,
          sideLandmarks: sideDetection.landmarks,
          sideImageWidth: sideDetection.imageWidth,
          sideImageHeight: sideDetection.imageHeight,
          frontOverlayDataUrl,
          sideOverlayDataUrl,
          capturedAt: new Date().toISOString(),
        });

        if (cancelled) return;
        setConfidence(overallConfidence);
        setPhase('done');
      } catch (err) {
        if (cancelled) return;

        if (err instanceof NoPoseDetectedError) {
          // Can't tell which image failed from the error alone — but since
          // front is detected first, reaching this during 'analyzing-front'
          // vs 'analyzing-side' phase tells us which photo to blame.
          setPhase((prevPhase) => {
            const failedStep = prevPhase === 'analyzing-side' ? 'side-image' : 'front-image';
            setError({
              step: failedStep,
              message:
                'No person could be detected in this photo. Make sure your full body is visible, well-lit, and facing the camera.',
            });
            return 'error';
          });
        } else if (err instanceof ModelLoadError) {
          setError({
            step: 'model',
            message:
              'The AI model failed to load. Check your internet connection and try again.',
          });
          setPhase('error');
        } else {
          setError({
            step: 'model',
            message: 'An unexpected error occurred while analyzing your photos.',
          });
          setPhase('error');
        }
      }
    }

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'error' && error) {
    return (
      <div
        className="flex-center"
        style={{ flex: 1, flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-6) 0' }}
      >
        <span
          className="flex-center"
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'rgba(217,83,79,0.1)',
            color: 'var(--color-error)',
          }}
        >
          <AlertTriangle size={26} />
        </span>
        <h2 className="text-h2">{PHASE_LABEL.error}</h2>
        <p className="text-body" style={{ textAlign: 'center', maxWidth: 420 }}>
          {error.message}
        </p>
        <div className="flex" style={{ gap: 12 }}>
          {error.step !== 'model' && (
            <button
              className="btn btn-primary"
              onClick={() => goToStep(error.step as WizardStep)}
            >
              Retake {error.step === 'front-image' ? 'front' : 'side'} photo
            </button>
          )}
          {error.step === 'model' && (
            <button className="btn btn-primary" onClick={() => setPhase('loading-model')}>
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  if (phase !== 'done') {
    return (
      <div
        className="flex-center"
        style={{ flex: 1, flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-6) 0' }}
      >
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
          className="flex-center"
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--color-primary-light)',
            color: 'var(--color-primary)',
          }}
        >
          <Loader2 size={26} />
        </motion.span>
        <h2 className="text-h2">{PHASE_LABEL[phase]}</h2>
        <p className="text-body" style={{ textAlign: 'center', maxWidth: 420 }}>
          Running the MediaPipe 33-point pose model on-device. This usually takes a few
          seconds — nothing is uploaded anywhere.
        </p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="flex" style={{ alignItems: 'center', gap: 10, marginBottom: 'var(--space-2)' }}>
        <span
          className="flex-center"
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(47,168,106,0.12)',
            color: 'var(--color-success)',
          }}
        >
          <CheckCircle2 size={18} />
        </span>
        <h2 className="text-h2" style={{ marginBottom: 0 }}>
          Pose detected
        </h2>
      </div>
      <p className="text-body" style={{ marginBottom: 'var(--space-5)' }}>
        Skeleton landmarks were extracted from both photos with{' '}
        <strong style={{ color: 'var(--color-text-primary)' }}>{confidence}% confidence</strong>.
      </p>

      <div
        className="grid"
        style={{ gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}
      >
        <div>
          <p className="text-small" style={{ marginBottom: 6, fontWeight: 600 }}>
            Front
          </p>
          <canvas
            ref={frontCanvasRef}
            style={{
              width: '100%',
              borderRadius: 'var(--radius-md)',
              border: '1.5px solid var(--color-border)',
            }}
          />
        </div>
        <div>
          <p className="text-small" style={{ marginBottom: 6, fontWeight: 600 }}>
            Side
          </p>
          <canvas
            ref={sideCanvasRef}
            style={{
              width: '100%',
              borderRadius: 'var(--radius-md)',
              border: '1.5px solid var(--color-border)',
            }}
          />
        </div>
      </div>

      <button className="btn btn-primary btn-lg" onClick={onComplete} style={{ marginTop: 'auto' }}>
        View My Measurements
        <ArrowRight size={18} />
      </button>
    </div>
  );
}
