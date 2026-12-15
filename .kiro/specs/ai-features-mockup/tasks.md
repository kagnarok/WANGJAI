# Implementation Plan

## Overview

ลำดับงาน: ตัวจำลอง MCP → ฟีเจอร์ 1 → การเทียบใบหน้าบนเครื่องและ face login → ฟีเจอร์ 2 → ฟีเจอร์ 4 → ฟีเจอร์ 3 หยุดให้ผู้ใช้ตรวจที่ checkpoint ท้ายแต่ละฟีเจอร์ ทุกงานต้องผ่าน `npm run typecheck`

## Tasks

- [ ] 1. ตั้งค่าเครื่องมือทดสอบ
  - [ ]* 1.1 เพิ่ม `vitest` และ `fast-check` เป็น devDependencies, script `"test": "vitest --run"` และ `vitest.config.ts` ที่ map alias `@/` ไป `src/`
    - _Requirements: 1.4_

- [x] 2. ตัวจำลอง MCP
  - [x] 2.1 สร้าง `src/mcp/types.ts`, `src/mcp/schema.ts` (validator แบบย่อ: type, required, enum, items), `src/mcp/registry.ts` และ `invokeTool` / `listTools` ใน `src/mcp/client.ts` ตอบ `-32601` เมื่อไม่พบ tool, `isError` เมื่อ input ผิด และจับ exception ของ handler
    - _Requirements: 1.1, 1.2, 1.5, 1.6_
  - [x] 2.2 เพิ่ม `callTool(name, args, contextId)` ที่หน่วงตาม `delayMs` (1000–3000) เพิ่ม `toolCalls` (สูงสุด 50) และ action `addToolCall` ใน Demo_Store บันทึก Audit_Log kind `ai` ด้วย `summarize` และล้างค่าใน `createSeed`
    - _Requirements: 1.3, 1.7, 1.8, 1.11_
  - [x] 2.3 ย้าย `DemoBadge` ไป `src/components/ui/DemoBadge.tsx` และสร้าง `src/features/shared/ToolCallInspector.tsx` แสดง JSON-RPC request/response ตาม `contextId`, ปุ่มดูรายชื่อ tool และ Demo_Badge พร้อม CSS ใน `src/styles/components.css`
    - _Requirements: 1.9, 1.10_
  - [ ]* 2.4 Property test: tool determinism
    - **Property 1: Tool determinism**
    - **Validates: Requirements 1.4**
  - [ ]* 2.5 Property test: tool error contract
    - **Property 2: Tool error contract**
    - **Validates: Requirements 1.5, 1.6**

- [x] 3. ฟีเจอร์ 1 เรียกผ่านตัวจำลอง MCP
  - [x] 3.1 เพิ่ม tool `document.extract_assets` ใน `src/mcp/tools/document.ts` ที่เรียก `extractFromFile` และตอบ `{ status: 'unreadable' }` เมื่อไม่พบไฟล์
    - _Requirements: 2.1, 2.4_
  - [x] 3.2 เปลี่ยน `AssetScanScreen` ให้ใช้ `await callTool(...)` แทน `setTimeout` เช็ก mount ก่อน setState แสดง `ToolCallInspector` ในขั้น review และ unreadable และจัดการกรณี `isError`
    - _Requirements: 2.1, 2.2, 2.3_
  - [ ]* 3.3 Property test: extraction tool equals the reference extractor
    - **Property 3: Extraction tool equals the reference extractor**
    - **Validates: Requirements 2.2**
  - [ ]* 3.4 Property test: no secrets in extraction output
    - **Property 4: No secrets in extraction output**
    - **Validates: Requirements 2.4**
  - [ ]* 3.5 Property test: portfolio summary invariant
    - **Property 5: Portfolio summary invariant**
    - **Validates: Requirements 2.5**
  - [ ]* 3.6 Example test: ไฟล์ 01–06 ให้ยอดตรงกับ `portfolioSummary` ใน `expected-extraction.json`
    - _Requirements: 2.5_

- [~] 4. Checkpoint: ผู้ใช้ตรวจตัวจำลอง MCP และฟีเจอร์ 1 รัน `npm run typecheck`, `npm run build` และ `npm test` (ถ้าติดตั้งแล้ว)

