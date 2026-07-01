import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { UserProfile, BodyMeasurements } from '../types/measurement';

const STORAGE_KEY = 'stitchease:pose-session';

export interface PoseSessionData {
  profile: UserProfile;
  measurements: BodyMeasurements;
  confidence: number;
  frontLandmarks: NormalizedLandmark[];
  frontImageWidth: number;
  frontImageHeight: number;
  sideLandmarks: NormalizedLandmark[];
  sideImageWidth: number;
  sideImageHeight: number;
  /** Base64 JPEG snapshots of the skeleton-overlay canvases, for the Results body diagram. */
  frontOverlayDataUrl: string;
  sideOverlayDataUrl: string;
  capturedAt: string;
}

/**
 * Persists detection + measurement output to sessionStorage so the Results
 * page (a separate route) can read it after navigation. Chosen over React
 * Router `state` because it survives a manual refresh on /results, and over
 * localStorage because measurement data + photos shouldn't outlive the
 * browser tab (privacy-conscious default for body data). Long-term history
 * is handled separately and explicitly via ai/history.ts.
 */
export function savePoseSession(data: PoseSessionData): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Failed to persist pose session', err);
  }
}

export function loadPoseSession(): PoseSessionData | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PoseSessionData;
  } catch (err) {
    console.warn('Failed to read pose session', err);
    return null;
  }
}

export function clearPoseSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}
