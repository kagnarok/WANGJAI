import { ASSET_TYPES } from '@/data/assets';
import { EXTRACT_MS, extractFromPhoto, type ExtractionResult } from '@/data/ai-extraction';
import type { ToolDef } from '../types';

export interface ExtractAssetsInput {
  fileName: string;
}

/**
 * `ok` carries the mock extraction. Secrets listed in the fixture's `mustNotExtract`
 * (PIN, Password, CVV, OTP) are never part of `result`: the extractor drops them.
 */
export type ExtractAssetsOutput = { status: 'ok'; result: ExtractionResult } | { status: 'unreadable' };

/** Number of fields across all entries that the mock AI flagged as unsure. */
export function unsureCount(result: ExtractionResult): number {
  return result.entries.reduce((n, e) => n + Object.keys(e.flags).length, 0);
}

export const extractAssetsTool: ToolDef<ExtractAssetsInput, ExtractAssetsOutput> = {
  name: 'document.extract_assets',
  title: 'สกัดทรัพย์สินจากเอกสาร',
  description: 'อ่านเอกสารที่อัปโหลด (จำลอง) แล้วแยกเป็นรายการทรัพย์สิน/หนี้สินพร้อมช่องที่ AI ไม่มั่นใจ โดยไม่สกัดรหัสลับ',
  inputSchema: {
    type: 'object',
    properties: { fileName: { type: 'string', description: 'ชื่อไฟล์เอกสาร' } },
    required: ['fileName'],
  },
  delayMs: EXTRACT_MS,
  handler: ({ fileName }) => {
    const result = extractFromPhoto(fileName);
    return result ? { status: 'ok', result } : { status: 'unreadable' };
  },
  summarize: ({ fileName }, out) => {
    if (out.status !== 'ok') return `${fileName}: อ่านไม่ได้`;
    const kinds = [...new Set(out.result.entries.map((e) => ASSET_TYPES[e.key]?.n ?? e.key))];
    return `${fileName}: ${kinds.join(', ') || 'ไม่พบทรัพย์สิน'} · ช่องที่ไม่มั่นใจ ${unsureCount(out.result)}`;
  },
};
