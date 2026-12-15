'use client';
import { useState } from 'react';
import { Screen } from '@/components/layout/Screen';
import { Callout } from '@/components/ui/Callout';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { MediaPlayer } from '@/components/ui/MediaPlayer';
import { RELEASE_WHEN } from '@/data/sections';
import { formatDateTime } from '@/lib/format';
import { lastMessagesFor, type LastMessage } from '@/lib/last-memory';
import { useDemoStore } from '@/store/demo-store';
import { currentContact, ownerName } from '@/store/selectors';
import { AccessDenied } from './components/AccessDenied';

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });

function MessageCard({ m }: { m: LastMessage }) {
  const openLastMessage = useDemoStore((s) => s.openLastMessage);
  const advanceClockTo = useDemoStore((s) => s.advanceClockTo);
  const [shown, setShown] = useState(false);
  const title = `ถึง ${m.item.to || ''}`;

  if (!m.isOpen)
    return (
      <div className="card memo locked">
        <div className="ch">
          <h3>
            <Icon name="lock" size={18} /> ข้อความที่ยังไม่ถึงเวลาเปิด
          </h3>
          <Chip tone="c-warn">รอเปิด</Chip>
        </div>
        <p className="sm" style={{ margin: 0 }}>
          จะเปิดได้ในวันที่ <b>{formatDay(m.opensAt)}</b>
          {m.item.when === RELEASE_WHEN[1] ? ' (ครบ 1 ปีหลังเสียชีวิต)' : ' (วันสำคัญที่เจ้าของกำหนด)'}
        </p>
        <p className="xs mut">เนื้อหาจะถูกปิดไว้จนถึงวันนั้น ตามความประสงค์ของเจ้าของ</p>
        <button className="btn ghost sm" onClick={() => advanceClockTo(m.opensAt)}>
          <Icon name="clock" size={16} /> ข้ามเวลาไปวันที่เปิด (เดโม)
        </button>
      </div>
    );

  return (
    <div className="card memo">
      <div className="ch">
        <h3>
          <Icon name="heart" size={18} /> {title}
        </h3>
        <span className="xs mut">เปิดเมื่อ {formatDateTime(m.opensAt)}</span>
      </div>
      {shown ? (
        <>
          <p className="memo-body">{m.item.body}</p>
          {m.item.media?.name && <MediaPlayer file={m.item.media} label={`วิดีโอหรือเสียง ${title}`} />}
        </>
      ) : (
        <button
          className="btn w"
          onClick={() => {
            openLastMessage(m.index);
            setShown(true);
          }}
        >
          <Icon name="book" size={18} /> เปิดอ่านข้อความ{m.item.media?.name ? 'และวิดีโอ' : ''}
        </button>
      )}
    </div>
  );
}

/** Last messages and videos the owner left for this contact. Opens only after a Legacy request is approved. */
export function LastMemoryScreen() {
  const state = useDemoStore();
  const c = currentContact(state);
  if (!c || c.status !== 'active' || !c.paired) {
    return (
      <Screen title="ไม่มีสิทธิ์" backHref="/contact">
        <AccessDenied title="ไม่มีสิทธิ์เข้าถึงหน้านี้" />
      </Screen>
    );
  }
  if (!state.legacy) {
    return (
      <Screen title="ความทรงจำสุดท้าย" backHref="/contact">
        <div className="card">
          <EmptyState
            icon="lock"
            title="ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ"
            text="ข้อความและวิดีโอที่เจ้าของฝากไว้จะเปิดได้หลังเจ้าหน้าที่อนุมัติคำขอแจ้งการเสียชีวิตเท่านั้น"
          />
        </div>
      </Screen>
    );
  }

  const msgs = lastMessagesFor(state, c.id);
  return (
    <Screen title="ความทรงจำสุดท้าย" subtitle={`จาก ${ownerName(state)} ถึงคุณ`} backHref="/contact">
      {msgs.length ? (
        <div className="stk">
          {msgs.map((m) => (
            <MessageCard key={m.index} m={m} />
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState icon="book" title="ไม่มีข้อความที่ฝากถึงคุณ" text="เจ้าของไม่ได้ฝากข้อความหรือวิดีโอถึงคุณไว้" />
        </div>
      )}
      <Callout tone="info" small className="mt">
        คุณเห็นเฉพาะข้อความที่เจ้าของเลือกให้คุณ · ทุกการเปิดถูกบันทึกใน Audit Log
      </Callout>
    </Screen>
  );
}
