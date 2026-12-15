import type { AssetKey, Ctx } from '@/types/schema';

export interface AssetRow {
  key: AssetKey;
  item: Ctx;
}

export interface PortfolioSummary {
  /** Sum of every asset that has a stated value. */
  knownAssetValue: number;
  breakdown: Partial<Record<AssetKey, number>>;
  /** Life-insurance sums assured, paid out on death (not counted as an asset). */
  insurancePayoutOnDeath: number;
  knownDebt: number;
  /** Items whose value is not stated, so the totals above are a lower bound. */
  unknownValues: string[];
}

/** Which field holds the value of each asset type. */
const VALUE_FIELD: Partial<Record<AssetKey, string>> = {
  bank: 'balance',
  realestate: 'value',
  vehicle: 'value',
  invest: 'value',
  other: 'value',
};

const amount = (v: unknown): number | null => {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

const unknownLabel = (key: AssetKey, i: Ctx): string =>
  ({
    bank: `ยอดคงเหลือบัญชี ${i.accno || ''}`,
    insurance: `ทุนประกัน ${i.company || ''}`,
    realestate: `มูลค่า${i.ptype || 'บ้าน/ที่ดิน'} ${i.location || ''}`,
    vehicle: `มูลค่ารถปัจจุบัน ${i.model || ''}`,
    invest: `มูลค่าการลงทุน ${i.provider || ''}`,
    debt: `ยอดหนี้ ${i.dtype || ''} ${i.creditor || ''}`,
    other: `มูลค่า ${i.name || ''}`,
  })[key].trim();

export function summarizePortfolio(rows: AssetRow[]): PortfolioSummary {
  const s: PortfolioSummary = {
    knownAssetValue: 0,
    breakdown: {},
    insurancePayoutOnDeath: 0,
    knownDebt: 0,
    unknownValues: [],
  };
  rows.forEach(({ key, item }) => {
    const field = key === 'insurance' ? 'sumAssured' : key === 'debt' ? 'balance' : VALUE_FIELD[key];
    const n = field ? amount(item[field]) : null;
    if (n === null) {
      s.unknownValues.push(unknownLabel(key, item));
      return;
    }
    if (key === 'insurance') s.insurancePayoutOnDeath += n;
    else if (key === 'debt') s.knownDebt += n;
    else {
      s.knownAssetValue += n;
      s.breakdown[key] = round2((s.breakdown[key] || 0) + n);
    }
  });
  s.knownAssetValue = round2(s.knownAssetValue);
  s.insurancePayoutOnDeath = round2(s.insurancePayoutOnDeath);
  s.knownDebt = round2(s.knownDebt);
  return s;
}

/** Flattens `data.assets` into rows. */
export const assetRows = (assets: Record<string, Ctx[]>): AssetRow[] =>
  Object.entries(assets).flatMap(([key, items]) => (items || []).map((item) => ({ key: key as AssetKey, item })));
