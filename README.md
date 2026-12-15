# WANGJAI (วางใจ) — Kiro Starter Kit

ชุดไฟล์สำหรับเริ่มพัฒนา WANGJAI ด้วย [Kiro](https://kiro.dev) แบบ spec-driven

## วิธีใช้

1. แตก zip ไว้ที่ root ของ repo (จะได้โฟลเดอร์ `.kiro/` และ `resources/`)
2. เปิดโฟลเดอร์ใน Kiro — steering ทั้งหมดในหัวข้อ `.kiro/steering/` จะถูกโหลดเข้าทุก session อัตโนมัติ
3. เปิดแผง Specs จะเห็น 4 spec เรียงตามลำดับพัฒนา เปิด `tasks.md` แล้วกด **Start task** ทีละข้อ
4. ก่อนเริ่ม task ที่ต้องเลือก framework / DB / cloud — **ตอบ Open Decision เรื่อง stack ใน `tech.md` ก่อน** (Kiro ถูกสั่งให้ถาม ไม่เลือกเอง)
5. รัน `npm run dev` แล้วเปิด http://localhost:3000 เพื่อดูพฤติกรรมจริงของทุกหน้าจอ (สลับ เจ้าของบัญชี / ผู้รับรู้ / เจ้าหน้าที่ และ เว็บ / มือถือ ได้จากแถบบน)

## สิ่งที่อยู่ในชุดนี้

| Path | เนื้อหา |
|---|---|
| `.kiro/steering/product.md` | ภาพรวม roles, business rules ฉบับปรับปรุง, สถานะ, Open Decisions |
| `.kiro/steering/tech.md` | integration boundary + simulator, security/PDPA, conventions |
| `.kiro/steering/structure.md` | โครงโฟลเดอร์และลำดับการพัฒนา |
| `.kiro/steering/ui-guidelines.md` | สี ฟอนต์ patterns (โหลดเมื่อแก้ไฟล์ UI) |
| `.kiro/specs/01-owner-onboarding/` | สมัคร, บัตร/DOPA, OTP, PIN, Face Enrollment |
| `.kiro/specs/02-owner-life-data/` | 8 หมวดข้อมูล, บันทึกผ่าน Face + สำรอง, แจ้งเตือน Push+SMS, Audit |
| `.kiro/specs/03-trusted-contacts-access/` | ผู้รับรู้ด้วยบัตรประชาชน/Passport, จับคู่ ID Mapping, ตารางสิทธิ์ |
| `.kiro/specs/04-legacy-asset-unlock/` | ใบมรณะบัตร → Admin ตรวจ → ปลดล็อกสินทรัพย์/การเงิน |
| `resources/requirements/` | requirement เดิม (.docx + .md) และ **CHANGES.md** (มีผลเหนือฉบับเดิม) |
| `resources/data/` | `field-schema.json` (ทุกฟิลด์ ทุกหมวด), `data-dictionary.md`, `sample-data.json` (ข้อมูลสมมติ) |
| `resources/design/` | key visual, system workflow, mobile UI screens, ตารางสิทธิ์ ID Mapping |

## การเปลี่ยนแปลงสำคัญจาก requirement v1.0

- ตัด FR-CONTACT-03 (SMS เชิญ), FR-CONTACT-04 (สถานะ Invited/Verified), FR-CONTACT-06
- ผู้รับรู้ระบุตัวตนด้วย **บัตรประชาชนหรือ Passport** และจับคู่บัญชีด้วย ID Mapping + OTP
- หลังจับคู่: เห็นข้อมูลส่วนตัว / สุขภาพ / ความประสงค์ / เอกสารที่อนุญาต ทันที — **สินทรัพย์และข้อมูลทางการเงินล็อก** จนกว่าใบมรณะบัตรผ่านการอนุมัติของ Admin
- แจ้งเตือนหลังบันทึก: Push + SMS (ข้อความกลาง)

รายละเอียด: `resources/requirements/CHANGES.md`

> ข้อมูลทั้งหมดใน sample-data และแอปเดโมเป็นข้อมูลสมมติ · DOPA, Face/Liveness, OTP, SMS/Push, การตรวจใบมรณะบัตร เป็นการจำลอง

## รันโปรเจกต์ (Next.js)
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build + typecheck
npm run build:static   # static export ใน out/ สำหรับ Firebase Hosting (ดู DEPLOY.md)
```
โครงสร้างใน `src/`: `app/` (routes), `features/` (หน้าจอแยกตามบทบาท), `components/` (ui, forms, layout, overlays), `data/` (schema, seed), `store/` (zustand), `config/`, `lib/`, `types/`, `styles/`

## ควบคุม simulator สำหรับทดสอบ (`window.__wangjai`)
ตอน `npm run dev` แอปเปิด `window.__wangjai` ให้เครื่องมือทดสอบ (เช่น Playwright MCP `browser_evaluate`) อ่านผลการจำลองและบังคับผลได้ เรียก `__wangjai.help()` เพื่อดูคำสั่งทั้งหมด เช่น
```js
__wangjai.setFace('fail');            // Face Recognition ก่อนบันทึกจะไม่ผ่าน
__wangjai.failNextSms(true);          // SMS ฉบับแรกของการแจ้งเตือนครั้งถัดไปล้มเหลว
__wangjai.outbox();                   // ดูสถานะ Push/SMS
__wangjai.decideRequest(id, 'Approved');
```
- ข้อมูลเดโมอยู่ในหน่วยความจำ การโหลดหน้าใหม่จะล้างข้อมูล ให้ใช้ `__wangjai.go('/path')` เปลี่ยนหน้าแทน
- production build (`npm run build`, `npm run build:static`) เปิด hook นี้ด้วย เพราะ `.env.production` ตั้ง `NEXT_PUBLIC_WANGJAI_SIM=1` ไว้ให้เดโมที่ deploy ทดสอบได้ ถ้าจะปิด ให้ตั้งเป็น `0`
- โค้ดอยู่ที่ `src/lib/sim-bridge.ts` และ `src/store/sim-store.ts`
- test case ตาม requirement ที่รันผ่าน Playwright MCP อยู่ใน `tests/mcp/` รันด้วย `npm run test:mcp` (ดู `tests/mcp/README.md`)
