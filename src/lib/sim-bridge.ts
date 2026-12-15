import { DEMO_OTP } from '@/config/status';
import { SAMPLE_FILES } from '@/data/ai-extraction';
import { maskId } from '@/lib/identity';
import { demoNow, lastMessagesFor } from '@/lib/last-memory';
import { useDemoStore } from '@/store/demo-store';
import { useSimStore, type PassFail } from '@/store/sim-store';
import type { AuditKind, RequestStatus } from '@/types/domain';

/**
 * Test hook for browser automation (Playwright MCP `browser_evaluate`).
 * Lets a test read simulator output and force simulator results without clicking through the UI.
 * Everything here acts on the in-memory demo store only; no external system is called.
 *
 * Enabled in `next dev`, and in a production build only when `NEXT_PUBLIC_WANGJAI_SIM=1` is set at build time.
 */
export const SIM_BRIDGE_ENABLED =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_WANGJAI_SIM === '1';

/** Plain JSON copy, so results serialise cleanly back to the test runner. */
const json = <T>(v: T): T => JSON.parse(JSON.stringify(v));

const passFail = (v: unknown): PassFail | null => {
  if (v === 'pass' || v === 'fail' || v === null) return v;
  throw new Error('Expected "pass", "fail" or null');
};

const DECISIONS: RequestStatus[] = ['Approved', 'Rejected', 'Need More Information'];

