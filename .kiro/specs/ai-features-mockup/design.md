# Design Document

## Overview

งานนี้เพิ่มฟีเจอร์ AI แบบ Mock-up ใน Next.js app (`src/`) ตาม `resources/requirements/ai-features.md` โดยทุกฟีเจอร์เรียก "AI" ผ่านตัวจำลอง MCP (MCP_Simulator) ที่ทำงานในเบราว์เซอร์ ไม่มี network request ออกนอกแอพ และไม่ต้องใช้ API key ข้อยกเว้นเดียวคือการเทียบใบหน้าของ Owner ซึ่งทำจริงบนเครื่องด้วยกล้องและ model ของ `@vladmandic/face-api` ที่เก็บไว้ใน `public/` แนวทางเดียวกับ `resources/prototype/index.html` (commit `6bac7ec`) แต่ไม่โหลดจาก CDN ไม่มี backend และไม่มี database

ลำดับงานตามที่ตกลง: ตัวจำลอง MCP → ปรับฟีเจอร์ 1 → ฟีเจอร์ 2 → ฟีเจอร์ 4 → ฟีเจอร์ 3 ผู้ใช้ตรวจทุกครั้งที่จบหนึ่งฟีเจอร์

### Key decisions

| เรื่อง | ทางเลือกที่เลือก | เหตุผล |
|---|---|---|
| รูปแบบ AI | MCP_Simulator ในแอพ ใช้รูปแบบ `tools/list` และ `tools/call` ของ MCP พร้อม JSON-RPC 2.0 envelope | อธิบายสถาปัตยกรรมระบบจริงได้ ส่วนหน้าจอไม่ต้องรู้ว่า tool ตอบจาก fixture |
| ตรรกะหลัก | แยกเป็นฟังก์ชัน pure ใน `src/lib/` (fraud, switch, action plan, will) แล้วให้ tool handler และ store เรียก | ทดสอบได้โดยไม่ต้องเรนเดอร์ UI และใช้ property-based test ได้ |
| เวลา | Demo_Clock เก็บเป็น `clockOffsetMs` ใน Demo_Store เวลาจำลอง = เวลาจริง + offset | ปุ่ม "จำลองไม่เคลื่อนไหว" และ "ข้ามไป 7 วัน" เลื่อนเวลาได้โดยไม่แก้ timestamp เดิม |
| ผล Fraud | ไม่บล็อกคำขอ Admin ตัดสินเสมอ | ตามที่ผู้ใช้ยืนยัน (Q7) และกฎธุรกิจข้อ 7, 8 |
| ไม่ตอบภายในช่วงรอ (ไม่เคลื่อนไหว) | แจ้งเตือนผู้รับรู้อย่างเดียว ข้อมูลยังล็อก | ตามที่ผู้ใช้ยืนยัน (Q9 ก) |
| Action Plan | tool รับเฉพาะหมวด จำนวนรายการ และสถานะผ่อน ไม่รับชื่อหรือเลขบัญชี | ส่งข้อมูลเท่าที่จำเป็น ระบบจริงจะไม่ส่งข้อมูลส่วนบุคคลให้โมเดล |
| PDF พินัยกรรม | หน้า HTML + `window.print()` และ `@media print` | ไม่เพิ่ม dependency ฟอนต์ไทยแสดงถูกต้อง |
| ใบมรณบัตร | ไฟล์ SVG สมมติ 3 ไฟล์ + fixture ข้อมูลที่ "อ่านได้" จับคู่ตามชื่อไฟล์ คิด Match_Percent จริงจากข้อมูลในแอพ | ไม่มี OCR จริง แต่ % เปลี่ยนตามข้อมูล Owner และวันที่ที่ผู้ยื่นกรอก |
| ความหมายของคะแนน | ทุกหัวข้อของ Fraud_Check ใช้ "คะแนนผ่าน %" (ยิ่งสูงยิ่งดี) ระดับ: ≥90 ปกติ, 60–89 น่าสงสัย, <60 ไม่ผ่าน | ผู้ใช้ถาม "ผ่านกี่ %" และให้ Admin อ่านเกณฑ์เดียวกันทุกหัวข้อ |
| เทียบใบหน้า | ทำจริงบนเครื่อง: face-api (TinyFaceDetector + FaceLandmark68Tiny + FaceRecognitionNet) liveness จาก landmark (กะพริบตาด้วย eye aspect ratio, หันศีรษะด้วยตำแหน่งจมูกเทียบตา) | ผู้ใช้เลือก (ก) ไม่ต้องเพิ่ม MediaPipe เป็น dependency ที่สอง |
| ผู้ตัดสินการยืนยันตัวตน | `face.verify` คืน Face_Score เท่านั้น โค้ดแอพ (`decideFace`) ตัดสินด้วยเกณฑ์ 85 | AI/MCP ไม่ควรเป็นผู้ตัดสินการ login ในระบบจริง |
| เก็บใบหน้า | เก็บ Face_Template (descriptor 128 ค่า) ใน IndexedDB เข้ารหัส AES-GCM ด้วย `CryptoKey` แบบ non-extractable ไม่เก็บรูป ไม่มี database | แอพไม่มี backend Face_Template เป็นข้อมูลชีวมิติจึงเก็บเท่าที่จำเป็นและเข้ารหัส |
| ใบหน้าผู้รับรู้ | กล้องจริง + liveness จริง ไม่มี Face_Template ให้เทียบ คะแนนเทียบใบหน้าของผู้รับรู้มาจาก fixture ที่ผูกกับผล liveness และปุ่มทับผลของ Admin | ไม่มีรูปบัตรประชาชนของผู้รับรู้ในระบบให้เทียบ |
| การทดสอบ | เพิ่ม `vitest` และ `fast-check` เป็น devDependencies (task แบบ optional) | โปรเจกต์ยังไม่มี test runner |

## Architecture