- [ ] 5. Face_Engine, Face_Template และการเข้าสู่ระบบด้วยใบหน้า
  - [~] 5.1 เพิ่ม dependency `@vladmandic/face-api`, script `scripts/copy-face-models.mjs` ที่คัดลอก model 3 ชุดไป `public/models/face/` ผ่าน `postinstall` และตรวจว่า `npm run build` ไม่ดึงไฟล์จาก CDN
    - _Requirements: 14.1_
  - [~] 5.2 สร้าง `src/lib/face/match.ts` (`euclid`, `meanDescriptor`, `bestDistance`, `distanceToScore`, `FACE_THRESHOLD`, `decideFace`), `liveness.ts` (eye aspect ratio, blink, yaw, turn) และ `src/lib/login-attempts.ts`
    - _Requirements: 14.3, 14.6, 14.7, 16.4_
  - [~] 5.3 สร้าง `src/lib/face/crypto.ts` (AES-GCM encrypt/decrypt descriptor) และ `template-store.ts` (IndexedDB `wangjai-face`, key non-extractable, `hasTemplate`, `saveTemplate`, `loadTemplate`, `deleteTemplate`) ให้ข้อมูลเสียหรือ IndexedDB ใช้ไม่ได้ถือว่าไม่มี Face_Template
    - _Requirements: 15.2, 15.4, 15.6_
  - [~] 5.4 สร้าง `src/lib/face/engine.ts` (`faceSupport`, `loadModels` แบบ dynamic import, `scan` พร้อม challenge สุ่ม ปิดกล้องทุก track เมื่อจบหรือ abort) โดยไม่บันทึกภาพ
    - _Requirements: 14.2, 14.3, 14.4, 14.12_
  - [~] 5.5 เพิ่ม tool `face.verify` ใน `src/mcp/tools/face.ts` (subject owner คิดคะแนนจาก distance, subject contact คืนคะแนนจาก fixture ตาม liveness, รองรับ `override`)
    - _Requirements: 14.5, 14.6_
  - [~] 5.6 สร้าง hook `useFaceCheck` และปรับ `FaceVerification` (owner) กับ `FaceEnrollmentScreen` ให้เปิดกล้องจริง แสดงภาพสดในกรอบ ขอความยินยอมแล้วบันทึก Face_Template ครั้งแรก แสดง Face_Score และ inspector ใช้ Simulated_Face_Mode เมื่อกล้องหรือ model ใช้ไม่ได้ ผู้ใช้ไม่ยินยอม หรือมี override ใน `sim-store` (เพิ่ม `faceLogin`) และคงทางสำรอง OTP / Manual
    - _Requirements: 14.2, 14.8, 14.9, 14.10, 14.11, 15.1, 15.3_
  - [~] 5.7 เพิ่มการ์ด "ใบหน้าที่บันทึกไว้บนเครื่องนี้" ใน `AccessScreen` พร้อมปุ่มลบ ให้ `resetDemo` ลบ Face_Template และเขียน audit การบันทึก/ลบโดยไม่มีค่า descriptor
    - _Requirements: 15.5, 15.6, 15.7_
  - [~] 5.8 ปรับ `LoginScreen` ให้ใช้ใบหน้าเป็นวิธีหลักเมื่อมี Face_Template ปุ่ม "ใช้ PIN แทน" แสดงคะแนนและครั้งที่เหลือ ล็อกหลังไม่ผ่าน 3 ครั้งแล้วให้ใช้ PIN หรือ OTP เสนอให้ลงทะเบียนใบหน้าเมื่อยังไม่มี และเขียน audit วิธีและผล
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6_
  - [~] 5.9 อัปเดต `resources/requirements/ai-features.md` ว่าการเทียบใบหน้าของ Owner ทำจริงบนเครื่อง ไม่มี database และอัปเดต override ใหม่ใน `src/lib/sim-bridge.ts`
    - _Requirements: 14.11, 15.4_
  - [ ]* 5.10 Property test: distance to score mapping
    - **Property 22: Distance to score mapping**
    - **Validates: Requirements 14.6**
  - [ ]* 5.11 Property test: face decision rule
    - **Property 23: Face decision rule**
    - **Validates: Requirements 14.7, 16.2**
  - [ ]* 5.12 Property test: face template encryption round trip
    - **Property 24: Face template encryption round trip**
    - **Validates: Requirements 15.2**
  - [ ]* 5.13 Property test: login attempt lock
    - **Property 25: Login attempt lock**
    - **Validates: Requirements 16.3, 16.4**
  - [ ]* 5.14 Example test: liveness ตรวจ blink และการหันจาก landmark ตัวอย่าง และชุด `tests/mcp/` เดิมยังผ่านด้วย override
    - _Requirements: 14.3, 14.11_

