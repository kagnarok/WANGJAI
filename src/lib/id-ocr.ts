/** Client-only on-device OCR of a Thai ID card (Tesseract.js, pinned + SRI). The image is never uploaded. */
import { findDob, findThaiId } from '@/lib/thai-id';

const SRC = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
const SRI = 'sha384-2BQ3U3OdKOb0Uczxqr41I9UvZkzr4V9Hv8uSzMMZAlmhsFClvdZX5wi5fDCzG+tM';

interface OcrWorker {
  setParameters: (p: Record<string, string>) => Promise<unknown>;
  recognize: (img: HTMLCanvasElement) => Promise<{ data: { text: string } }>;
}
interface TesseractGlobal {
  createWorker: (lang: string) => Promise<OcrWorker>;
}

export interface IdOcrResult {
  no: string;
  dob: string;
  /** 'error' when the OCR engine could not load or run. */
  status: 'done' | 'error';
}

let workerP: Promise<OcrWorker> | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** Loads the script and creates one worker, once. Retries after a failure. */
export function ocrInit(): Promise<OcrWorker> {
  if (!workerP) {
    workerP = new Promise<void>((res, rej) => {
      if ((window as unknown as { Tesseract?: unknown }).Tesseract) return res();
      const sc = document.createElement('script');
      sc.src = SRC;
      sc.integrity = SRI;
      sc.crossOrigin = 'anonymous';
      sc.onload = () => res();
      sc.onerror = () => {
        sc.remove();
        rej(new Error('ocr load'));
      };
      document.head.appendChild(sc);
    })
      .then(() => (window as unknown as { Tesseract: TesseractGlobal }).Tesseract.createWorker('eng'))
      .catch((e) => {
        workerP = null;
        throw e;
      });
  }
  return workerP;
}

type Crop = [x0: number, y0: number, x1: number, y1: number, psm: string, band: boolean, rot: boolean];
const NB: [number, number, number, number] = [0, 0, 1, 0.45];
const DB: [number, number, number, number] = [0.26, 0.36, 0.77, 0.65];
// number band, birth-date band, whole card, then both bands upside down
const CROPS: Crop[] = [
  [...NB, '6', false, false],
  [...DB, '6', true, false],
  [0, 0, 1, 1, '11', false, false],
  [...NB, '6', false, true],
  [...DB, '6', true, true],
];

/** Reads ID number and birth date. Jobs run one at a time; `cancelled()` is checked between crops. */
export function readIdCard(src: HTMLCanvasElement, cancelled: () => boolean): Promise<IdOcrResult | null> {
  const job = queue.then(() => run(src, cancelled));
  queue = job.catch(() => null);
  return job;
}

async function run(src: HTMLCanvasElement, cancelled: () => boolean): Promise<IdOcrResult | null> {
  const r: IdOcrResult = { no: '', dob: '', status: 'done' };
  try {
    const w = await ocrInit();
    const W = src.width;
    const H = src.height;
    const k = Math.min(3, Math.max(1, 900 / H));
    const cut = (x0: number, y0: number, x1: number, y1: number, rot: boolean) => {
      const c = document.createElement('canvas');
      c.width = Math.round(W * (x1 - x0) * k);
      c.height = Math.round(H * (y1 - y0) * k);
      const x = c.getContext('2d')!;
      if (rot) {
        x.translate(c.width, c.height);
        x.rotate(Math.PI);
      }
      x.drawImage(
        src,
        W * (rot ? 1 - x1 : x0),
        H * (rot ? 1 - y1 : y0),
        W * (x1 - x0),
        H * (y1 - y0),
        0,
        0,
        c.width,
        c.height,
      );
      return c;
    };
    for (const [x0, y0, x1, y1, psm, band, rot] of CROPS) {
      if (cancelled()) return null;
      if ((r.no && r.dob) || (rot && (r.no || r.dob))) break;
      await w.setParameters({ tessedit_pageseg_mode: psm });
      const t = (await w.recognize(cut(x0, y0, x1, y1, rot))).data.text;
      if (!r.no) r.no = findThaiId(t);
      if (!r.dob) r.dob = findDob(t, band);
    }
  } catch {
    r.status = 'error';
  }
  return cancelled() ? null : r;
}
