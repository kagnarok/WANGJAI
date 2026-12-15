import type { FieldDef } from '@/types/schema';

export const CONTACT_FIELDS: FieldDef[] = [
  { k: 'name', l: 'ชื่อ-นามสกุล', t: 'text', req: true },
  {
    k: 'rel',
    l: 'ความสัมพันธ์',
    t: 'select',
    opts: ['คู่สมรส', 'บุตร', 'บิดา/มารดา', 'พี่น้อง', 'ญาติ', 'เพื่อน', 'อื่น ๆ'],
    req: true,
  },
  { k: 'idType', l: 'เอกสารยืนยันตัวตนของผู้รับรู้', t: 'radio', opts: ['บัตรประชาชน', 'Passport'], req: true, full: true },
  {
    k: 'idNo',
    l: 'เลขบัตรประชาชน / เลข Passport',
    t: 'text',
    req: true,
    idn: true,
    hint: 'ใช้เชื่อมโยงผู้รับรู้กับบัญชีของคุณ (ID Mapping) — ผู้รับรู้ต้องยืนยันด้วยเลขเดียวกันเมื่อเข้าสู่ระบบ',
  },
  { k: 'phone', l: 'เบอร์โทรศัพท์', t: 'tel', req: true },
  { k: 'email', l: 'อีเมล', t: 'email' },
  { k: 'ch', l: 'ช่องทางแจ้งเตือนที่ผู้รับรู้ยินยอม', t: 'checks', opts: ['Push Notification', 'SMS'], req: true, full: true },
];
export const LEGACY_REQUEST_FIELDS: FieldDef[] = [
  { k: 'death', l: 'วันที่เสียชีวิต', t: 'date', req: true, past: true },
  { k: 'cert', l: 'ใบมรณะบัตร', t: 'file', req: true },
  { k: 'rel', l: 'เอกสารแสดงความสัมพันธ์หรืออำนาจ', t: 'file', req: true, hint: 'เช่น ทะเบียนสมรส สูติบัตร หรือหนังสือมอบอำนาจ' },
  { k: 'idc', l: 'สำเนาบัตรประชาชนของผู้ยื่น', t: 'file', req: true },
  { k: 'note', l: 'หมายเหตุถึงเจ้าหน้าที่', t: 'textarea', full: true },
];
