export type Gender = 'male' | 'female' | 'other';

export interface UserProfile {
  name: string;
  gender: Gender;
  heightCm: number;
}

export interface CapturedImage {
  /** Object URL for preview/display */
  previewUrl: string;
  /** Raw file, kept for future MediaPipe processing */
  file: File;
}

export interface BodyMeasurements {
  shoulder: number;
  chest: number;
  waist: number;
  hip: number;
  neck: number;
  sleeve: number;
  inseam: number;
  thigh: number;
}

export interface MeasurementResult {
  profile: UserProfile;
  measurements: BodyMeasurements;
  /** 0-100, derived from landmark visibility scores */
  confidence: number;
  generatedAt: string;
}

export const WIZARD_STEPS = [
  'name',
  'gender',
  'height',
  'front-image',
  'side-image',
  'processing',
] as const;

export type WizardStep = (typeof WIZARD_STEPS)[number];