- [~] 6. Checkpoint: ผู้ใช้ตรวจการสแกนใบหน้าจริงบน localhost และมือถือผ่าน https การลบใบหน้า และการเข้าสู่ระบบ รัน `npm run typecheck`, `npm run build` และ `npm test` (ถ้าติดตั้งแล้ว)

- [ ] 7. ฟีเจอร์ 2 AI Fraud & Liveness Check
  - [~] 7.1 สร้างใบมรณบัตรตัวอย่าง `07-death-certificate-valid.svg`, `08-death-certificate-mismatch.svg`, `09-death-certificate-tampered.svg` และ `death-certificates.json` ใน `resources/test-documents/` พร้อมอัปเดต README ด้วย % ที่คาดไว้
    - _Requirements: 13.1, 13.8_
  - [~] 7.2 สร้าง `src/lib/fraud.ts` (`WEIGHTS`, `normName`, `normId`, `matchPercent`, `levelOfPercent`, `overallLevel`, `overallPercent`, `prefilledReason`) และ `src/data/fraud-fixtures.ts` สำหรับ preset และข้อมูลใบมรณบัตร
    - _Requirements: 4.3, 4.9, 13.3, 13.4, 13.5_
  - [~] 7.3 เพิ่ม tool `document.check_tampering` และ `identity.check_consistency` ใน `src/mcp/tools/fraud.ts` แสดงเลขบัตรแบบปิดบางส่วน ตอบ unreadable เมื่อไม่ใช่ไฟล์ตัวอย่าง และรองรับ `override`
    - _Requirements: 4.1, 4.5, 13.2, 13.6, 13.7, 13.8_
  - [~] 7.4 เพิ่ม `fraud` และ `faceScan` ใน `LegacyRequest` และ action `runFraudCheck(requestId, preset)` ที่เรียก 3 tool พร้อมกัน ตั้ง `running` ระหว่างรอ และ audit ระดับ คะแนนรวม และ preset ให้ `submitLegacyRequest` เรียกด้วย preset `document`
    - _Requirements: 3.5, 4.1, 4.5, 4.6, 4.7, 4.11_
  - [~] 7.5 เพิ่มโหมด `contact` ใน `FaceVerification` (กล้องจริง + liveness ไม่บันทึกภาพหรือ descriptor ไม่มี MFA ของ Owner) และให้ `NewRequestForm` สแกนก่อนส่ง ยกเลิกแล้วคงฟอร์มไว้ พร้อมข้อความเรื่องไม่บันทึกใบหน้า
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [~] 7.6 เพิ่มการ์ด "ผลตรวจ AI (จำลอง)" ใน `AdminReviewScreen`: คะแนนรวม % 3 หัวข้อพร้อม % ระดับ เหตุผล ตารางช่องที่ตรง/ไม่ตรง ปุ่มเดโม 4 ค่า ป้ายทับผล สถานะกำลังประมวลผล ข้อความว่า Admin เป็นผู้ตัดสิน กรอกเหตุผลล่วงหน้าเมื่อ fail กล่องยืนยันที่ระบุระดับ และ inspector ตรวจว่า `RequestStatusView` ไม่แสดงผล fraud
    - _Requirements: 4.2, 4.4, 4.5, 4.6, 4.8, 4.9, 4.10, 4.12, 13.6, 13.7_
  - [ ]* 7.7 Property test: overall risk is the maximum, overall percent is the minimum
    - **Property 6: Overall risk is the maximum, overall percent is the minimum**
    - **Validates: Requirements 4.3**
  - [ ]* 7.8 Property test: fraud check never decides the request
    - **Property 7: Fraud check never decides the request**
    - **Validates: Requirements 4.5, 4.7**
  - [ ]* 7.9 Property test: weighted match percent
    - **Property 17: Weighted match percent**
    - **Validates: Requirements 13.3**
  - [ ]* 7.10 Property test: name and ID normalisation
    - **Property 18: Name and ID normalisation**
    - **Validates: Requirements 13.4**
  - [ ]* 7.11 Property test: percent to level thresholds
    - **Property 19: Percent to level thresholds**
    - **Validates: Requirements 13.5, 13.7**
  - [ ]* 7.12 Property test: ID numbers are masked
    - **Property 20: ID numbers are masked**
    - **Validates: Requirements 13.6**
  - [ ]* 7.13 Property test: unknown certificate files are unreadable
    - **Property 21: Unknown certificate files are unreadable**
    - **Validates: Requirements 13.7**

