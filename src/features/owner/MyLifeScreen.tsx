'use client';

import { useAppNavigation } from '@/components/layout/NavigationGuard';
import { Screen } from '@/components/layout/Screen';
import { Callout } from '@/components/ui/Callout';
import { StatusChip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CATEGORIES } from '@/data/categories';
import { formatDateTime } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import { categoryStatus, progressPercent } from '@/store/selectors';
import { categoryHref } from './paths';

export function MyLifeScreen() {
  const nav = useAppNavigation();
  const state = useDemoStore();
  const percent = progressPercent(state);
  const count = (s: string) => CATEGORIES.filter((c) => categoryStatus(state, c.key) === s).length;
  const allowed = Object.values(state.disclosure).filter(Boolean).length;

  return (
    <Screen title="ข้อมูลผู้กรอก" subtitle="My Life · 8 หมวดหลัก" backHref="/owner">
      <div className="split">
        <div className="card lst">
          {CATEGORIES.map((c, i) => {
            const status = categoryStatus(state, c.key);
            const updated = state.meta[c.key]?.updated;
            return (
              <button key={c.key} className="rowl tint" onClick={() => nav.push(categoryHref(c.key))}>
                <span className="ico tl2">
                  <Icon name={c.icon} size={22} />
                </span>
                <span className="tx">
                  <b>
                    {i + 1}. {c.name}
                  </b>
                  <span>{updated ? 'แก้ไขล่าสุด ' + formatDateTime(updated) : 'ยังไม่ได้บันทึก'}</span>
                </span>
                {status === 'Completed' ? (
                  <span style={{ color: 'var(--ok)' }}>
                    <Icon name="check" size={20} />
                  </span>
                ) : (
                  <StatusChip status={status} />
                )}
              </button>
            );
          })}
        </div>
        <div>
          <Callout tone="warn">
            <b>ก่อนบันทึกข้อมูล</b> ต้องยืนยันตัวตนด้วยใบหน้า (FR) ทุกครั้ง และเมื่อบันทึกสำเร็จ ระบบจะแจ้งเตือนไปยังผู้รับรู้ทุกคน (ข้อความกลาง
            ไม่เปิดเผยรายละเอียด)
          </Callout>
          <button className="rowl" style={{ margin: 0 }} onClick={() => nav.push('/owner/disclosure')}>
            <span className="ico bl">
              <Icon name="sliders" size={22} />
            </span>
            <span className="tx">
              <b>สิทธิ์การเข้าถึงของผู้รับรู้</b>
              <span>{allowed} จาก 8 หมวดที่อนุญาต · สินทรัพย์ล็อกจนกว่าจะอนุมัติ</span>
            </span>
            <Icon name="right" size={18} />
          </button>
          <div className="card">
            <h3>ความคืบหน้า</h3>
            <div className="row mt" style={{ justifyContent: 'space-between' }}>
              <span className="sm mut">
                ครบถ้วน {count('Completed')} · ร่าง {count('Draft')} · ยังไม่กรอก {count('empty')}
              </span>
              <b>{percent}%</b>
            </div>
            <ProgressBar percent={percent} className="mt" />
          </div>
        </div>
      </div>
    </Screen>
  );
}
