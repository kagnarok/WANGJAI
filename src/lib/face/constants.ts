/** Face enrollment and verification constants (ported from resources/prototype/index.html). */
export const FL_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0';
export const FL_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
export const FA_VER = '1.7.15';
export const FA_JS = `https://cdn.jsdelivr.net/npm/@vladmandic/face-api@${FA_VER}/dist/face-api.js`;
export const FA_MODEL = `https://cdn.jsdelivr.net/npm/@vladmandic/face-api@${FA_VER}/model`;
export const FA_SRI = 'sha384-M5nePoB6/w/a9JhtegEibSLGiJy/+QMZZMfvcxjWVCQW/HPwrQ7i21V/Px/8AyVA';
/** Euclidean distance between 128-d descriptors: every probe must be < FA_MAX and the best < FA_MATCH. */
export const FA_MATCH = 0.5;
export const FA_MAX = 0.6;
export const FL_TURN = 0.16;
export const FL_CENTER = 0.1;
export type Challenge = 'blink' | 'left' | 'right';
export const FL_LBL: Record<Challenge, string> = {
  blink: 'กะพริบตา 1 ครั้ง',
  left: 'หันหน้าไปทางซ้าย',
  right: 'หันหน้าไปทางขวา',
};