```mermaid
flowchart LR
  subgraph UI[Screens]
    Scan[AssetScanScreen]
    Req[NewRequestForm]
    Rev[AdminReviewScreen]
    Sw[CheckInScreen]
    Plan[ActionPlanScreen]
    Will[WillAssistantScreen]
    Insp[ToolCallInspector]
  end
  subgraph MCP[MCP_Simulator src/mcp]
    Client[callTool / listTools]
    Reg[Tool registry + schema validation]
    T1[document.extract_assets]
    T2[document.check_tampering]
    T3[identity.check_consistency]
    T4[face.verify]
    T5[notify.send]
    T6[legal.build_action_plan]
    T7[legal.draft_will]
  end
  subgraph Core[Pure logic src/lib]
    Ext[ai-extraction]
    Fr[fraud]
    DMS[dead-man-switch]
    AP[action-plan]
    WL[will]
    PF[portfolio]
  end
  FE[Face_Engine src/lib/face]
  FS[(IndexedDB Face_Template)]
  Store[(Demo_Store)]
  UI --> Client --> Reg --> T1 & T2 & T3 & T4 & T5 & T6 & T7
  T1 --> Ext
  T2 & T3 & T4 --> Fr
  T6 --> AP
  T7 --> WL
  Client -->|Tool_Call + Audit| Store
  UI --> Store
  Store --> DMS
  Insp --> Store
  UI --> FE
  FE --> FS
  FE -->|distance| T4
```

การยืนยันใบหน้าของ Owner:

```mermaid
sequenceDiagram
  participant V as FaceVerification
  participant E as Face_Engine
  participant K as Face_Template store
  participant M as face.verify
  V->>E: start(camera, challenge)
  E-->>V: liveness ok + descriptors[]
  V->>K: load()
  alt ไม่มี Face_Template
    V->>V: ขอความยินยอม
    V->>K: save(encrypt(mean descriptor))
    V-->>V: ผ่าน (ลงทะเบียนครั้งแรก)
  else มี Face_Template
    V->>M: callTool({ distance, liveness })
    M-->>V: { score }
    V->>V: decideFace(score, liveness) ≥ 85
  end
  E->>E: stop all tracks
```

ลำดับการเรียก tool:

```mermaid
sequenceDiagram
  participant S as Screen
  participant C as callTool
  participant R as Registry
  participant H as Handler
  participant D as Demo_Store
  S->>C: callTool(name, args, contextId)
  C->>R: lookup + validate(args)
  alt ไม่พบ tool
    R-->>C: JSON-RPC error -32602 / -32601
  else input ผิด schema
    R-->>C: result.isError = true
  else
    R->>H: handler(args)
    H-->>C: structuredContent
  end
  C->>C: wait tool.delayMs (1000–3000)
  C->>D: addToolCall + audit kind "ai"
  C-->>S: result
```

## Components and Interfaces

### MCP_Simulator (`src/mcp/`)

```ts
// src/mcp/types.ts
export interface ToolDef<I = unknown, O = unknown> {
  name: string;               // e.g. 'document.extract_assets'
  title: string;              // Thai label for the inspector
  description: string;
  inputSchema: JsonSchema;    // subset: type, properties, required, enum, items
  delayMs: number;            // 1000–3000
  handler: (input: I) => O;   // pure, uses local fixtures only
  summarize: (input: I, output: O) => string; // one line for Audit_Log
}
export interface CallToolResult<O = unknown> {
  content: { type: 'text'; text: string }[];
  structuredContent?: O;
  isError: boolean;
}
export interface JsonRpcError { code: number; message: string }

// src/mcp/client.ts
export function listTools(): { tools: Pick<ToolDef, 'name' | 'description' | 'inputSchema'>[] };
export function invokeTool(name: string, args: unknown): { result?: CallToolResult; error?: JsonRpcError }; // sync, no delay, for tests
export function callTool<O>(name: string, args: unknown, contextId: string): Promise<CallToolResult<O>>; // delay + record
```

- `validate(schema, value)` ใน `src/mcp/schema.ts` ตรวจ type, required และ enum แบบย่อ ไม่เพิ่ม library
- ชื่อ tool ที่ไม่พบตอบ JSON-RPC error code `-32601` (method not found ตามที่ inspector แสดงใน envelope) input ผิดตอบ `isError: true`
- `callTool` ใช้ `useDemoStore.getState().addToolCall(...)` หลังได้ผล ทุก call มี `contextId` เช่น `scan:<file>`, `request:<id>`, `switch:<runId>`, `plan:<contactId>`, `will` เพื่อให้ inspector กรองได้

### ToolCallInspector (`src/features/shared/ToolCallInspector.tsx`)

- Props: `contextId: string`, `title?: string`
- แสดงเป็น `<details>` ปิดไว้ตั้งต้น หัวข้อ "AI เรียก tool อะไร (MCP จำลอง)" พร้อม Demo_Badge
- แต่ละ Tool_Call แสดงชื่อ tool, เวลา, ระยะเวลา, สถานะ และ `<pre>` 2 กล่อง: request `{"jsonrpc":"2.0","id":n,"method":"tools/call","params":{"name","arguments"}}` และ response
- ปุ่มย่อ "ดูรายชื่อ tool ทั้งหมด" แสดงผล `listTools()`

### ฟีเจอร์ 1 (ปรับ)

- เพิ่ม tool `document.extract_assets` input `{ fileName: string }` output `{ status: 'ok', result: ExtractionResult } | { status: 'unreadable' }` โดย handler เรียก `extractFromFile` เดิม
- `AssetScanScreen` เปลี่ยนจาก `setTimeout` + `extractFromFile` เป็น `await callTool(...)` และแสดง `ToolCallInspector contextId={'scan:' + file}` ในขั้น review และ unreadable
- ย้าย `DemoBadge` ไป `src/components/ui/DemoBadge.tsx` ให้ทุกฟีเจอร์ใช้

### ฟีเจอร์ 2: Fraud & Liveness

