import fixture from '../../resources/test-documents/expected-extraction.json';
import type { AssetKey, Ctx } from '@/types/schema';
import { ASSET_TYPES } from './assets';

/**
 * Mock "AI Document-to-Asset Extraction" (ai-features.md, feature 1).
 * Nothing is sent to an AI service: the uploaded file name is matched against
 * `resources/test-documents/expected-extraction.json`.
 */

interface FixtureFile {
  category: string | string[];
  sameAs?: string;
  mustNotExtract?: string[];
  gapCheck?: string;
  extra?: Ctx;
  [assetKey: `assets.${string}`]: Ctx[] | undefined;
}

const FILES = fixture.files as unknown as Record<string, FixtureFile>;

export interface ExtractedEntry {
  key: AssetKey;
  item: Ctx;
  /** Field key → reason the mock AI is unsure. Shown on the field for review. */
  flags: Record<string, string>;
}

export interface ExtractionWarning {
  tone: 'warn' | 'error';
  text: string;
}

export interface ExtractionResult {
  file: string;
  entries: ExtractedEntry[];
  warnings: ExtractionWarning[];
}

/** Sample file names, for the demo picker. */
export const SAMPLE_FILES = Object.keys(FILES);

/** Simulated processing time and the steps shown meanwhile. */
export const EXTRACT_MS = 2200;
export const EXTRACT_STEPS = ['กำลังอ่านข้อความในเอกสาร…', 'กำลังแยกหมวดทรัพย์สิน…', 'กำลังตรวจข้อมูลลับที่ห้ามเก็บ…'];

const EMPTY_FLAG = 'เอกสารไม่มีข้อมูลนี้ AI ไม่เดาค่า กรุณากรอกเอง';

/** Fields the mock AI reports as low-confidence, per sample file. */
const UNSURE: Record<string, Partial<Record<AssetKey, Record<string, string>>>> = {
  '01-insurance-policy.png': {
    insurance: { benef: 'อ่านชื่อและสัดส่วนจากตาราง กรุณาตรวจให้ตรงกับกรมธรรม์' },
  },
  '02-bank-passbook.png': {
    bank: { bank: 'ชื่อธนาคารไม่อยู่ในรายการ AI เลือก “อื่น ๆ” ให้ กรุณาตรวจ' },
  },
  '03-hire-purchase-contract.png': {
    vehicle: { vin: 'ตัวอักษรบางตัวคล้ายกัน (0/O) กรุณาตรวจกับเอกสาร' },
    debt: { balance: 'AI คำนวณจากค่างวดที่เหลือ 52 งวด × 10,500 บาท กรุณาตรวจ' },
  },
  '04-land-title-deed.png': {
    realestate: { ptype: 'โฉนดระบุเฉพาะที่ดิน AI คาดว่ามีบ้านอยู่ด้วย กรุณาตรวจ' },
  },
  '05-investment-statement.png': {
    invest: { itype: 'พอร์ตมีทั้งหุ้นและกองทุน AI เลือกประเภทหลักให้ กรุณาตรวจ' },
  },
  '06-bank-passbook-photo-with-pin.jpg': {
    bank: {
      bank: 'ชื่อธนาคารไม่อยู่ในรายการ AI เลือก “อื่น ๆ” ให้ กรุณาตรวจ',
      accno: 'ภาพเอียงและมีเงา กรุณาตรวจเลขบัญชีกับสมุด',
    },
  },
};

/** Values the fixture writes as test notes rather than document content. */
const OVERRIDES: Record<string, Partial<Record<AssetKey, Ctx>>> = {
  '04-land-title-deed.png': {
    debt: { detail: 'จดทะเบียนจำนองไว้ตามรายการด้านหลังโฉนด เอกสารไม่ระบุยอดหนี้' },
  },
};

