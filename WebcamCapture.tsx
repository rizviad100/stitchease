import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Camera, VideoOff, RefreshCw, AlertTriangle } from 'lucide-react';
import {
  detectPoseForVideo,
  drawSkeletonLive,
  preloadVideoPoseLandmarker,
} from '../ai/mediapipe';
import type { CapturedImage } from '../types/measurement';

interface WebcamCaptureProps {
  label: string;
  value: CapturedImage | null;
  onChange: (value: CapturedImage | null) => void;
}

type CamState = 'requesting' | 'live' | 'denied' | 'unsupported' | 'captured';

export default function WebcamCapture({ label, value, onChange }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const [state, setState] = useState<CamState>(value ? 'captured' : 'requesting');
  const [poseFound, setPoseFound] = useState(false);

  const stopStream = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState('unsupported');
      return;
    }
    setState('requesting');
    preloadVideoPoseLandmarker();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState('live');
      loop();
    } catch {
      setState('denied');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loop = useCallback(() => {
    const video = videoRef.current;
    const canvas = overlayRef.current;
    if (!video || !canvas || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(loop);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    detectPoseForVideo(video, performance.now()).then((landmarks) => {
      if (landmarks) {
        drawSkeletonLive(canvas, landmarks);
        setPoseFound(true);
      } else {
        canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
        setPoseFound(false);
      }
    });

    rafRef.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    if (!value) startCamera();
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = video.videoWidth;
    snapCanvas.height = video.videoHeight;
    const ctx = snapCanvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);

    snapCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `webcam-${Date.now()}.jpg`, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);
        stopStream();
        setState('captured');
        onChange({ file, previewUrl });
      },
      'image/jpeg',
      0.92
    );
  };

  const retake = () => {
    if (value) URL.revokeObjectURL(value.previewUrl);
    onChange(null);
    setState('requesting');
    startCamera();
  };

  return (
    <div style={{ width: '100%' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-2)' }}>
        <span className="label" style={{ marginBottom: 0 }}>{label}</span>
        {state === 'captured' && (
          <button
            type="button"
            onClick={retake}
            className="btn-ghost"
            style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 8 }}
          >
            <RefreshCw size={13} /> Retake
          </button>
        )}
      </div>

      <div
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          border: '1.5px solid var(--color-border)',
          aspectRatio: '3 / 4',
          maxHeight: 360,
          background: '#111',
        }}
      >
        {state === 'captured' && value ? (
          <img src={value.previewUrl} alt={`${label} captured`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <>
            <video
              ref={videoRef}
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
            />
            <canvas
              ref={overlayRef}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                transform: 'scaleX(-1)',
              }}
            />
            {state === 'live' && (
              <span
                className="badge"
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 10,
                  background: poseFound ? 'rgba(47,168,106,0.85)' : 'rgba(217,83,79,0.85)',
                  color: '#fff',
                }}
              >
                {poseFound ? 'Pose detected' : 'No pose found'}
              </span>
            )}
            {(state === 'requesting' || state === 'denied' || state === 'unsupported') && (
              <div className="flex-center" style={{ position: 'absolute', inset: 0, flexDirection: 'column', gap: 10, color: '#fff', padding: 24, textAlign: 'center' }}>
                {state === 'requesting' && (
                  <>
                    <Camera size={28} />
                    <p className="text-small" style={{ color: '#fff' }}>Requesting camera access…</p>
                  </>
                )}
                {state === 'denied' && (
                  <>
                    <AlertTriangle size={28} />
                    <p className="text-small" style={{ color: '#fff' }}>
                      Camera access denied. Allow camera permission and try again.
                    </p>
                    <button className="btn btn-secondary" onClick={startCamera}>Try again</button>
                  </>
                )}
                {state === 'unsupported' && (
                  <>
                    <VideoOff size={28} />
                    <p className="text-small" style={{ color: '#fff' }}>
                      Webcam isn't supported in this browser. Try uploading a photo instead.
                    </p>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {state === 'live' && (
        <motion.button
          whileTap={{ scale: 0.96 }}
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 'var(--space-3)' }}
          onClick={capture}
        >
          <Camera size={16} />
          Capture Photo
        </motion.button>
      )}
    </div>
  );
}