- `NewRequestForm.submit` เปิด `FaceVerification` โหมด `contact`: ใช้ Face_Engine เปิดกล้องและตรวจ liveness จริง ไม่บันทึกภาพหรือ descriptor ไม่มี MFA ของ Owner ผลที่ส่งต่อคือ `{ liveness: boolean; at: string }` เก็บใน `LegacyRequest.faceScan` ถ้ายกเลิกคงฟอร์มไว้
- tool 3 ตัว ใน `src/mcp/tools/fraud.ts`:
  - `document.check_tampering` input `{ fileName, override? }` → `CheckResult`
  - `identity.check_consistency` input `{ fileName, ownerName, ownerIdNo, reportedDeath, override? }` → `CheckResult` พร้อม `fields`
  - `face.verify` input `{ subject: 'owner' | 'contact', distance?: number, liveness: boolean, override? }` → `{ score: number | null; level; reasons }` สำหรับ subject contact คืนคะแนนจาก fixture (liveness ผ่าน 93, ไม่ผ่าน 35) ใช้ร่วมกับ Requirement 14
  - `override` คือ Fraud_Preset ที่ไม่ใช่ `document` ทำให้ handler ตอบ fixture ของ preset แทน
- `src/lib/fraud.ts`
  ```ts
  export type RiskLevel = 'normal' | 'suspicious' | 'fail';
  export type FraudPreset = 'document' | RiskLevel;
  export interface FieldMatch { field: 'idNo' | 'name' | 'death' | 'registrar'; label: string; weight: number; expected: string; found: string; match: boolean } // idNo values masked
  export interface CheckResult { kind: 'tampering' | 'consistency' | 'face'; percent: number | null; level: RiskLevel; reasons: string[]; fields?: FieldMatch[]; overridden?: boolean; unreadable?: boolean }
  export const WEIGHTS = { idNo: 40, name: 30, death: 20, registrar: 10 } as const;
  export const normName = (s: string): string;   // strip นาย/นาง/นางสาว/คุณ/ด.ช./ด.ญ. and whitespace
  export const normId = (s: string): string;     // digits only
  export const matchPercent = (fields: FieldMatch[]): number; // sum of weights where match
  export const levelOfPercent = (p: number | null): RiskLevel; // null → suspicious, ≥90 normal, ≥60 suspicious, else fail
  export const overallLevel = (checks: CheckResult[]): RiskLevel; // max by RISK_ORDER
  export const overallPercent = (checks: CheckResult[]): number | null; // min of non-null
  export const prefilledReason = (checks: CheckResult[]): string;
  ```
- fixture `src/data/fraud-fixtures.ts`: ข้อมูล "อ่านได้" ของใบมรณบัตรตัวอย่าง 3 ไฟล์ (โหลดจาก `resources/test-documents/death-certificates.json`) และผลของ preset normal / suspicious / fail ทั้ง 3 หัวข้อ
- store action `runFraudCheck(requestId, preset)` เรียก 3 tool พร้อมกัน เก็บผลใน `LegacyRequest.fraud` และ audit ระดับรวม คะแนนรวม และ preset `submitLegacyRequest` เรียกด้วย preset `document`
- `AdminReviewScreen` เพิ่มการ์ด "ผลตรวจ AI (จำลอง)": คะแนนรวม % และระดับ, 3 หัวข้อพร้อม % ระดับ เหตุผล ตารางช่องที่ตรง/ไม่ตรงของหัวข้อความสอดคล้อง, ปุ่มเดโม `.filt` 4 ค่า (ตามเอกสาร ค่าตั้งต้น), ป้าย "ทับผลด้วยปุ่มเดโม" เมื่อ override, `ToolCallInspector contextId={'request:' + id}` เมื่อระดับรวมเป็น fail ตั้งค่า `reason` เริ่มต้นจาก `prefilledReason` เมื่อกดอนุมัติที่ระดับไม่ใช่ normal ข้อความใน `confirm` ระบุระดับและคะแนน
- หน้าผู้รับรู้ (`RequestStatusView`) ไม่แสดง `fraud`

### ใบมรณบัตรตัวอย่าง

- ไฟล์ใน `resources/test-documents/`: `07-death-certificate-valid.svg`, `08-death-certificate-mismatch.svg`, `09-death-certificate-tampered.svg` ใช้ชื่อเจ้าของ "นายวางใจ ใจดี" และเลขบัตรตาม seed (`1-2345-67890-12-3`) ยกเว้นไฟล์ 08 ที่ชื่อและเลขบัตรไม่ตรง ไฟล์ 09 ข้อมูลตรงแต่ fixture ระบุร่องรอยการตัดต่อ (ฟอนต์ช่องวันที่ไม่ตรงแบบ ขอบตัวอักษรไม่ต่อเนื่อง) ทุกไฟล์มีข้อความ "เอกสารสมมติ ไม่มีผลทางกฎหมาย" สร้างเป็น SVG ด้วยมือเพราะเครื่องไม่มี Python PIL
- fixture `death-certificates.json`: `{ files: { [name]: { name, idNo, deathDate, issueDate, registrar, registrarOffice, tampering: { percent, reasons[] } } } }` วันที่เสียชีวิตตัวอย่างระบุไว้ใน README เพื่อให้ผู้ทดสอบกรอกตรงหรือไม่ตรงได้
- อัปเดต `resources/test-documents/README.md` ด้วยตารางไฟล์ใหม่และ % ที่คาดไว้ (ไฟล์ 07 กรอกวันตรง = 100%, ไฟล์ 08 = 30%, ไฟล์ 09 ความสอดคล้อง 100% แต่การตัดต่อ < 60%)

### Face_Engine และ Face_Template (`src/lib/face/`)