- [~] 8. Checkpoint: ผู้ใช้ตรวจฟีเจอร์ 2 ด้วยไฟล์ 07–09 รัน `npm run typecheck`, `npm run build` และ `npm test` (ถ้าติดตั้งแล้ว)

- [ ] 9. ฟีเจอร์ 4 Dead Man's Switch + Smart Check-in
  - [~] 9.1 สร้าง `src/lib/dead-man-switch.ts`: types, `step`, `waitingRun`, `canApprove`, `daysLeft` และ `MONTH_MS`
    - _Requirements: 6.2, 6.3, 6.4, 6.7, 7.3, 7.5, 7.7, 8.1, 8.4, 8.5_
  - [~] 9.2 เพิ่ม tool `notify.send` ใน `src/mcp/tools/notify.ts` พร้อม template `owner-check-in` และ `contacts-inactive` ที่เป็นข้อความกลาง
    - _Requirements: 6.4, 6.8, 8.2, 8.3_
  - [~] 9.3 เพิ่ม `clockOffsetMs`, `switch` และ action `advanceClock`, `applySwitch`, `saveSwitchSettings` ใน Demo_Store ทำ effect (แจ้ง Owner, แจ้งผู้รับรู้ลง inbox ตามช่องทางยินยอม, ปฏิเสธคำขอด้วยเหตุผล "เจ้าของยืนยันว่ายังมีชีวิต", audit) ให้ action บันทึกข้อมูลของ Owner เรียก `activity` ให้ `submitLegacyRequest` เรียก `death-cert` และให้ `decideRequest` ตรวจ `canApprove`
    - _Requirements: 5.7, 6.2, 6.3, 6.4, 6.9, 6.10, 7.3, 7.5, 7.6, 8.1, 8.2, 8.4, 8.5_
  - [~] 9.4 สร้าง `CheckInScreen` ที่ `/owner/check-in`: ตั้งค่ารอบเวลา ช่วงรอ ช่องทาง (บันทึกผ่าน Face_Verification, ต้องเลือกอย่างน้อย 1 ช่องทาง) สถานะ วันที่เหลือ timeline ปุ่มเดโม 2 ปุ่ม Demo_Badge และ inspector เพิ่มใน `NAV.owner` (`also`) และแถวลิงก์ใน `AccessScreen`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.5, 6.6, 6.7, 6.8_
  - [~] 9.5 เพิ่มแบนเนอร์ "ยืนยันว่าคุณยังใช้งานอยู่" ใน `DashboardScreen` ที่เปิด Face_Verification (Face_Engine) แล้วเรียก `check-in` และคงสถานะเดิมเมื่อไม่ผ่าน
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  - [~] 9.6 ใน `AdminReviewScreen` ปิดปุ่มอนุมัติเมื่อ `!canApprove` แสดงวันที่เหลือและปุ่มเดโม "ข้ามไป 7 วัน" โดยยังขอข้อมูลเพิ่มและปฏิเสธได้
    - _Requirements: 7.7, 7.8, 8.5_
  - [ ]* 9.7 Property test: switch run lifecycle
    - **Property 8: Switch run lifecycle**
    - **Validates: Requirements 6.2, 6.3, 7.3, 7.5, 8.1**
  - [ ]* 9.8 Property test: owner is notified on every configured channel
    - **Property 9: Owner is notified on every configured channel**
    - **Validates: Requirements 6.4**
  - [ ]* 9.9 Property test: switch never unlocks data
    - **Property 10: Switch never unlocks data**
    - **Validates: Requirements 8.4**
  - [ ]* 9.10 Property test: approval gate
    - **Property 11: Approval gate**
    - **Validates: Requirements 7.7, 8.5**
  - [ ]* 9.11 Property test: days left
    - **Property 12: Days left**
    - **Validates: Requirements 6.7**
  - [ ]* 9.12 Integration test (store + fake timers): ไม่เคลื่อนไหว → ข้าม 7 วัน → ผู้รับรู้ได้ข้อความกลางใน inbox และ `legacy` ยังเป็น false ส่วนกรณีใบมรณบัตร + Check_In → คำขอเป็น Rejected
    - _Requirements: 7.5, 7.6, 8.2, 8.3, 8.4_

