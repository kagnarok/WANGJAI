import type { AuditKind } from '@/types/domain';
import type { IconName } from '@/components/ui/icon-paths';

/** Status key → [label, chip CSS class]. */
export const STATUS_CHIPS: Record<string, [label: string, className: string]> = {
  Completed: ['ครบถ้วน (Completed)', 'c-ok'],
  Draft: ['ร่าง (Draft)', 'c-warn'],
  empty: ['ยังไม่กรอก', 'c-n'],
  'Pending Review': ['รอตรวจสอบ (Pending Review)', 'c-blue'],
  'Need More Information': ['ขอข้อมูลเพิ่ม (Need More Information)', 'c-warn'],
  Approved: ['อนุมัติแล้ว (Approved)', 'c-ok'],
  Rejected: ['ปฏิเสธ (Rejected)', 'c-bad'],
  Sent: ['ส่งสำเร็จ (Sent)', 'c-ok'],
  Failed: ['ส่งไม่สำเร็จ (Failed)', 'c-bad'],
  Pending: ['กำลังส่ง (Pending)', 'c-blue'],
  'Pending Retry': ['กำลังส่งใหม่ (Pending Retry)', 'c-warn'],
  active: ['มีสิทธิ์อยู่', 'c-ok'],
  revoked: ['เพิกถอนแล้ว (Revoked)', 'c-bad'],
};

export const statusLabel = (s: string): string => STATUS_CHIPS[s]?.[0] ?? s;

export const AUDIT_KINDS: Record<AuditKind, [label: string, icon: IconName]> = {
  edit: ['แก้ไขข้อมูล', 'edit'],
  auth: ['ยืนยันตัวตน', 'face'],
  noti: ['แจ้งเตือน', 'bell'],
  contact: ['ผู้รับรู้', 'users'],
  legacy: ['คำขอ Legacy', 'file'],
  access: ['การเข้าถึง', 'eye'],
  ai: ['AI (จำลอง)', 'chip'],
};

/** Simulated one-time passcode used everywhere in the demo. */
export const DEMO_OTP = '123456';
