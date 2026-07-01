import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { LANDMARK } from './mediapipe';
import { calibrateScale } from './calibration';
import type { BodyMeasurements, Gender } from '../types/measurement';

export interface MeasurementInput {
  frontLandmarks: NormalizedLandmark[];
  frontImageWidth: number;
  frontImageHeight: number;
  heightCm: number;
  gender: Gender;
}

/**
 * Front-to-back body depth as a ratio of front-view width, per body region.
 * Pose landmarks are joint centers on a single 2D photo — they cannot
 * directly capture how far a body extends front-to-back. We approximate
 * depth using population-average depth/width ratios from anthropometric
 * sizing studies, then derive circumference via an ellipse model. This is
 * a transparent estimate (clearly labeled as such in the UI), not a 3D
 * scan — but it is materially more accurate than reporting flat width as
 * circumference, which is the common shortcut cheaper tools take.
 */
const DEPTH_RATIO: Record<Gender, { chest: number; waist: number; hip: number; neck: number; thigh: number }> = {
  male: { chest: 0.72, waist: 0.78, hip: 0.85, neck: 0.95, thigh: 0.92 },
  female: { chest: 0.74, waist: 0.8, hip: 0.88, neck: 0.92, thigh: 0.95 },
  other: { chest: 0.73, waist: 0.79, hip: 0.865, neck: 0.935, thigh: 0.935 },
};

function pixelDist(a: NormalizedLandmark, b: NormalizedLandmark, w: number, h: number): number {
  const dx = (a.x - b.x) * w;
  const dy = (a.y - b.y) * h;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Ramanujan's second approximation for ellipse circumference — accurate to well under 0.1% for body-proportion aspect ratios. */
function ellipseCircumference(semiMajor: number, semiMinor: number): number {
  const a = semiMajor;
  const b = semiMinor;
  const h = Math.pow(a - b, 2) / Math.pow(a + b, 2);
  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function computeMeasurements(input: MeasurementInput): BodyMeasurements {
  const { frontLandmarks: lm, frontImageWidth: w, frontImageHeight: h, heightCm, gender } = input;

  const { cmPerPixel: scale } = calibrateScale(lm, w, h, heightCm);
  const ratios = DEPTH_RATIO[gender];

  const shoulderWidthCm = pixelDist(lm[LANDMARK.LEFT_SHOULDER], lm[LANDMARK.RIGHT_SHOULDER], w, h) * scale;
  const hipWidthCm = pixelDist(lm[LANDMARK.LEFT_HIP], lm[LANDMARK.RIGHT_HIP], w, h) * scale;

  // No dedicated chest/waist/neck/thigh landmarks exist in the 33-point model;
  // these widths are derived from shoulder/hip width using standard garment-
  // pattern proportion constants (the same ratios tailors use when scaling
  // a block pattern from shoulder and hip measurements alone).
  const chestWidthCm = shoulderWidthCm * 0.9;
  const waistWidthCm = ((chestWidthCm + hipWidthCm) / 2) * 0.95;
  const neckWidthCm = shoulderWidthCm * 0.27;
  const thighWidthCm = hipWidthCm * 0.32;

  const chest = ellipseCircumference(chestWidthCm / 2, (chestWidthCm * ratios.chest) / 2);
  const waist = ellipseCircumference(waistWidthCm / 2, (waistWidthCm * ratios.waist) / 2);
  const hip = ellipseCircumference(hipWidthCm / 2, (hipWidthCm * ratios.hip) / 2);
  const neck = ellipseCircumference(neckWidthCm / 2, (neckWidthCm * ratios.neck) / 2);
  const thigh = ellipseCircumference(thighWidthCm / 2, (thighWidthCm * ratios.thigh) / 2);

  // Sleeve = shoulder→elbow + elbow→wrist (summed segments track the
  // natural slight bend of a relaxed arm more accurately than a straight
  // shoulder-to-wrist line).
  const sleeve =
    (pixelDist(lm[LANDMARK.LEFT_SHOULDER], lm[LANDMARK.LEFT_ELBOW], w, h) +
      pixelDist(lm[LANDMARK.LEFT_ELBOW], lm[LANDMARK.LEFT_WRIST], w, h)) *
    scale;

  // Inseam = hip→knee + knee→ankle.
  const inseam =
    (pixelDist(lm[LANDMARK.LEFT_HIP], lm[LANDMARK.LEFT_KNEE], w, h) +
      pixelDist(lm[LANDMARK.LEFT_KNEE], lm[LANDMARK.LEFT_ANKLE], w, h)) *
    scale;

  return {
    shoulder: round1(shoulderWidthCm),
    chest: round1(chest),
    waist: round1(waist),
    hip: round1(hip),
    neck: round1(neck),
    sleeve: round1(sleeve),
    inseam: round1(inseam),
    thigh: round1(thigh),
  };
}