- [~] 10. Checkpoint: ผู้ใช้ตรวจฟีเจอร์ 4 รัน `npm run typecheck`, `npm run build` และ `npm test` (ถ้าติดตั้งแล้ว)

- [ ] 11. ฟีเจอร์ 3A Action Plan สำหรับผู้รับรู้
  - [~] 11.1 สร้าง `src/lib/action-plan.ts` (`planInputFrom`, `buildActionPlan`) และ template `src/data/action-plan-templates.ts` ที่ทุกขั้นมีเอกสาร สถานที่ ที่มา และป้ายข้อมูลตัวอย่าง
    - _Requirements: 9.3, 9.4, 9.5, 9.6, 9.7, 9.9_
  - [~] 11.2 เพิ่ม tool `legal.build_action_plan` ใน `src/mcp/tools/legal.ts`
    - _Requirements: 9.2_
  - [~] 11.3 สร้าง `ActionPlanScreen` ที่ `/contact/action-plan` แสดงเฉพาะเมื่อปลดล็อกแล้ว มี checklist เก็บใน `planDone`, ข้อความกฎข้อ 10, inspector และ audit การเข้าถึง เพิ่มทางเข้าในหน้าหลักผู้รับรู้และ `RequestStatusView`
    - _Requirements: 9.1, 9.2, 9.7, 9.8, 9.10, 9.11_
  - [ ]* 11.4 Property test: action plan coverage
    - **Property 13: Action plan coverage**
    - **Validates: Requirements 9.3, 9.4, 9.5, 9.6**

- [ ] 12. ฟีเจอร์ 3B ร่างพินัยกรรม
  - [~] 12.1 สร้าง `src/lib/will.ts` (`buildScript`, `validateAllocation`, `willMismatches`)
    - _Requirements: 10.1, 10.2, 10.4, 10.5, 10.6, 12.1, 12.2, 12.3_
  - [~] 12.2 เพิ่ม tool `legal.draft_will` ที่สร้างข้อความพินัยกรรมแบบธรรมดาและหมายเหตุพยาน
    - _Requirements: 10.8, 11.4_
  - [~] 12.3 เพิ่ม `willDraft` และ action `saveWillDraft` ใน Demo_Store ที่ audit แจ้งผู้รับรู้ด้วยข้อความกลาง และเรียก `activity`
    - _Requirements: 10.8, 10.9_
  - [~] 12.4 สร้าง `WillAssistantScreen` ที่ `/owner/will`: แชททีละคำถาม ค่าตั้งต้นชื่อ ผลรวมและข้อผิดพลาดของ Allocation ปุ่มย้อนกลับ คำแนะนำให้ปรึกษาทนาย บันทึกผ่าน Face_Verification และ inspector เพิ่มใน `NAV.owner` (`also`) และแถวลิงก์ใน `MyLifeScreen`
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.10_
  - [~] 12.5 สร้าง `WillPreviewScreen` ที่ `/owner/will/preview` พร้อมลายน้ำ ข้อความเตือน ขั้นตอนหลังได้ร่าง คำเตือนพยาน ปุ่ม `window.print()` และ `@media print` ที่พิมพ์เฉพาะ `.will-doc`
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.7_
  - [~] 12.6 เพิ่มการอัปโหลดรูปพินัยกรรมฉบับลงนามที่บันทึกเป็นเอกสาร `dtype: 'พินัยกรรม'` ในหมวดเอกสารสำคัญผ่าน Face_Verification
    - _Requirements: 11.6_
  - [~] 12.7 แสดงคำเตือนความไม่สอดคล้องใน `WillAssistantScreen` และ `AssetsScreen` พร้อมลิงก์ไปแก้ร่าง
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_
  - [ ]* 12.8 Property test: one allocation question per asset
    - **Property 14: One allocation question per asset**
    - **Validates: Requirements 10.4**
  - [ ]* 12.9 Property test: allocation validation
    - **Property 15: Allocation validation**
    - **Validates: Requirements 10.5, 10.6**
  - [ ]* 12.10 Property test: will mismatch is a set difference
    - **Property 16: Will mismatch is a set difference**
    - **Validates: Requirements 12.1, 12.2, 12.3**