- dependency ใหม่ `@vladmandic/face-api` (MIT) และคัดลอก model `tiny_face_detector`, `face_landmark_68_tiny`, `face_recognition` ไปไว้ที่ `public/models/face/` ด้วย script `scripts/copy-face-models.mjs` ที่รันใน `postinstall` โหลดแบบ dynamic import ตอนเปิดการสแกนครั้งแรกเท่านั้น เพื่อไม่ให้หน้าอื่นช้า
- `engine.ts`
  ```ts
  export type Challenge = 'blink' | 'left' | 'right';
  export interface ScanResult { liveness: boolean; descriptors: Float32Array[]; reason?: string }
  export function faceSupport(): { ok: true } | { ok: false; reason: string }; // mediaDevices, secure context
  export async function loadModels(): Promise<void>;      // from /models/face
  export async function scan(video: HTMLVideoElement, challenges: Challenge[], onStep: (c: Challenge | 'frontal') => void, signal: AbortSignal): Promise<ScanResult>;
  export const randomChallenges = (rand: () => number): Challenge[]; // blink + one turn, random order
  ```
- `liveness.ts` (pure): `eyeAspectRatio(points)`, `isBlink(series)`, `yawOf(landmarks)`, `isTurn(series, side)` ใช้กับ landmark 68 จุด
- `match.ts` (pure):
  ```ts
  export const euclid = (a: ArrayLike<number>, b: ArrayLike<number>): number;
  export const meanDescriptor = (ds: ArrayLike<number>[]): number[];
  export const bestDistance = (template: ArrayLike<number>, probes: ArrayLike<number>[]): { best: number; worst: number };
  export const distanceToScore = (d: number): number; // d ≤ 0.5: 100 − 30d; d > 0.5: max(0, 85 − 170(d − 0.5)); round 1 decimal
  export const FACE_THRESHOLD = 85;
  export const decideFace = (score: number | null, liveness: boolean, worst?: number): boolean; // liveness && score ≥ 85 && (worst ?? 0) < 0.6
  ```
- `template-store.ts`: IndexedDB database `wangjai-face` store `keys` (CryptoKey AES-GCM 256, `extractable: false`) และ `templates` (`{ id: 'owner', iv, ciphertext, created, samples }`) ฟังก์ชัน `hasTemplate()`, `saveTemplate(desc)`, `loadTemplate()`, `deleteTemplate()` ส่วนเข้ารหัสแยกเป็น `crypto.ts` (`encryptDescriptor(key, desc)`, `decryptDescriptor(key, blob)`) เพื่อทดสอบด้วย WebCrypto ของ Node
- `useFaceCheck()` hook รวมขั้นตอน: ตรวจ support → โหลด model → `scan` → ถ้าไม่มี Face_Template ขอความยินยอมแล้ว `saveTemplate(meanDescriptor)` → ถ้ามี เรียก `callTool('face.verify', { subject: 'owner', distance: best, liveness })` → `decideFace` คืน `{ passed, score, mode: 'real' | 'simulated', enrolled }`
- Simulated_Face_Mode: ใช้เมื่อ `faceSupport` ไม่ผ่าน โหลด model ไม่ได้ ผู้ใช้ไม่ยินยอม หรือ `useSimStore` มี override (`face`, `faceEnroll`, และเพิ่ม `faceLogin`) แสดงภาพจำลองและปุ่มผ่าน/ไม่ผ่านแบบเดิม และส่ง `override` ให้ `face.verify` เพื่อให้ inspector ยังมีข้อมูล
- `FaceVerification` (owner), `FaceEnrollmentScreen` และ Check_In ใช้ `useFaceCheck` แทนการจำลองเดิม คงทางสำรอง OTP / Manual เดิมเมื่อไม่ผ่าน
- `resetDemo` เรียก `deleteTemplate()` การบันทึกและลบ Face_Template เขียน audit kind `auth` โดยไม่มีค่า descriptor
- หน้าตั้งค่าใน `AccessScreen` เพิ่มการ์ด "ใบหน้าที่บันทึกไว้บนเครื่องนี้" แสดงวันที่บันทึก และปุ่มลบ (ยืนยันก่อนลบ)

### เข้าสู่ระบบด้วยใบหน้า

- `LoginScreen` ตรวจ `hasTemplate()` ตอน mount ถ้ามีแสดงกรอบสแกนเป็นวิธีหลัก และปุ่ม "ใช้ PIN แทน" ถ้าไม่มีแสดง PIN แบบเดิม และหลังเข้าสู่ระบบแสดง Callout เสนอให้ลงทะเบียนใบหน้า
- `src/lib/login-attempts.ts` (pure): `nextAttempt(state, passed)` → `{ fails, locked }` ล็อกเมื่อไม่ผ่านครบ 3 ครั้ง ผ่านเมื่อใดล้างตัวนับ
- ไม่ผ่านแสดง Face_Score และครั้งที่เหลือ ล็อกแล้วแสดง PIN และลิงก์ OTP (`DEMO_OTP`)
- audit: `เข้าสู่ระบบด้วยใบหน้า — สำเร็จ (คะแนน 93.2%)`, `— ไม่ผ่าน`, `เข้าสู่ระบบด้วย PIN — สำเร็จ`

### ฟีเจอร์ 4: Dead Man's Switch

