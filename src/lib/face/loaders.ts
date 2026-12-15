/** Client-only loaders for MediaPipe FaceLandmarker and face-api. Call only from effects or handlers. */
import { FA_JS, FA_MODEL, FA_SRI, FL_BASE, FL_MODEL } from './constants';
import type { LandmarkResult } from './liveness';

export interface Landmarker {
  detectForVideo(v: HTMLVideoElement, ts: number): LandmarkResult;
}
/* eslint-disable @typescript-eslint/no-explicit-any */
type FaceApi = any;

declare global {
  interface Window {
    faceapi?: FaceApi;
    /** Test hook: replaces the landmarker's detectForVideo. */
    __flStub?: (v: HTMLVideoElement, ts: number) => LandmarkResult;
    /** Test hook: replaces descriptor extraction. */
    __faDesc?: (v: HTMLVideoElement) => number[] | null | Promise<number[] | null>;
  }
}

let FLP: Promise<Landmarker> | null = null;
let FAP: Promise<void> | null = null;

// A plain import() of a remote URL would be resolved by the bundler; hide it from the static analysis.
const importUrl = new Function('u', 'return import(u)') as (u: string) => Promise<any>;

export function flInit(): Promise<Landmarker> {
  if (!FLP) {
    FLP = (async () => {
      const { FaceLandmarker, FilesetResolver } = await importUrl(FL_BASE + '/vision_bundle.mjs');
      const fs = await FilesetResolver.forVisionTasks(FL_BASE + '/wasm');
      const mk = (delegate: 'GPU' | 'CPU') =>
        FaceLandmarker.createFromOptions(fs, {
          baseOptions: { modelAssetPath: FL_MODEL, delegate },
          runningMode: 'VIDEO',
          numFaces: 2,
          outputFaceBlendshapes: true,
        });
      try {
        return (await mk('GPU')) as Landmarker;
      } catch {
        return (await mk('CPU')) as Landmarker;
      }
    })().catch((e) => {
      FLP = null;
      throw e;
    });
  }
  return FLP;
}

export function faInit(): Promise<void> {
  if (!FAP) {
    FAP = (async () => {
      if (!window.faceapi) {
        await new Promise<void>((res, rej) => {
          const sc = document.createElement('script');
          sc.src = FA_JS;
          sc.integrity = FA_SRI;
          sc.crossOrigin = 'anonymous';
          sc.onload = () => res();
          sc.onerror = () => {
            sc.remove();
            rej(new Error('face-api load'));
          };
          document.head.appendChild(sc);
        });
      }
      const faceapi = window.faceapi!;
      const tf = faceapi.tf;
      try {
        await tf.setBackend('webgl');
      } catch {}
      if (tf.getBackend() !== 'webgl') await tf.setBackend('cpu');
      await tf.ready();
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(FA_MODEL),
        faceapi.nets.faceLandmark68TinyNet.loadFromUri(FA_MODEL),
        faceapi.nets.faceRecognitionNet.loadFromUri(FA_MODEL),
      ]);
    })().catch((e) => {
      FAP = null;
      throw e;
    });
  }
  return FAP;
}

export function faPrefetch(): void {
  flInit().catch(() => {});
  faInit().catch(() => {});
}

export async function faDesc(el: HTMLVideoElement): Promise<number[] | null> {
  const faceapi = window.faceapi!;
  const r = await faceapi
    .detectSingleFace(el, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 }))
    .withFaceLandmarks(true)
    .withFaceDescriptor();
  return r ? Array.from(r.descriptor as ArrayLike<number>) : null;
}