- [~] 13. Checkpoint สุดท้าย: ผู้ใช้ตรวจฟีเจอร์ 3 ตรวจ UI ที่ 360px และ 640px+ ทั้งธีมสว่างและมืด รัน `npm run typecheck`, `npm run build` และ `npm test` (ถ้าติดตั้งแล้ว)

## Notes

- งานที่มี `*` เป็น optional (การติดตั้งเครื่องมือทดสอบและ test ทั้งหมด)
- ฟีเจอร์ 1 ทำเสร็จแล้ว งานข้อ 3 เป็นการปรับให้เรียกผ่านตัวจำลอง MCP เท่านั้น
- ไม่มีงานใดเรียกระบบภายนอกจริง การเทียบใบหน้าทำบนเครื่อง ไม่มี database
- งานข้อ 5 ไม่แก้ทับ `sim-store.ts`, `sim-bridge.ts` และ `tests/mcp/` ที่ยังไม่ commit นอกจากเพิ่ม override `faceLogin`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1"] },
    { "id": 1, "tasks": ["2.2", "2.4", "2.5"] },
    { "id": 2, "tasks": ["2.3", "3.1"] },
    { "id": 3, "tasks": ["3.2", "3.3", "3.4", "3.5", "3.6"] },
    { "id": 4, "tasks": ["4"] },
    { "id": 5, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 6, "tasks": ["5.4", "5.5", "5.10", "5.11", "5.12", "5.13"] },
    { "id": 7, "tasks": ["5.6"] },
    { "id": 8, "tasks": ["5.7", "5.8", "5.9"] },
    { "id": 9, "tasks": ["5.14"] },
    { "id": 10, "tasks": ["6"] },
    { "id": 11, "tasks": ["7.1", "7.2"] },
    { "id": 12, "tasks": ["7.3", "7.9", "7.10", "7.11", "7.7"] },
    { "id": 13, "tasks": ["7.4", "7.5", "7.12", "7.13"] },
    { "id": 14, "tasks": ["7.6", "7.8"] },
    { "id": 15, "tasks": ["8"] },
    { "id": 16, "tasks": ["9.1", "9.2"] },
    { "id": 17, "tasks": ["9.3", "9.7", "9.8", "9.9", "9.10", "9.11"] },
    { "id": 18, "tasks": ["9.4", "9.5", "9.6", "9.12"] },
    { "id": 19, "tasks": ["10"] },
    { "id": 20, "tasks": ["11.1", "12.1"] },
    { "id": 21, "tasks": ["11.2", "11.4", "12.2", "12.8", "12.9", "12.10"] },
    { "id": 22, "tasks": ["11.3", "12.3"] },
    { "id": 23, "tasks": ["12.4"] },
    { "id": 24, "tasks": ["12.5", "12.6", "12.7"] },
    { "id": 25, "tasks": ["13"] }
  ]
}
```