- `src/lib/dead-man-switch.ts` เป็น state machine แบบ pure:
  ```ts
  export interface SwitchSettings { inactivityMonths: 3 | 6 | 12; graceDays: 7 | 14; channels: OwnerChannel[] }
  export type OwnerChannel = 'SMS' | 'อีเมล' | 'โทรอัตโนมัติ';
  export interface SwitchRun { id: string; trigger: 'inactivity' | 'death-cert'; requestId?: string; started: number; deadline: number; status: 'waiting' | 'cancelled' | 'expired'; events: SwitchEvent[] }
  export interface SwitchEvent { at: number; kind: 'started' | 'owner-notified' | 'checked-in' | 'expired' | 'contacts-notified'; text: string; channel?: string }
  export interface SwitchState { settings: SwitchSettings; lastActive: number; runs: SwitchRun[] }
  export type SwitchInput =
    | { type: 'tick'; now: number }
    | { type: 'activity'; now: number }
    | { type: 'death-cert'; now: number; requestId: string }
    | { type: 'check-in'; now: number };
  export interface SwitchEffect { type: 'notify-owner'; channels: OwnerChannel[]; runId: string }
    | { type: 'notify-contacts'; runId: string } | { type: 'reject-request'; requestId: string } | { type: 'audit'; text: string };
  export function step(state: SwitchState, input: SwitchInput, newId: () => string): { state: SwitchState; effects: SwitchEffect[] };
  export const waitingRun = (s: SwitchState): SwitchRun | undefined;
  export const canApprove = (s: SwitchState, requestId: string, now: number): boolean;
  export const daysLeft = (run: SwitchRun, now: number): number; // ceil, min 0
  export const MONTH_MS = 30 * 864e5;
  ```
  กติกา `step`:
  - `tick`: ถ้ามี run waiting และ `now >= deadline` → expired; ถ้า trigger เป็น inactivity เพิ่ม effect `notify-contacts` แล้วถ้าไม่มี run waiting และ `now - lastActive >= inactivityMonths × MONTH_MS` และ run inactivity ล่าสุดไม่ได้เริ่มหลัง `lastActive` → เริ่ม run inactivity
  - `death-cert`: ถ้าไม่มี run waiting → เริ่ม run death-cert ผูก `requestId`
  - `check-in`: ตั้ง `lastActive = now` ถ้ามี run waiting → cancelled และถ้าผูกคำขอ เพิ่ม `reject-request`
  - `activity`: ตั้ง `lastActive = now` ไม่ยกเลิก run (ต้องสแกนผ่าน Check_In เท่านั้น ตาม Q11)
  - เริ่ม run ทุกครั้งเพิ่ม `notify-owner` ด้วย `settings.channels`
- store: เพิ่ม `clockOffsetMs`, `switch: SwitchState`, action `applySwitch(input)` ที่เรียก `step` แล้วทำ effect: `notify-owner` และ `notify-contacts` เรียก `callTool('notify.send', ...)` (contacts ได้ข้อความกลางลง inbox ตามช่องทางที่ยินยอม), `reject-request` เรียก `decideRequest(id, 'Rejected', 'เจ้าของยืนยันว่ายังมีชีวิต')` ด้วยผู้ตัดสิน "ระบบ (Dead Man's Switch)", `audit` เขียน Audit_Log
- `demoNow(s) = Date.now() + s.clockOffsetMs` action `advanceClock(ms)` เพิ่ม offset แล้ว `applySwitch({type:'tick'})` บันทึกข้อมูลของ Owner ทุก action (saveSection, saveAssetCategory, saveContact, saveDisclosure, saveExtractedAssets, saveWillDraft) เรียก `applySwitch({type:'activity'})`
- `submitLegacyRequest` เรียก `applySwitch({type:'death-cert', requestId})`
- `decideRequest` ตรวจ `canApprove` ก่อน Approved (ป้องกันซ้ำจาก UI)
- tool `notify.send` input `{ to: 'owner' | 'contacts', channels?: string[], template: 'owner-check-in' | 'contacts-inactive', runId: string }` output `{ deliveries: { to: string; channel: string; status: 'Sent' }[] }` ข้อความ `contacts-inactive`: "ระบบ WANGJAI ติดต่อเจ้าของบัญชีไม่ได้ตามรอบที่ตั้งไว้ หากทราบข่าว กรุณายื่นใบมรณะบัตรในแอปเพื่อเริ่มการตรวจสอบ" ไม่มีรายละเอียดข้อมูล
- หน้า `/owner/check-in` (`CheckInScreen`): การ์ดตั้งค่า (radio + checks, บันทึกผ่าน `useFaceVerification`), การ์ดสถานะ (เคลื่อนไหวล่าสุด, run ปัจจุบัน, วันที่เหลือ), timeline `.tl` ของ run ล่าสุด, ปุ่มเดโม "จำลองไม่เคลื่อนไหว N เดือน" และ "ข้ามไป 7 วัน", `ToolCallInspector contextId={'switch:' + runId}`
- `DashboardScreen` แบนเนอร์ `Callout tone="warn"` เมื่อมี run waiting ปุ่ม "ยืนยันว่าคุณยังใช้งานอยู่" → Face_Verification → `applySwitch({type:'check-in'})`
- `AdminReviewScreen` เมื่อ `!canApprove` ปิดปุ่มอนุมัติ แสดง "รอเจ้าของตอบกลับอีก N วัน" และปุ่มเดโม "ข้ามไป 7 วัน"
- เมนู: `/owner/check-in` อยู่ใต้ "การเข้าถึง" (`also`) และมีแถวลิงก์ใน `AccessScreen`

### ฟีเจอร์ 3: Action Plan และร่างพินัยกรรม

- `src/lib/action-plan.ts`
  ```ts
  export interface PlanInput { categories: { key: AssetKey; count: number; vehicleOnLoan?: boolean }[] }
  export interface PlanStep { id: string; group: 'common' | AssetKey; title: string; docs: string[]; place: string; source: string; sample: true }
  export interface ActionPlan { summary: string; steps: PlanStep[] }
  export function buildActionPlan(input: PlanInput): ActionPlan;
  export function planInputFrom(assets: Record<string, Ctx[]>, allowed: Record<AssetKey, boolean>): PlanInput; // only count>0 && allowed
  ```
  template ใน `src/data/action-plan-templates.ts`: ขั้นร่วม (ขอสำเนาใบมรณบัตรหลายชุด, เตรียมเอกสารแสดงความเป็นทายาทหรือคำสั่งศาลตั้งผู้จัดการมรดก, ตรวจพินัยกรรม) และขั้นรายหมวด bank, insurance, realestate, vehicle, vehicle-loan, invest, debt, other ทุกขั้นมี `source` เช่น "ข้อมูลตัวอย่าง · อ้างอิงแนวทางทั่วไป ต้องตรวจกับหน่วยงานจริง"
