export const UNLOCK_STEPS = [
  'ผู้รับอัปโหลดใบมรณะบัตรของเจ้าของข้อมูล',
  'ระบบสร้างคำขอตรวจสอบ',
  'Admin / Verifier ตรวจสอบเอกสาร',
  'Admin / Verifier อนุมัติ',
  'ระบบปลดล็อกเฉพาะสินทรัพย์และข้อมูลทางการเงินที่เจ้าของอนุญาต',
];

/** Access-rights table: `locked` rows stay locked until a Legacy request is approved. */
export const ACCESS_RIGHTS: { name: string; locked: boolean }[] = [
  { name: 'ข้อมูลส่วนตัว', locked: false },
  { name: 'ข้อมูลสุขภาพ', locked: false },
  { name: 'ความประสงค์ในการรักษา', locked: false },
  { name: 'เอกสารและข้อมูลอื่นที่อนุญาต', locked: false },
  { name: 'สินทรัพย์', locked: true },
  { name: 'ข้อมูลทางการเงิน', locked: true },
];

export const REQUEST_STATUSES = ['Pending Review', 'Need More Information', 'Approved', 'Rejected'] as const;
