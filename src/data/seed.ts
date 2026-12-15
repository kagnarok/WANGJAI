import { ago } from '@/lib/format';
import { CATEGORIES } from './categories';
import { UNDECIDED } from './options';
import type { DemoDomainState } from '@/store/types';
import type { CategoryKey } from '@/types/schema';

/** Neutral notification text: never reveals what changed. */
export const neutralMessage = (time: string, ownerName = 'วางใจ ใจดี'): string =>
  `คุณ${ownerName} ได้อัปเดตข้อมูลใน WANGJAI เมื่อ ${new Date(time).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })} เปิดแอปเพื่อดูรายละเอียดสถานะ`;

/** Fresh sample data for the demo (all fictional). */
export function createSeed(): DemoDomainState {
  const neutral = neutralMessage;
  const c1 = 'c1',
    c2 = 'c2';
  return {
    onboarded: false,
    pin: '135790',
    actAs: c1,
    failSms: false,
    legacy: false,
    clockShift: 0,
    reg: { name: 'วางใจ ใจดี', phone: '', email: '', idno: '', dob: '', idImg: '', terms: false, pdpa: false },
    faceTpl: null,
    contacts: [
      {
        id: c1,
        name: 'คุณสมใจ ใจดี',
        rel: 'คู่สมรส',
        idType: 'บัตรประชาชน',
        idNo: '3-1001-00012-34-5',
        phone: '089-123-4567',
        email: '',
        ch: ['Push Notification', 'SMS'],
        status: 'active',
        added: ago(20),
        paired: null,
      },
      {
        id: c2,
        name: 'คุณสมชาย ใจดี',
        rel: 'บุตร',
        idType: 'Passport',
        idNo: 'AA1234567',
        phone: '081-456-7890',
        email: '',
        ch: ['Push Notification', 'SMS'],
        status: 'active',
        added: ago(18),
        paired: null,
      },
    ],
    discAsset: { bank: true, insurance: true, realestate: true, vehicle: true, invest: true, debt: true, other: true },
    data: {
      personal: {
        name: 'วางใจ ใจดี',
        dob: '1993-05-19',
        idno: '1-2345-67890-12-3',
        phone: '081-234-5678',
        email: 'wangjai@example.com',
        address: '99/9 ถนนสุขใจ แขวงสบายดี เขตตัวอย่าง กรุงเทพฯ 10000',
      },
      health: {
        chronic: 'มี',
        diseases: [
          {
            name: 'ความดันโลหิตสูง',
            diag: '2021-03-02',
            provider: 'โรงพยาบาลตัวอย่าง / พญ.ใจดี รักษ์สุข',
            tstatus: 'ควบคุมอาการได้',
          },
        ],
        meds: [
          {
            name: 'Amlodipine',
            form: 'เม็ด',
            dose: '5 mg',
            qty: '1 เม็ด',
            freq: 'วันละ 1 ครั้ง หลังอาหารเช้า',
            purpose: 'ความดันโลหิตสูง',
            mstatus: 'กำลังใช้',
          },
        ],
        drugA: 'เคยแพ้',
        foodA: 'ไม่เคยแพ้',
        allergies: [{ kind: 'ยา', name: 'Penicillin', sym: ['ผื่น', 'คัน'], sev: 'ปานกลาง' }],
        providers: [
          { ptype: 'โรงพยาบาล', name: 'โรงพยาบาลตัวอย่าง', dept: 'อายุรกรรม', tel: '02-000-0000', main: 'โรงพยาบาลหลัก' },
        ],
        emerg: [
          { name: 'คุณสมใจ ใจดี', rel: 'คู่สมรส', tel1: '089-123-4567' },
          { name: 'คุณสมชาย ใจดี', rel: 'บุตร', tel1: '081-456-7890' },
        ],
      },
      care: {
        treat: 'เน้นคุณภาพชีวิต',
        treatAt: 'บ้าน',
        decide: [c1],
        pal: 'ต้องการ',
        palNeeds: ['บรรเทาปวดหรืออาการทุกข์ทรมาน', 'สนับสนุนครอบครัวและผู้ดูแล'],
        palPlace: 'บ้าน',
        cpr: UNDECIDED,
        l_vent: 'ขอปรึกษาแพทย์',
        l_icu: UNDECIDED,
      },
      donation: {},
      funeral: {},
      assets: {
        bank: [
          { bank: 'ธนาคารกรุงเทพ', atype: 'ออมทรัพย์', accno: '123-4-56789-0', owner: 'วางใจ ใจดี', branch: 'สาขาตัวอย่าง' },
          { bank: 'ธนาคารกสิกรไทย', atype: 'ฝากประจำ', accno: '987-6-54321-0', owner: 'วางใจ ใจดี' },
        ],
        insurance: [
          { company: 'บริษัทประกันชีวิตตัวอย่าง', ptype: 'ประกันชีวิตแบบตลอดชีพ', no: 'POL-000123', benef: 'คุณสมใจ ใจดี' },
        ],
        realestate: [{ ptype: 'บ้าน', location: 'กรุงเทพฯ', deed: 'โฉนดเลขที่ 00000', holder: 'วางใจ ใจดี' }],
        vehicle: [{ model: 'Toyota Yaris', plate: 'กข 1234 กรุงเทพมหานคร', loan: 'ผ่อนหมดแล้ว' }],
        invest: [],
        debt: [{ creditor: 'ธนาคารตัวอย่าง', dtype: 'สินเชื่อบ้าน', balance: '850000', due: '2034-12-31' }],
        other: [],
      },
      docs: {
        items: [
          {
            title: 'หนังสือแสดงเจตนาตามมาตรา 12',
            dtype: 'หนังสือแสดงเจตนาตามมาตรา 12',
            file: { name: 'living-will.pdf' },
            orig: 'ตู้เซฟห้องนอน',
            knows: [c1],
            up: ago(10),
          },
          {
            title: 'กรมธรรม์ประกันชีวิต',
            dtype: 'เอกสารประกันชีวิต',
            file: { name: 'policy-000123.pdf' },
            orig: 'แฟ้มสีฟ้า ลิ้นชักโต๊ะทำงาน',
            knows: [c1, c2],
            up: ago(9),
          },
        ],
      },
      legacy: {
        story: 'ขอบคุณที่อยู่ข้างกันมาตลอด ชีวิตนี้มีความสุขเพราะทุกคน',
        msgs: [
          {
            to: 'คุณสมใจ คู่ชีวิตของฉัน',
            body: 'ขอบคุณที่ดูแลกันมาทุกวัน อย่าเศร้านานนะ ดูแลสุขภาพและใช้ชีวิตให้มีความสุขแทนฉันด้วย',
            media: { name: 'ถึงสมใจ.mp4' },
            when: 'หลังคำขอได้รับอนุมัติ',
            see: [c1],
          },
          {
            to: 'สมชาย ลูกรัก',
            body: 'ครบหนึ่งปีแล้ว พ่อภูมิใจในตัวลูกเสมอ ดูแลแม่ให้ดี และอย่าลืมทำสิ่งที่ลูกรัก',
            when: 'ครบ 1 ปีหลังเสียชีวิต',
            see: [c2],
          },
        ],
      },
    },
    meta: {
      personal: { status: 'Completed', updated: ago(12) },
      health: { status: 'Completed', updated: ago(11) },
      care: { status: 'Draft', updated: ago(6) },
      assets: { status: 'Completed', updated: ago(8) },
      docs: { status: 'Completed', updated: ago(9) },
      legacy: { status: 'Completed', updated: ago(5) },
    },
    disclosure: Object.fromEntries(CATEGORIES.map((c) => [c.key, true])) as Record<CategoryKey, boolean>,
    hist: {},
    requests: [],
    scanSession: [],
    toolCalls: [],
    notis: [
      {
        id: 'n0',
        time: ago(6),
        label: 'อัปเดตความประสงค์ด้านการรักษา',
        deliveries: [
          { cid: c1, name: 'คุณสมใจ ใจดี', ch: 'Push Notification', status: 'Sent', tries: 1 },
          { cid: c1, name: 'คุณสมใจ ใจดี', ch: 'SMS', status: 'Sent', tries: 1 },
          { cid: c2, name: 'คุณสมชาย ใจดี', ch: 'Push Notification', status: 'Sent', tries: 1 },
          { cid: c2, name: 'คุณสมชาย ใจดี', ch: 'SMS', status: 'Sent', tries: 1 },
        ],
      },
    ],
    inbox: {
      [c1]: [{ time: ago(6), ch: 'Push Notification', msg: neutral(ago(6)) }],
      [c2]: [{ time: ago(6), ch: 'Push Notification', msg: neutral(ago(6)) }],
    },
    audit: [
      { time: ago(6), actor: 'ระบบ', kind: 'noti', act: 'ส่งแจ้งเตือน 4 รายการ (Push/SMS) ผลการส่ง: สำเร็จทั้งหมด' },
      {
        time: ago(6),
        actor: 'เจ้าของบัญชี',
        kind: 'edit',
        act: 'แก้ไข “ความประสงค์ด้านการรักษา”',
        det: 'ฟิลด์ที่เปลี่ยน: แนวทางการรักษา, Palliative Care',
      },
      { time: ago(6), actor: 'เจ้าของบัญชี', kind: 'auth', act: 'ยืนยันตัวตน: Face Recognition + Liveness — ผ่าน' },
      { time: ago(20), actor: 'เจ้าของบัญชี', kind: 'contact', act: 'เพิ่มผู้รับรู้ คุณสมใจ ใจดี' },
      { time: ago(30), actor: 'เจ้าของบัญชี', kind: 'auth', act: 'ลงทะเบียนใบหน้า (Face Enrollment) — สำเร็จ' },
    ],
  };
}