- tool `legal.build_action_plan` input `PlanInput` output `ActionPlan`
- หน้า `/contact/action-plan` (`ActionPlanScreen`): แสดงเมื่อ `canSeeCategory(state,'assets')` เท่านั้น ไม่งั้นแสดง `AccessDenied` คำสรุป ขั้นตอนเป็น checklist (เก็บใน `planDone[contactId]`) ป้าย "ข้อมูลตัวอย่าง" ข้อความกฎข้อ 10 และ inspector เปิดหน้าแล้ว audit kind `access` ทางเข้า: การ์ดในหน้าหลักผู้รับรู้และปุ่มใน `RequestStatusView` เมื่อ Approved
- `src/lib/will.ts`
  ```ts
  export interface Beneficiary { id: string; name: string; relation: string }
  export interface WillAnswers { testator: string; spouse: string | null; children: string[]; allocations: Record<string, Record<string, number>>; executor: string | null } // allocations[assetIdentity][beneficiaryId] = percent
  export type ScriptStep = { id: 'testator' | 'spouse' | 'children' | 'executor' | 'confirm' } | { id: 'alloc'; assetId: string; label: string };
  export function buildScript(assets: AssetRow[]): ScriptStep[];
  export function validateAllocation(shares: Record<string, unknown>): { ok: boolean; total: number; errors: Record<string, string> };
  export function willMismatches(draftAssets: { id: string; label: string }[], current: AssetRow[]): { notInWill: string[]; notInApp: string[] };
  ```
  `assetId` ใช้ `assetIdentity` เดิม ถ้าว่างใช้ `key + ':' + title` ผู้รับเลือกได้จาก คู่สมรส บุตร ผู้รับรู้ หรือพิมพ์ชื่อเอง `validateAllocation` ผ่านเมื่อทุกค่าเป็นตัวเลขมากกว่า 0 และผลรวมห่างจาก 100 ไม่เกิน 0.01
- tool `legal.draft_will` input `WillAnswers` + รายการทรัพย์สินแบบชื่อ output `{ title, clauses: string[], witnessNotes: string[] }` ข้อความแบบพินัยกรรมธรรมดา (ทำเป็นหนังสือ ลงวันเดือนปี ลงลายมือชื่อต่อหน้าพยาน 2 คนพร้อมกัน) พร้อมหมายเหตุว่าต้องให้ผู้เชี่ยวชาญตรวจ
- หน้า `/owner/will` (`WillAssistantScreen`): แชท `.bubble` ทีละคำถาม ปุ่มย้อนกลับ คำเตือนความไม่สอดคล้อง เมื่อยืนยันเรียก tool แล้วบันทึกผ่าน Face_Verification → `saveWillDraft` หลังมีร่างแสดงปุ่ม "ดูตัวอย่างร่าง" และ "อัปโหลดพินัยกรรมฉบับลงนาม" (file input → Face_Verification → `saveSection('docs', ...)` เพิ่ม item `dtype: 'พินัยกรรม'`)
- หน้า `/owner/will/preview` (`WillPreviewScreen`): เอกสาร `.will-doc` ลายน้ำ CSS `::before` "ร่าง ไม่มีผลทางกฎหมาย" ข้อความเตือน ขั้นตอนหลังได้ร่าง คำเตือนเรื่องพยาน ปุ่ม "พิมพ์ / บันทึกเป็น PDF" เรียก `window.print()` `@media print` ซ่อนทุกอย่างยกเว้น `.will-doc`
- `AssetsScreen` แสดงคำเตือนความไม่สอดคล้องเมื่อมีร่าง พร้อมลิงก์ไป `/owner/will`
- เมนู: `/owner/will` อยู่ใต้ "ข้อมูลของฉัน" และมีแถวลิงก์ใน `MyLifeScreen`

## Data Models

เพิ่มใน `DemoDomainState` (คืนค่าตั้งต้นจาก `createSeed` เมื่อรีเซ็ต):

```ts
toolCalls: ToolCall[];                 // newest first, cap 50
clockOffsetMs: number;                 // 0
switch: SwitchState;                   // settings {6, 7, ['SMS','อีเมล','โทรอัตโนมัติ']}, lastActive = seed time, runs []
planDone: Record<string, string[]>;    // contactId → step ids
willDraft: WillDraft | null;

interface ToolCall { id: string; seq: number; contextId: string; name: string; args: unknown; result?: CallToolResult; error?: JsonRpcError; started: string; ms: number }
interface WillDraft { answers: WillAnswers; assets: { id: string; label: string }[]; doc: { title: string; clauses: string[]; witnessNotes: string[] }; created: string }
```

เพิ่มใน `LegacyRequest`:

```ts
fraud?: { preset: FraudPreset; checks: CheckResult[]; overall: RiskLevel; percent: number | null; at: string; running?: boolean };
faceScan?: { liveness: boolean; at: string };          // ผู้รับรู้: ไม่มีภาพหรือ descriptor
```

นอก Demo_Store (คงอยู่หลังรีโหลด และลบเมื่อรีเซ็ตเดโม):

```ts
// IndexedDB 'wangjai-face'
keys:      { id: 'owner'; key: CryptoKey /* AES-GCM 256, non-extractable */ }
templates: { id: 'owner'; iv: Uint8Array; ciphertext: ArrayBuffer; created: string; samples: number }
```

ไม่แก้ `field-schema.json` เพิ่มเติม ข้อมูลใหม่ทั้งหมดเป็นสถานะของเดโม ไม่มี database และไม่มีข้อมูลใดส่งออกนอกเครื่อง

## Error Handling

