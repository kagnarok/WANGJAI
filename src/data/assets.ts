import type { AssetDef, AssetKey } from '@/types/schema';
import { BANKS } from './options';

export const ASSET_TYPES: Record<AssetKey, AssetDef> = {
  bank: {
    n: 'บัญชีธนาคาร',
    ic: 'bank',
    title: (i) => `${i.bank || ''} · ${i.atype || ''}`,
    fields: [
      { k: 'bank', l: 'ธนาคาร', t: 'select', opts: BANKS, req: true },
      { k: 'atype', l: 'ประเภทบัญชี', t: 'select', opts: ['ออมทรัพย์', 'ฝากประจำ', 'กระแสรายวัน'], req: true },
      { k: 'accno', l: 'เลขบัญชี', t: 'text', req: true, acc: true },
      { k: 'owner', l: 'ชื่อเจ้าของบัญชี', t: 'text' },
      { k: 'branch', l: 'สาขา / ช่องทางติดต่อ', t: 'text', full: true },
    ],
  },
  insurance: {
    n: 'ประกันชีวิต / สุขภาพ',
    ic: 'umbrella',
    title: (i) => `${i.company || ''} · ${i.ptype || ''}`,
    fields: [
      { k: 'company', l: 'บริษัท', t: 'text', req: true },
      { k: 'ptype', l: 'ประเภทกรมธรรม์', t: 'text', req: true },
      { k: 'no', l: 'เลขกรมธรรม์', t: 'text' },
      { k: 'benef', l: 'ผู้รับผลประโยชน์', t: 'text' },
      { k: 'contact', l: 'ช่องทางติดต่อ', t: 'text', full: true },
    ],
  },
  realestate: {
    n: 'บ้าน / ที่ดิน',
    ic: 'home',
    title: (i) => `${i.ptype || ''} · ${i.location || ''}`,
    fields: [
      { k: 'ptype', l: 'ประเภท', t: 'select', opts: ['บ้าน', 'คอนโด', 'ที่ดิน', 'อาคารพาณิชย์', 'อื่น ๆ'], req: true },
      { k: 'location', l: 'ที่ตั้ง', t: 'text', req: true },
      { k: 'deed', l: 'เลขโฉนด / เอกสารสิทธิ์', t: 'text' },
      { k: 'holder', l: 'ผู้ถือกรรมสิทธิ์', t: 'text' },
      { k: 'file', l: 'ไฟล์แนบ', t: 'file', full: true },
    ],
  },
  vehicle: {
    n: 'รถยนต์ / ยานพาหนะ',
    ic: 'car',
    title: (i) => `${i.model || ''} · ${i.plate || ''}`,
    fields: [
      { k: 'model', l: 'ยี่ห้อ / รุ่น', t: 'text', req: true },
      { k: 'plate', l: 'เลขทะเบียน', t: 'text', req: true },
      { k: 'vin', l: 'เลขตัวถัง', t: 'text' },
      { k: 'loan', l: 'สถานะผ่อน', t: 'radio', opts: ['ผ่อนหมดแล้ว', 'อยู่ระหว่างผ่อน'] },
    ],
  },
  invest: {
    n: 'หุ้น / กองทุน / การลงทุน',
    ic: 'chart',
    title: (i) => `${i.provider || ''} · ${i.itype || ''}`,
    fields: [
      { k: 'provider', l: 'ผู้ให้บริการ', t: 'text', req: true },
      {
        k: 'itype',
        l: 'ประเภทการลงทุน',
        t: 'select',
        opts: ['หุ้น', 'กองทุนรวม', 'ตราสารหนี้', 'สินทรัพย์ดิจิทัล', 'อื่น ๆ'],
        req: true,
      },
      { k: 'accno', l: 'เลขบัญชีลงทุน', t: 'text', acc: true },
      { k: 'contact', l: 'ช่องทางติดต่อ', t: 'text' },
    ],
  },
  debt: {
    n: 'หนี้สิน / ภาระผูกพัน',
    ic: 'debt',
    title: (i) => `${i.creditor || ''} · ${i.dtype || ''}`,
    fields: [
      { k: 'creditor', l: 'เจ้าหนี้', t: 'text', req: true },
      { k: 'dtype', l: 'ประเภทหนี้', t: 'text', req: true },
      { k: 'balance', l: 'ยอดคงเหลือโดยประมาณ (บาท)', t: 'number' },
      { k: 'due', l: 'วันครบกำหนด', t: 'date' },
      { k: 'detail', l: 'รายละเอียด', t: 'textarea', full: true },
    ],
  },
  other: {
    n: 'ทรัพย์สินอื่น ๆ',
    ic: 'box',
    title: (i) => i.name,
    fields: [
      { k: 'name', l: 'ชื่อทรัพย์สิน', t: 'text', req: true },
      { k: 'value', l: 'มูลค่าโดยประมาณ (ถ้าต้องการ)', t: 'number' },
      { k: 'detail', l: 'รายละเอียด', t: 'textarea', full: true },
      { k: 'file', l: 'เอกสารแนบ', t: 'file', full: true },
    ],
  },
};