function createBridge(navigate: (path: string) => void) {
  const demo = () => useDemoStore.getState();
  const sim = () => useSimStore.getState();

  return {
    version: 1,
    help: () =>
      [
        'go(path)                              เปลี่ยนหน้าแบบไม่โหลดใหม่ (โหลดหน้าใหม่จะล้างข้อมูลเดโม)',
        'signIn()                              เข้าสู่ระบบเป็นเจ้าของบัญชีตัวอย่าง ข้ามขั้นสมัคร',
        'state()                               สรุปสถานะเดโมและผลจำลองที่บังคับไว้',
        'otp()                                 รหัส OTP จำลอง (สมัคร, MFA, จับคู่ผู้รับรู้)',
        'setDopa("pass"|"fail"|null)           บังคับผล DOPA',
        'setFaceEnroll("pass"|"fail"|null)     บังคับผลลงทะเบียนใบหน้า',
        'setFace("pass"|"fail"|null)           บังคับผล Face Recognition + Liveness ก่อนบันทึก',
        'failNextSms(true|false)               ให้ SMS ฉบับแรกของการแจ้งเตือนครั้งถัดไปส่งไม่สำเร็จ',
        'outbox()                              การแจ้งเตือน Push/SMS ที่ส่งออกและสถานะ',
        'inbox(contactId?)                     ข้อความที่ผู้รับรู้ได้รับ',
        'retryDelivery(notificationId, index)  ส่งรายการที่ล้มเหลวใหม่',
        'contacts()                            ผู้รับรู้และสถานะการจับคู่ (เลขเอกสารปิดบัง)',
        'pairContact(contactId)                จับคู่ผู้รับรู้ (ID Mapping + OTP สำเร็จ)',
        'createRequest(contactId, death?)      ผู้รับรู้ยื่นใบมรณบัตร (ไฟล์จำลอง) → Pending Review',
        'requests()                            คำขอใบมรณบัตรและประวัติ',
        'decideRequest(id, status, reason?)    Admin ตัดสิน: Approved | Rejected | Need More Information',
        'lastMessages(contactId)               ความทรงจำสุดท้ายที่ผู้รับรู้เห็น (ว่างจนกว่าคำขอจะอนุมัติ)',
        'advanceClock(days)                    ข้ามเวลาเดโมไปข้างหน้า เพื่อเปิดข้อความที่ตั้งวันไว้',
        'sampleDocuments()                     ไฟล์ตัวอย่างสำหรับ AI สกัดเอกสาร (จำลอง)',
        'audit({ kind?, limit? })              Audit Log ล่าสุด',
        'reset()                               คืนข้อมูลเดโมและล้างผลที่บังคับไว้',
      ].join('\n'),

    go: (path: string) => {
      if (!path.startsWith('/')) throw new Error('path must start with /');
      navigate(path);
    },

    signIn: () => demo().completeSignIn(),

    state: () => {
      const s = demo();
      const { dopa, faceEnroll, face } = sim();
      return json({
        onboarded: s.onboarded,
        legacyUnlocked: s.legacy,
        clockShiftDays: Math.round(s.clockShift / 864e5),
        failNextSms: s.failSms,
        actAs: s.actAs,
        overrides: { dopa, faceEnroll, face },
        counts: {
          contacts: s.contacts.length,
          notifications: s.notis.length,
          requests: s.requests.length,
          audit: s.audit.length,
        },
      });
    },

    otp: () => DEMO_OTP,
    setDopa: (v: PassFail | null) => sim().setOverride('dopa', passFail(v)),
    setFaceEnroll: (v: PassFail | null) => sim().setOverride('faceEnroll', passFail(v)),
    setFace: (v: PassFail | null) => sim().setOverride('face', passFail(v)),

    failNextSms: (on = true) => {
      if (demo().failSms !== !!on) demo().toggleFailSms();
      return demo().failSms;
    },
    outbox: () => json(demo().notis),
    inbox: (contactId?: string) => json(contactId ? demo().inbox[contactId] || [] : demo().inbox),
    retryDelivery: (notificationId: string, index: number) => demo().retryDelivery(notificationId, index),

    contacts: () =>
      demo().contacts.map((c) => ({
        id: c.id,
        name: c.name,
        idType: c.idType,
        idNo: maskId(c.idType, c.idNo),
        status: c.status,
        paired: c.paired,
        channels: c.ch,
      })),
    pairContact: (contactId: string) => {
      if (!demo().contacts.some((c) => c.id === contactId)) throw new Error(`Unknown contact ${contactId}`);
      demo().pairContact(contactId);
    },

    createRequest: (contactId: string, death = new Date().toISOString().slice(0, 10)) => {
      const c = demo().contacts.find((x) => x.id === contactId);
      if (!c || c.status !== 'active') throw new Error(`No active contact ${contactId}`);
      demo().submitLegacyRequest({
        cid: contactId,
        death,
        note: 'สร้างจาก test hook',
        cert: 'death-certificate-sim.pdf',
        relationDoc: 'relationship-sim.pdf',
        idCopy: 'id-copy-sim.pdf',
      });
      return demo().requests[0].id;
    },
    requests: () => json(demo().requests),
    decideRequest: (requestId: string, status: RequestStatus, reason = '') => {
      if (!DECISIONS.includes(status)) throw new Error(`status must be one of ${DECISIONS.join(', ')}`);
      if (!demo().requests.some((r) => r.id === requestId)) throw new Error(`Unknown request ${requestId}`);
      demo().decideRequest(requestId, status, reason);
    },

    lastMessages: (contactId: string) =>
      json(
        lastMessagesFor(demo(), contactId).map(({ index, item, opensAt, isOpen }) => ({
          index,
          to: item.to,
          opensAt,
          isOpen,
        })),
      ),
    advanceClock: (days: number) => {
      if (!(days > 0)) throw new Error('days must be > 0');
      demo().advanceClockTo(new Date(demoNow(demo()) + days * 864e5).toISOString());
      return new Date(demoNow(demo())).toISOString();
    },
    sampleDocuments: () => SAMPLE_FILES.map((name) => `resources/test-documents/${name}`),

    audit: ({ kind, limit = 20 }: { kind?: AuditKind; limit?: number } = {}) =>
      json(demo().audit.filter((a) => !kind || a.kind === kind).slice(0, limit)),

    reset: () => {
      demo().resetDemo();
      sim().clearOverrides();
    },
  };
}

declare global {
  interface Window {
    __wangjai?: ReturnType<typeof createBridge>;
  }
}

/** Installs `window.__wangjai`. Returns a cleanup function. No-op when the bridge is disabled. */
export function installSimBridge(navigate: (path: string) => void): () => void {
  if (!SIM_BRIDGE_ENABLED || typeof window === 'undefined') return () => {};
  window.__wangjai = createBridge(navigate);
  return () => {
    delete window.__wangjai;
  };
}
