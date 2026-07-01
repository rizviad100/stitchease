import {
  FilesetResolver,
  PoseLandmarker,
  DrawingUtils,
  type PoseLandmarkerResult,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';

/**
 * MediaPipe loads its WASM runtime and model weights from CDN at runtime —
 * there is no backend, so these must be publicly reachable URLs. Using the
 * jsDelivr-hosted WASM build (matching the npm package version) keeps the
 * runtime in sync with the @mediapipe/tasks-vision types we import above.
 */
const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';

/**
 * Standard MediaPipe 33-point pose landmark indices.
 * Reference: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker
 * Exported here (not in the measurement module) because these are a fixed
 * property of the model output, not a derived measurement concept.
 */
export const LANDMARK = {
  NOSE: 0,
  LEFT_EYE: 2,
  RIGHT_EYE: 5,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
} as const;

/** Landmarks used for calibration/measurement — visibility on these drives the confidence score. */
export const CORE_BODY_LANDMARKS = [
  LANDMARK.LEFT_SHOULDER,
  LANDMARK.RIGHT_SHOULDER,
  LANDMARK.LEFT_HIP,
  LANDMARK.RIGHT_HIP,
  LANDMARK.LEFT_ELBOW,
  LANDMARK.RIGHT_ELBOW,
  LANDMARK.LEFT_WRIST,
  LANDMARK.RIGHT_WRIST,
  LANDMARK.LEFT_KNEE,
  LANDMARK.RIGHT_KNEE,
  LANDMARK.LEFT_ANKLE,
  LANDMARK.RIGHT_ANKLE,
];

export class NoPoseDetectedError extends Error {
  constructor() {
    super('NO_POSE_DETECTED');
    this.name = 'NoPoseDetectedError';
  }
}

export class ModelLoadError extends Error {
  constructor(cause: unknown) {
    super('MODEL_LOAD_FAILED');
    this.name = 'ModelLoadError';
    this.cause = cause;
  }
}

let landmarkerPromise: Promise<PoseLandmarker> | null = null;
let videoLandmarkerPromise: Promise<PoseLandmarker> | null = null;

/**
 * Lazily creates a single shared PoseLandmarker instance (IMAGE running mode,
 * since the wizard processes two static photos rather than a video stream —
 * VIDEO mode is used separately by the live webcam feature).
 * Memoized as a module-level promise so repeated calls (front photo, then
 * side photo) reuse the same loaded model instead of re-downloading it.
 */
async function getLandmarker(): Promise<PoseLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
        return await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch (err) {
        landmarkerPromise = null; // allow retry on next call
        throw new ModelLoadError(err);
      }
    })();
  }
  return landmarkerPromise;
}

/** Pre-warms the model so the first detection in the wizard isn't slowed by the initial download. */
export function preloadPoseLandmarker(): void {
  void getLandmarker();
}

/**
 * Separate memoized landmarker in VIDEO running mode, used exclusively by
 * the live webcam feature. VIDEO mode requires monotonically increasing
 * timestamps and is optimized for frame-to-frame tracking, which is why it
 * cannot share the IMAGE-mode instance used for the two static wizard photos.
 */
async function getVideoLandmarker(): Promise<PoseLandmarker> {
  if (!videoLandmarkerPromise) {
    videoLandmarkerPromise = (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
        return await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch (err) {
        videoLandmarkerPromise = null;
        throw new ModelLoadError(err);
      }
    })();
  }
  return videoLandmarkerPromise;
}

export function preloadVideoPoseLandmarker(): void {
  void getVideoLandmarker();
}

/**
 * Runs pose detection on a single video frame. Returns null (rather than
 * throwing) when no pose is found, since this is called continuously in a
 * render loop — a momentary miss (e.g. user stepping out of frame) is
 * normal and should just skip drawing that frame, not raise an error.
 */
export async function detectPoseForVideo(
  video: HTMLVideoElement,
  timestampMs: number
): Promise<NormalizedLandmark[] | null> {
  const landmarker = await getVideoLandmarker();
  const result = landmarker.detectForVideo(video, timestampMs);
  if (!result.landmarks || result.landmarks.length === 0) return null;
  return result.landmarks[0];
}

/** Decodes a File into a loaded, ready-to-draw HTMLImageElement. */
export function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
    img.src = URL.createObjectURL(file);
  });
}

export interface PoseDetection {
  landmarks: NormalizedLandmark[];
  imageWidth: number;
  imageHeight: number;
}

/**
 * Runs pose detection on a single static image.
 * Throws NoPoseDetectedError if no person/pose is found (e.g. blurry photo,
 * subject out of frame) so callers can surface a clear retry prompt instead
 * of silently producing empty/garbage measurements.
 */
export async function detectPose(image: HTMLImageElement): Promise<PoseDetection> {
  const landmarker = await getLandmarker();
  const result: PoseLandmarkerResult = landmarker.detect(image);

  if (!result.landmarks || result.landmarks.length === 0) {
    throw new NoPoseDetectedError();
  }

  return {
    landmarks: result.landmarks[0],
    imageWidth: image.naturalWidth,
    imageHeight: image.naturalHeight,
  };
}

/**
 * Draws the source image plus the detected skeleton (connectors + joints)
 * onto a canvas, sized to the image's native resolution. Used both for the
 * wizard's processing-step visual confirmation and later reused for the
 * results page body diagram.
 */
export function drawSkeletonOverlay(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  landmarks: NormalizedLandmark[]
): void {
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

  const drawingUtils = new DrawingUtils(ctx);
  drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
    color: '#148BA6',
    lineWidth: Math.max(2, canvas.width / 250),
  });
  drawingUtils.drawLandmarks(landmarks, {
    color: '#F4B183',
    fillColor: '#F4B183',
    lineWidth: 1,
    radius: Math.max(2, canvas.width / 200),
  });
}

/**
 * Average visibility score (0-1) across the landmarks that matter for
 * measurement accuracy. This feeds the confidence score shown to the user —
 * low visibility (e.g. an arm cropped out of frame) should visibly lower
 * trust in the result rather than being silently ignored.
 */
export function getDetectionConfidence(landmarks: NormalizedLandmark[]): number {
  const visibilities = CORE_BODY_LANDMARKS.map((idx) => landmarks[idx]?.visibility ?? 0);
  const avg = visibilities.reduce((sum, v) => sum + v, 0) / visibilities.length;
  return Math.round(avg * 100);
}

/**
 * Draws only the skeleton (no background image) onto a transparent canvas —
 * used for the live webcam overlay, which sits positioned on top of the
 * <video> element itself rather than compositing onto a captured frame.
 * Caller is responsible for sizing the canvas to match the video's
 * displayed dimensions before each call.
 */
export function drawSkeletonLive(canvas: HTMLCanvasElement, landmarks: NormalizedLandmark[]): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const drawingUtils = new DrawingUtils(ctx);
  drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
    color: '#148BA6',
    lineWidth: 3,
  });
  drawingUtils.drawLandmarks(landmarks, {
    color: '#F4B183',
    fillColor: '#F4B183',
    lineWidth: 1,
    radius: 4,
  });
}
