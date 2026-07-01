import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { LANDMARK } from './mediapipe';

export interface CalibrationResult {
  /** Centimeters represented by one pixel in the source image. */
  cmPerPixel: number;
  /** Estimated full-body pixel height used to derive the scale. */
  pixelHeight: number;
}

const toPx = (lm: NormalizedLandmark, w: number, h: number) => ({ x: lm.x * w, y: lm.y * h });

/**
 * Derives a cm-per-pixel scale factor from the user's known real-world
 * height and the pixel span their body occupies in a photo.
 *
 * MediaPipe's pose model has no "top of head" landmark, so the crown is
 * estimated heuristically from the eye-to-nose offset (the vertical gap
 * between eye level and the crown is consistently a small, predictable
 * multiple of the eye-to-nose distance across adult head proportions).
 * This is an approximation, not a precise anatomical measurement — it is
 * accurate enough to calibrate body-width measurements to within a few
 * percent, which is what a hand-measured tailor reference also achieves.
 *
 * Assumes square camera pixels (true for essentially all phone cameras),
 * so the same scale factor is reused for both horizontal and vertical
 * pixel distances elsewhere in the measurement pipeline.
 */
export function calibrateScale(
  landmarks: NormalizedLandmark[],
  imageWidth: number,
  imageHeight: number,
  heightCm: number
): CalibrationResult {
  const leftEye = toPx(landmarks[LANDMARK.LEFT_EYE], imageWidth, imageHeight);
  const rightEye = toPx(landmarks[LANDMARK.RIGHT_EYE], imageWidth, imageHeight);
  const nose = toPx(landmarks[LANDMARK.NOSE], imageWidth, imageHeight);
  const leftHeel = toPx(landmarks[LANDMARK.LEFT_HEEL], imageWidth, imageHeight);
  const rightHeel = toPx(landmarks[LANDMARK.RIGHT_HEEL], imageWidth, imageHeight);
  const leftAnkle = toPx(landmarks[LANDMARK.LEFT_ANKLE], imageWidth, imageHeight);
  const rightAnkle = toPx(landmarks[LANDMARK.RIGHT_ANKLE], imageWidth, imageHeight);

  const eyeY = (leftEye.y + rightEye.y) / 2;
  const eyeToNose = Math.max(nose.y - eyeY, 1);
  const headTopY = eyeY - eyeToNose * 2.4;

  // Use the lowest (largest y) of heel/ankle landmarks as the floor reference —
  // whichever foot is more visible/planted tends to be the more reliable one.
  const floorY = Math.max(leftHeel.y, rightHeel.y, leftAnkle.y, rightAnkle.y);

  const pixelHeight = Math.max(floorY - headTopY, 1);
  const cmPerPixel = heightCm / pixelHeight;

  return { cmPerPixel, pixelHeight };
}