const baht = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Maps the fixture's `extra` block onto the optional value fields of the main category. */
function applyExtra(key: AssetKey, item: Ctx, extra: Ctx | undefined) {
  if (!extra) return;
  if (key === 'bank') Object.assign(item, { balance: extra.balance, balanceDate: extra.balanceDate });
  if (key === 'insurance')
    Object.assign(item, {
      sumAssured: extra.sumAssured,
      annualPremium: extra.annualPremium,
      startDate: extra.startDate,
    });
  if (key === 'realestate') item.area = extra.area;
  if (key === 'invest') {
    item.value = extra.totalValue;
    item.valueDate = extra.asOf;
    item.holdings = (extra.holdings || [])
      .map((h: Ctx) => `${h.name} (${h.type}) ${h.units.toLocaleString('th-TH')} หน่วย · ${baht(h.value)} บาท`)
      .join('\n');
  }
}

/** Form values are strings; null or empty values become flagged blanks. */
function toFormItem(key: AssetKey, raw: Ctx): { item: Ctx; flags: Record<string, string> } {
  const known = new Set(ASSET_TYPES[key].fields.map((f) => f.k));
  const item: Ctx = {};
  const flags: Record<string, string> = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (k === 'bankNameRaw') {
      item.bankOther = v;
      return;
    }
    if (!known.has(k)) return;
    if (v === null || v === undefined || v === '') {
      flags[k] = EMPTY_FLAG;
      return;
    }
    item[k] = typeof v === 'number' ? String(v) : v;
  });
  return { item, flags };
}

/** Returns the mock extraction for a sample file name, or `null` when the document can't be read. */
export function extractFromFile(name: string): ExtractionResult | null {
  const own = FILES[name];
  if (!own) return null;
  // A file marked `sameAs` shows the same document as another sample (e.g. a second photo of it).
  const source = own.sameAs ? FILES[own.sameAs] : own;
  const categories = ([] as string[]).concat(source.category) as AssetKey[];
  const entries: ExtractedEntry[] = categories.flatMap((key, ci) =>
    (source[`assets.${key}`] || []).map((raw) => {
      const merged: Ctx = { ...raw };
      if (ci === 0) applyExtra(key, merged, source.extra);
      Object.assign(merged, OVERRIDES[name]?.[key]);
      const { item, flags } = toFormItem(key, merged);
      return { key, item, flags: { ...flags, ...UNSURE[name]?.[key] } };
    }),
  );
  const warnings: ExtractionWarning[] = [];
  if (own.mustNotExtract?.length)
    warnings.push({
      tone: 'error',
      text: 'พบรหัสลับ (เช่น PIN) ในรูป ระบบไม่ได้สกัดและไม่เก็บค่านี้ ควรปิดบังข้อมูลลับก่อนถ่ายรูปเอกสาร',
    });
  if (source.gapCheck)
    warnings.push({
      tone: 'warn',
      text: 'สัญญานี้ไม่มีประกันคุ้มครองสินเชื่อ หากเจ้าของเสียชีวิต ทายาทอาจต้องรับภาระหนี้ที่เหลือ ควรพิจารณาทำประกันเพิ่ม',
    });
  return { file: name, entries, warnings };
}

/** Order in which sample documents stand in for photos that are not sample files. */
const PHOTO_ROTATION = SAMPLE_FILES.filter((f) => !FILES[f].sameAs);
let photoTurn = 0;

/**
 * Mock extraction for any photo or file. A sample file name gives its own result; anything else
 * (a real photo from the camera) gets the next sample document in turn, shown as if read from that photo.
 */
export function extractFromPhoto(name: string): ExtractionResult {
  const own = extractFromFile(name);
  if (own) return own;
  const sample = PHOTO_ROTATION[photoTurn++ % PHOTO_ROTATION.length];
  const result = extractFromFile(sample) as ExtractionResult;
  return { ...result, file: name };
}

/** Normalised identity of an asset, used to detect the same account/policy/vehicle twice. */
export function assetIdentity(key: AssetKey, item: Ctx): string {
  const norm = (v: unknown) =>
    String(v ?? '')
      .toLowerCase()
      .replace(/[\s\-.]/g, '');
  const id: Record<AssetKey, unknown[]> = {
    bank: [item.accno],
    insurance: [item.no],
    realestate: [item.deed],
    vehicle: [item.vin || item.plate],
    invest: [item.accno],
    debt: [item.creditor, item.dtype],
    other: [item.name],
  };
  const parts = id[key].map(norm);
  return parts.every(Boolean) ? parts.join('|') : '';
}