| สถานการณ์ | การจัดการ |
|---|---|
| ชื่อ tool ไม่พบ | JSON-RPC error `-32601` บันทึก Tool_Call สถานะ error หน้าจอแสดง toast "ระบบ AI จำลองขัดข้อง" และให้ทำต่อแบบกรอกเอง |
| input ผิด schema | `isError: true` พร้อมข้อความ หน้าจอแสดง Callout error ไม่บันทึกข้อมูล |
| handler โยน exception | `callTool` จับไว้ ตอบ `isError: true` ข้อความ "เกิดข้อผิดพลาดในการประมวลผล" |
| ผู้ใช้ออกจากหน้าระหว่างรอ tool | หน้าจอเช็กว่ายัง mount อยู่ก่อน setState ผลยังถูกบันทึกใน store |
| Fraud ระดับ fail | ไม่บล็อก กรอกเหตุผลขอเอกสารเพิ่มไว้ให้ Admin |
| ผู้รับรู้ยกเลิกสแกนใบหน้า | ไม่สร้างคำขอ คงฟอร์มไว้ |
| ไม่เลือกช่องทางแจ้งเตือน | แสดงข้อความที่ฟิลด์ ไม่บันทึก |
| Check_In ไม่ผ่าน | คง run waiting ไว้ แสดงทางสำรองของ Face_Verification เดิม (OTP / Manual) |
| Admin อนุมัติระหว่างช่วงรอ | ปุ่มถูกปิด และ `decideRequest` ปฏิเสธซ้ำในชั้น store |
| Allocation ไม่ครบ 100 | อยู่คำถามเดิม แสดงผลรวมและข้อผิดพลาดที่ช่อง |
| ไฟล์ใบมรณบัตรไม่อยู่ในชุดตัวอย่าง | หัวข้อความสอดคล้องเป็น unreadable ระดับน่าสงสัย คะแนน "—" ข้อความ "อ่านเอกสารไม่ได้ ต้องให้เจ้าหน้าที่ตรวจเอง" |
| กล้องถูกปฏิเสธ / ไม่ใช่ https หรือ localhost | ใช้ Simulated_Face_Mode พร้อม Callout แจ้งเหตุผล |
| โหลด model ไม่ได้ | ใช้ Simulated_Face_Mode และ audit ว่าใช้โหมดจำลอง |
| ไม่พบใบหน้า / หลายใบหน้า / liveness ไม่ผ่าน | ไม่สร้าง descriptor แสดงคำแนะนำ (แสง ตำแหน่ง ใบหน้าเดียว) นับเป็นครั้งที่ไม่ผ่าน |
| ผู้ใช้ไม่ยินยอมบันทึกใบหน้า | ไม่บันทึก ใช้ Simulated_Face_Mode ครั้งถัดไป |
| IndexedDB ใช้ไม่ได้ (เช่น private mode บางเบราว์เซอร์) หรือถอดรหัสไม่ได้ | ถือว่าไม่มี Face_Template ลบข้อมูลเสีย และให้ใช้ PIN |
| face login ไม่ผ่าน 3 ครั้ง | ล็อกการสแกน ให้ใช้ PIN หรือ OTP |
| ไม่มีทรัพย์สินในแอพ | Will_Assistant ข้ามคำถามแบ่งทรัพย์สิน และแนะนำให้บันทึกทรัพย์สินก่อน |

## Testing Strategy

- **Unit + property tests** ด้วย `vitest` และ `fast-check` สำหรับโมดูลใน `src/lib/` และ `src/mcp/` ใช้ `invokeTool` (ไม่มี delay) แต่ละ property test รันอย่างน้อย 100 รอบ (`fc.assert(..., { numRuns: 100 })`) และติด tag ในชื่อ test: `Feature: ai-features-mockup, Property N: ...`
- **Example tests**: ค่าตั้งต้นการตั้งค่า, ข้อความกลางของแจ้งเตือน, fixture portfolio (ไฟล์ 01–06 ได้ 298,211.05 / 1,000,000 / 546,000), `prefilledReason`, script ของพินัยกรรมเมื่อไม่มีทรัพย์สิน
- **Integration (store)**: เรียก action ของ Demo_Store โดยตรงด้วย fake timers ตรวจ Tool_Call, Audit_Log, inbox, `legacy` flag และสถานะคำขอ
- **Smoke / UI**: ตรวจด้วยมือในเบราว์เซอร์ที่ 360px และ 640px+, ธีมสว่างและมืด, ตรวจป้าย Demo_Badge ทุกจุด, ลายน้ำในตัวอย่างก่อนพิมพ์ (print preview) ตาม checklist ใน `css-design-system.md` UI rendering ไม่ใช้ property test
- **Face_Engine**: ฟังก์ชัน pure (`liveness.ts`, `match.ts`, `crypto.ts`, `login-attempts.ts`) ใช้ property test ส่วนการเปิดกล้องและ model จริงทดสอบด้วยมือบน localhost และ https (มือถือจริงอย่างน้อย 1 เครื่อง) และชุด `tests/mcp/` ที่มีอยู่ใช้ override ของ `sim-store` ซึ่งยังต้องผ่าน
- `npm run typecheck` และ `npm run build` ต้องผ่านทุก checkpoint

## Correctness Properties

### Property 1: Tool determinism

*For any* registered tool and any input that passes its input schema, calling `invokeTool` twice with the same input SHALL return deeply equal results.

**Validates: Requirements 1.4**

### Property 2: Tool error contract

*For any* string that is not a registered tool name, `invokeTool` SHALL return a JSON-RPC error with code `-32601`; and *for any* registered tool and any input that violates its input schema, `invokeTool` SHALL return a result with `isError` true and SHALL NOT throw.

**Validates: Requirements 1.5, 1.6**

### Property 3: Extraction tool equals the reference extractor

*For any* file name (sample names and generated strings), the output of `document.extract_assets` SHALL equal `extractFromFile(fileName)` when it is non-null, and SHALL be `{ status: 'unreadable' }` when it is null.

**Validates: Requirements 2.2**

### Property 4: No secrets in extraction output

*For any* file name, the serialized output of `document.extract_assets` SHALL contain no value listed in the fixture's `mustNotExtract` and SHALL NOT match the app's secret pattern (PIN, Password, CVV, OTP).

**Validates: Requirements 2.4**

### Property 5: Portfolio summary invariant

