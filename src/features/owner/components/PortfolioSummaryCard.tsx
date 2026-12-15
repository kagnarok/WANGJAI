import { Icon } from '@/components/ui/Icon';
import { ASSET_TYPES } from '@/data/assets';
import { formatBaht } from '@/lib/format';
import { summarizePortfolio, type AssetRow } from '@/lib/portfolio';
import type { AssetKey } from '@/types/schema';

interface PortfolioSummaryCardProps {
  title: string;
  rows: AssetRow[];
  empty: string;
  /** Source documents, listed under the totals. */
  files?: string[];
}

/** Totals of known asset value, insurance payout and debt, plus the values still unknown. */
export function PortfolioSummaryCard({ title, rows, empty, files }: PortfolioSummaryCardProps) {
  const s = summarizePortfolio(rows);
  return (
    <div className="card" style={{ margin: 0 }}>
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="sm mut">{empty}</p>
      ) : (
        <>
          <div className="vrow">
            <span>มูลค่าทรัพย์สินที่ทราบ</span>
            <b>{formatBaht(s.knownAssetValue)} บาท</b>
          </div>
          {(Object.entries(s.breakdown) as [AssetKey, number][]).map(([key, v]) => (
            <div className="vrow sub2" key={key}>
              <span>· {ASSET_TYPES[key].n}</span>
              <span>{formatBaht(v)} บาท</span>
            </div>
          ))}
          <div className="vrow">
            <span>ทุนประกันชีวิตที่จ่ายเมื่อเสียชีวิต</span>
            <b>{formatBaht(s.insurancePayoutOnDeath)} บาท</b>
          </div>
          <div className="vrow">
            <span>หนี้สินที่ทราบยอด</span>
            <b style={{ color: 'var(--bad)' }}>{formatBaht(s.knownDebt)} บาท</b>
          </div>
          {s.unknownValues.length > 0 && (
            <div className="mt">
              <div className="xs mut">
                <Icon name="info" size={13} /> ยังไม่ทราบมูลค่า (ไม่นับรวมในยอดข้างบน)
              </div>
              <ul className="sm" style={{ margin: '6px 0 0', paddingLeft: 20 }}>
                {s.unknownValues.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          )}
          {files && files.length > 0 && (
            <p className="xs mut" style={{ margin: '12px 0 0' }}>
              จากเอกสาร {files.length} ไฟล์: {files.join(', ')}
            </p>
          )}
        </>
      )}
      <p className="xs mut" style={{ margin: '10px 0 0' }}>
        ยอดรวมเป็นการประมาณจากข้อมูลที่บันทึก ไม่ใช่การประเมินมูลค่าทางการ
      </p>
    </div>
  );
}