*For any* list of asset rows (any order, with duplicates removed by `assetIdentity`), `summarizePortfolio` SHALL report `knownAssetValue` equal to the sum of stated values of non-insurance, non-debt rows, `knownDebt` equal to the sum of stated debt balances, `insurancePayoutOnDeath` equal to the sum of stated sums assured, and one `unknownValues` entry per row without a stated value.

**Validates: Requirements 2.5**

### Property 6: Overall risk is the maximum, overall percent is the minimum

*For any* list of check results (percent possibly null), `overallLevel` SHALL equal the highest level among them by the order normal < suspicious < fail, and `overallPercent` SHALL equal the minimum non-null percent (null when all are null).

**Validates: Requirements 4.3**

### Property 7: Fraud check never decides the request

*For any* preset and any sequence of preset changes, running the fraud check SHALL leave the request status unchanged and the `legacy` flag false; and *for any* preset other than `document`, every returned check SHALL be marked `overridden`.

**Validates: Requirements 4.5, 4.7**

### Property 8: Switch run lifecycle

*For any* sequence of switch inputs with non-decreasing time, `step` SHALL keep at most one run in status waiting; SHALL start an inactivity run only when `now - lastActive` reaches the inactivity period; SHALL start a death-cert run on a death-cert input only when no run is waiting; SHALL change a waiting run to cancelled on check-in and to expired on a tick at or after its deadline; and SHALL emit `reject-request` for the linked request exactly when a death-cert run is cancelled.

**Validates: Requirements 6.2, 6.3, 7.3, 7.5, 8.1**

### Property 9: Owner is notified on every configured channel

*For any* settings and any run start, the `notify-owner` effect SHALL list exactly the configured channels.

**Validates: Requirements 6.4**

### Property 10: Switch never unlocks data

*For any* sequence of switch inputs, applying the effects of `step` SHALL never set the `legacy` flag, and an expired inactivity run SHALL produce `notify-contacts` and no other data-release effect.

**Validates: Requirements 8.4**

### Property 11: Approval gate

*For any* switch state and request id, `canApprove` SHALL be false while a run linked to that request is waiting and true otherwise.

**Validates: Requirements 7.7, 8.5**

### Property 12: Days left

*For any* run and time, `daysLeft` SHALL equal `max(0, ceil((deadline - now) / day))`, and SHALL be non-increasing as time increases.

**Validates: Requirements 6.7**

### Property 13: Action plan coverage

*For any* assets and disclosure map, the plan built from `planInputFrom` SHALL contain category steps for exactly the categories that have items and are allowed; the first step SHALL belong to the common group; a vehicle-loan step SHALL appear exactly when an allowed vehicle is under loan; and every step SHALL have non-empty `docs`, `place` and `source` and `sample` true.

**Validates: Requirements 9.3, 9.4, 9.5, 9.6**

### Property 14: One allocation question per asset

*For any* list of asset rows, `buildScript` SHALL contain exactly one `alloc` step per distinct asset id, in the order of the list, between the children and executor steps.

**Validates: Requirements 10.4**

### Property 15: Allocation validation

*For any* map of shares, `validateAllocation` SHALL return ok exactly when every share is a number greater than 0 and the total is within 0.01 of 100; it SHALL report an error for each share that is not a positive number; and `total` SHALL equal the sum of numeric shares.

**Validates: Requirements 10.5, 10.6**

### Property 16: Will mismatch is a set difference

*For any* will asset list and current asset rows, `willMismatches` SHALL return `notInWill` equal to the labels of current asset ids absent from the will, and `notInApp` equal to the labels of will asset ids absent from the current assets; both SHALL be empty when the id sets are equal.

**Validates: Requirements 12.1, 12.2, 12.3**

### Property 17: Weighted match percent

*For any* assignment of match or mismatch to the four fields, `matchPercent` SHALL equal the sum of the weights of the matching fields (40, 30, 20, 10), SHALL be 100 exactly when all match and 0 exactly when none match.

**Validates: Requirements 13.3**

### Property 18: Name and ID normalisation

*For any* name and ID number, adding a title prefix (นาย, นาง, นางสาว, คุณ) or arbitrary whitespace to the name, or dashes and spaces to the ID, SHALL NOT change the match result of `identity.check_consistency`.

**Validates: Requirements 13.4**

### Property 19: Percent to level thresholds

*For any* percent from 0 to 100, `levelOfPercent` SHALL return normal at 90 or above, suspicious from 60 to below 90 and fail below 60, so the risk order never decreases as the percent decreases; null SHALL map to suspicious.

**Validates: Requirements 13.5, 13.7**

### Property 20: ID numbers are masked

*For any* 13-digit owner ID and any sample file, the serialized output of `identity.check_consistency` SHALL NOT contain the full unmasked ID digits.

**Validates: Requirements 13.6**

### Property 21: Unknown certificate files are unreadable

*For any* file name that is not a Death_Certificate_Sample, `identity.check_consistency` SHALL return `unreadable` true with percent null.

**Validates: Requirements 13.7**

### Property 22: Distance to score mapping

*For any* two distances `d1 ≤ d2` ≥ 0, `distanceToScore(d1)` SHALL be greater than or equal to `distanceToScore(d2)`; every score SHALL be within 0 and 100; and `distanceToScore(0.5)` SHALL equal 85.

**Validates: Requirements 14.6**

### Property 23: Face decision rule

*For any* score (or null), liveness flag and worst probe distance, `decideFace` SHALL return true exactly when liveness is true, the score is at least 85 and the worst distance is below 0.6.

**Validates: Requirements 14.7, 16.2**

### Property 24: Face template encryption round trip

*For any* descriptor of 128 finite numbers, `decryptDescriptor(key, await encryptDescriptor(key, d))` SHALL return values equal to `d` (float32 precision), and two encryptions of the same descriptor SHALL use different IVs.

**Validates: Requirements 15.2**

### Property 25: Login attempt lock

*For any* sequence of face login results, `nextAttempt` SHALL lock face login exactly after the third failure since the last success, and a success before that SHALL reset the failure count to 0.

**Validates: Requirements 16.3, 16.4**
