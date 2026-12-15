# Requirements Document

## Introduction

เอกสารนี้กำหนด requirement ของฟีเจอร์ AI แบบ Mock-up ตาม `resources/requirements/ai-features.md` สำหรับ Next.js app ใน `src/` ทุกฟีเจอร์ไม่เรียก AI, OCR, SMS, อีเมล หรือระบบภายนอกจริง ผลลัพธ์มาจากข้อมูลสมมติในเครื่อง และใช้งานได้แบบ offline ยกเว้นการเทียบใบหน้าของ Owner ซึ่งผู้ใช้เลือกให้ทำจริงบนเครื่องด้วยกล้องและ model ที่เก็บไว้ในแอพ ไม่ส่งข้อมูลออกนอกเครื่อง และไม่ใช้ database

ขอบเขต:

- ตัวจำลอง MCP ภายในแอพ ที่ทุกฟีเจอร์ AI เรียกใช้ และหน้าจอแสดงการเรียก tool
- ฟีเจอร์ 1 ถ่ายปุ๊บ จัดพอร์ตปั๊บ (ทำเสร็จแล้ว) ปรับให้เรียกผ่านตัวจำลอง MCP
- ฟีเจอร์ 2 AI Fraud & Liveness Check
- ฟีเจอร์ 4 Dead Man's Switch + Smart Check-in
- ฟีเจอร์ 3 AI Legal & Action Checklist
- การตรวจใบมรณบัตรเป็น % จากไฟล์ตัวอย่าง
- การเทียบใบหน้าจริงบนเครื่อง และการเข้าสู่ระบบด้วยใบหน้า

การตัดสินใจที่ผู้ใช้ยืนยันแล้ว:

- ผลตรวจน่าสงสัยหรือไม่ผ่านไม่บล็อกคำขอ ส่งให้ Admin ตรวจเสมอ
- ผู้รับรู้สแกนใบหน้าด้วยกล้องจริงตอนส่งคำขอ (ไม่บันทึกภาพ) ปุ่มทับผลจำลองอยู่หน้า Admin
- คะแนนความถูกต้องของใบมรณบัตรคิดตามน้ำหนัก: เลขบัตร 40, ชื่อ 30, วันที่เสียชีวิต 20, ข้อมูลนายทะเบียนครบ 10 ระดับ: 90% ขึ้นไป ปกติ, 60–89% น่าสงสัย, ต่ำกว่า 60% ไม่ผ่าน
- Owner เข้าสู่ระบบด้วยใบหน้าเป็นวิธีหลัก ผ่านเมื่อคะแนน 85% ขึ้นไป ไม่ผ่าน 3 ครั้งให้ใช้ PIN หรือ OTP แทน
- การเทียบใบหน้าทำจริงบนเครื่อง ครั้งแรกบันทึก Face_Template ไว้บนเครื่องแบบเข้ารหัส ไม่มี database และแอพเป็นผู้ตัดสินผล ไม่ใช่ MCP_Simulator
- ไม่เคลื่อนไหวครบรอบและไม่ตอบภายในช่วงรอ: แจ้งเตือนผู้รับรู้อย่างเดียว ข้อมูลยังล็อก
- เจ้าของตอบกลับว่ายังมีชีวิต: คำขอที่มีใบมรณบัตรถูกปฏิเสธอัตโนมัติ และ Admin อนุมัติไม่ได้ระหว่างช่วงรอ
- เจ้าของต้องสแกนใบหน้าเพื่อยืนยันว่ายังใช้งานอยู่
- ร่างพินัยกรรมเป็นหน้า HTML มีลายน้ำ พิมพ์หรือบันทึกเป็น PDF ผ่านเบราว์เซอร์ รองรับเฉพาะพินัยกรรมแบบธรรมดา
- ข้อมูลสาขาและหน่วยงานใน Action Plan เป็นข้อความตัวอย่างที่ติดป้าย "ข้อมูลตัวอย่าง"

## Glossary

- **WANGJAI_App**: Next.js app ใน `src/` ที่จำลองระบบ WANGJAI
- **Demo_Store**: zustand store ใน `src/store/demo-store.ts` ที่เก็บข้อมูลเดโมทั้งหมด และคืนค่าเริ่มต้นเมื่อกดรีเซ็ตเดโม
- **Audit_Log**: รายการบันทึกแบบเพิ่มอย่างเดียวใน Demo_Store
- **Owner**: เจ้าของบัญชี
- **Trusted_Contact**: ผู้รับรู้ที่มีสถานะ active
- **Paired_Contact**: Trusted_Contact ที่จับคู่บัญชีแล้ว
- **Admin**: เจ้าหน้าที่ผู้ตรวจและตัดสินคำขอ
- **Legacy_Request**: คำขอปลดล็อกสินทรัพย์และข้อมูลทางการเงินที่มีใบมรณบัตรแนบ
- **Face_Verification**: การยืนยันตัวตนด้วยใบหน้าใน `src/components/overlays/FaceVerification.tsx` ที่ใช้ Face_Engine และมีทางสำรอง OTP / Manual เดิม
- **Demo_Badge**: ป้าย "ผลจำลอง (Demo)" บนผลลัพธ์ AI
- **MCP_Simulator**: โมดูลในแอพที่จำลอง MCP server มีรายชื่อ tool, input schema และตอบผลจากข้อมูลสมมติในเครื่อง
- **Tool_Call**: บันทึกการเรียก tool หนึ่งครั้ง มีชื่อ tool, input, output, เวลา และสถานะ
- **Tool_Call_Inspector**: แผงที่แสดง Tool_Call เป็น JSON-RPC request และ response
- **Extraction_Screen**: หน้าจอฟีเจอร์ 1 ที่ `/owner/assets/scan`
- **Fraud_Check**: ผลตรวจจำลอง 3 ด้านของ Legacy_Request ได้แก่ การตัดต่อเอกสาร ความสอดคล้องของข้อมูล และการเทียบใบหน้า
- **Risk_Level**: ระดับความเสี่ยง 3 ระดับ ได้แก่ ปกติ (normal), น่าสงสัย (suspicious), ไม่ผ่าน (fail)
- **Fraud_Preset**: ชุดผลตรวจสมมติที่ Admin เลือกจากปุ่มเดโม มีค่า normal, suspicious, fail
- **Dead_Man_Switch**: กระบวนการตรวจว่า Owner ยังใช้งานอยู่ก่อนดำเนินการต่อ
- **Switch_Run**: การทำงานหนึ่งรอบของ Dead_Man_Switch มีสถานะ waiting, cancelled, expired
- **Grace_Period**: ช่วงเวลาให้ Owner ตอบกลับหลัง Switch_Run เริ่ม ค่าตั้งต้น 7 วัน
- **Inactivity_Period**: ระยะเวลาไม่เคลื่อนไหวที่ทำให้ Switch_Run เริ่ม ค่าตั้งต้น 6 เดือน
- **Demo_Clock**: เวลาจำลองใน Demo_Store ที่ปุ่มเดโมเลื่อนไปข้างหน้าได้
- **Check_In**: การที่ Owner ยืนยันว่ายังใช้งานอยู่ ผ่าน Face_Verification
- **Action_Plan**: แผนปฏิบัติสำหรับ Paired_Contact ที่สร้างจาก template ตามหมวดทรัพย์สินที่ปลดล็อกแล้ว
- **Will_Assistant**: แชทถามตอบตามสคริปต์คงที่สำหรับ Owner เพื่อสร้าง Will_Draft
- **Will_Draft**: ร่างพินัยกรรมแบบธรรมดาที่สร้างจากคำตอบใน Will_Assistant
- **Will_Preview**: หน้า HTML ของ Will_Draft ที่มีลายน้ำ "ร่าง ไม่มีผลทางกฎหมาย"
- **Death_Certificate_Sample**: ไฟล์ใบมรณบัตรสมมติใน `resources/test-documents/` ที่มี fixture ระบุข้อมูลที่ระบบ "อ่านได้"
- **Match_Percent**: คะแนน 0 ถึง 100 ของความถูกต้องของใบมรณบัตร คิดจากน้ำหนักของช่องที่ตรงกับข้อมูลในแอพ
- **Face_Engine**: โมดูลในแอพที่เปิดกล้อง ตรวจ liveness และสร้าง face descriptor ด้วย model ที่เก็บไว้ใน `public/`
- **Face_Template**: face descriptor ของ Owner ที่เข้ารหัสและเก็บใน IndexedDB ของเบราว์เซอร์ ไม่ใช่รูปภาพ
- **Face_Score**: คะแนน 0 ถึง 100 ที่แปลงจากระยะห่างระหว่าง face descriptor ที่สแกนกับ Face_Template
- **Face_Threshold**: เกณฑ์ผ่านของ Face_Score เท่ากับ 85
- **Simulated_Face_Mode**: โหมดสำรองเมื่อใช้กล้องหรือ model ไม่ได้ หรือเมื่อมี override จากชุดทดสอบ ใช้ปุ่มผ่าน/ไม่ผ่านแทนการเทียบจริง
- **Allocation**: สัดส่วนเป็นเปอร์เซ็นต์ที่ Owner แบ่งทรัพย์สินหนึ่งรายการให้ผู้รับหนึ่งคน

## Requirements

### Requirement 1: ตัวจำลอง MCP

**User Story:** ในฐานะผู้นำเสนอ ฉันต้องการให้ฟีเจอร์ AI ทุกตัวเรียกผ่านตัวจำลอง MCP ที่ทำงานในเครื่อง เพื่ออธิบายสถาปัตยกรรมระบบจริงได้โดยไม่ต้องเชื่อมระบบภายนอก

#### Acceptance Criteria

1. THE MCP_Simulator SHALL แสดงรายชื่อ tool ทั้งหมดพร้อมคำอธิบายและ input schema ในรูปแบบผลลัพธ์ของ `tools/list`
2. WHEN ฟีเจอร์ AI เรียก tool, THE MCP_Simulator SHALL ตอบผลจากข้อมูลในเครื่องโดยไม่ส่ง network request ออกนอกแอพ
3. WHEN ฟีเจอร์ AI เรียก tool, THE MCP_Simulator SHALL หน่วงเวลาตอบระหว่าง 1 ถึง 3 วินาที
4. WHEN MCP_Simulator ได้รับ input เดียวกันสำหรับ tool เดียวกัน, THE MCP_Simulator SHALL ตอบ output เดียวกันทุกครั้ง
5. IF input ไม่ตรงกับ input schema ของ tool, THEN THE MCP_Simulator SHALL ตอบผลที่มี `isError` เป็นจริงพร้อมข้อความอธิบาย
6. IF ชื่อ tool ไม่อยู่ในรายชื่อ, THEN THE MCP_Simulator SHALL ตอบข้อผิดพลาด JSON-RPC ว่าไม่พบ tool
7. WHEN การเรียก tool เสร็จ, THE MCP_Simulator SHALL บันทึก Tool_Call ลง Demo_Store
8. WHEN การเรียก tool เสร็จ, THE MCP_Simulator SHALL บันทึกชื่อ tool และผลสรุปลง Audit_Log ในหมวด "AI (จำลอง)"
9. THE Tool_Call_Inspector SHALL แสดง Tool_Call ที่เกี่ยวข้องกับหน้าจอปัจจุบันเป็น JSON-RPC request และ response
10. THE Tool_Call_Inspector SHALL แสดง Demo_Badge
11. WHEN ผู้ใช้กดรีเซ็ตเดโม, THE Demo_Store SHALL ล้าง Tool_Call ทั้งหมด

### Requirement 2: ฟีเจอร์ 1 เรียกผ่านตัวจำลอง MCP

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการให้การสกัดข้อมูลจากเอกสารทำงานเหมือนเดิม แต่เห็นได้ว่า AI เรียก tool อะไร

#### Acceptance Criteria

1. WHEN Owner เลือกไฟล์ใน Extraction_Screen, THE Extraction_Screen SHALL เรียก tool `document.extract_assets` ด้วยชื่อไฟล์
2. THE Extraction_Screen SHALL แสดงรายการทรัพย์สิน ช่องที่ AI ไม่มั่นใจ และคำเตือน เหมือนก่อนเปลี่ยนมาใช้ MCP_Simulator
3. THE Extraction_Screen SHALL แสดง Tool_Call_Inspector ของการสกัดครั้งล่าสุด
4. THE MCP_Simulator SHALL ไม่ใส่ค่า PIN, Password, CVV หรือ OTP ใน output ของ `document.extract_assets`
5. WHEN Owner สแกนไฟล์ตัวอย่าง 01 ถึง 05 และไฟล์ 06 ครบแล้วบันทึก, THE Extraction_Screen SHALL แสดงยอดสรุปพอร์ตตรงกับ `portfolioSummary` ใน `expected-extraction.json`

### Requirement 3: ผู้รับรู้สแกนใบหน้าตอนยื่นคำขอ

**User Story:** ในฐานะผู้รับรู้ ฉันต้องการยืนยันใบหน้าตอนยื่นใบมรณบัตร เพื่อให้เจ้าหน้าที่เทียบกับข้อมูลที่เจ้าของระบุได้

#### Acceptance Criteria

1. WHEN Paired_Contact กดส่ง Legacy_Request ที่กรอกครบ, THE WANGJAI_App SHALL เปิดการสแกนใบหน้าด้วย Face_Engine พร้อมตรวจ liveness ก่อนสร้างคำขอ
2. IF Paired_Contact ยกเลิกการสแกนใบหน้า, THEN THE WANGJAI_App SHALL ไม่สร้าง Legacy_Request และคงข้อมูลที่กรอกไว้
3. WHEN การสแกนใบหน้าเสร็จ, THE WANGJAI_App SHALL สร้าง Legacy_Request และบันทึกการสแกนลง Audit_Log
4. THE WANGJAI_App SHALL ไม่บันทึกภาพหรือ face descriptor ของ Paired_Contact และแสดงข้อความแจ้งเรื่องนี้
5. WHEN การสแกนใบหน้าของ Paired_Contact เสร็จ, THE WANGJAI_App SHALL เก็บเฉพาะผล liveness และ Face_Score ไว้ใน Legacy_Request

### Requirement 4: ผลตรวจ Fraud & Liveness สำหรับ Admin

**User Story:** ในฐานะเจ้าหน้าที่ ฉันต้องการเห็นผลตรวจจำลอง 3 ด้านพร้อมคะแนนความเสี่ยง เพื่อใช้ประกอบการตัดสิน โดยฉันยังเป็นผู้อนุมัติ

#### Acceptance Criteria

1. WHEN Legacy_Request ถูกสร้าง, THE WANGJAI_App SHALL เรียก tool ตรวจการตัดต่อเอกสาร ตรวจความสอดคล้องของข้อมูล และเทียบใบหน้า โดยใช้ผลจากไฟล์ใบมรณบัตรที่อัปโหลดและผลสแกนใบหน้าของผู้ยื่น
2. THE WANGJAI_App SHALL แสดง Fraud_Check ในหน้าตรวจคำขอของ Admin เป็น 3 หัวข้อ แต่ละหัวข้อมีคะแนนผ่านเป็น % ตั้งแต่ 0 ถึง 100, Risk_Level และเหตุผล
3. THE WANGJAI_App SHALL กำหนด Risk_Level รวมของ Fraud_Check เป็นระดับที่สูงที่สุดของ 3 หัวข้อ และคะแนนรวมเป็นคะแนนต่ำที่สุดของหัวข้อที่มีคะแนน
4. THE WANGJAI_App SHALL แสดงปุ่มเดโมให้ Admin เลือก Fraud_Preset เป็น ตามเอกสาร, ปกติ, น่าสงสัย หรือ ไม่ผ่าน โดยค่าตั้งต้นเป็น ตามเอกสาร
5. WHEN Admin เลือก Fraud_Preset ใหม่, THE WANGJAI_App SHALL เรียก tool ทั้ง 3 ตัวใหม่และแสดงผลใหม่ พร้อมป้ายว่าผลถูกทับด้วยปุ่มเดโมเมื่อไม่ใช่ ตามเอกสาร
6. WHILE Fraud_Check กำลังประมวลผล, THE WANGJAI_App SHALL แสดงสถานะ "กำลังประมวลผล"
7. THE WANGJAI_App SHALL ส่ง Legacy_Request ให้ Admin ตรวจทุกกรณี ไม่ว่า Risk_Level จะเป็นระดับใด
8. THE WANGJAI_App SHALL แสดงข้อความว่าผล AI เป็นข้อมูลประกอบ Admin เป็นผู้ตัดสิน
9. WHEN Risk_Level รวมเป็น ไม่ผ่าน, THE WANGJAI_App SHALL กรอกเหตุผลจาก AI ไว้ล่วงหน้าในช่องเหตุผลของ Admin
10. WHEN Admin กดอนุมัติคำขอที่ Risk_Level รวมเป็น น่าสงสัย หรือ ไม่ผ่าน, THE WANGJAI_App SHALL แสดงกล่องยืนยันที่ระบุระดับความเสี่ยงก่อนอนุมัติ
11. WHEN Fraud_Check เสร็จ, THE WANGJAI_App SHALL บันทึก Risk_Level รวมและ Fraud_Preset ลง Audit_Log
12. THE WANGJAI_App SHALL ไม่แสดงคะแนน Fraud_Check แก่ Paired_Contact

### Requirement 5: ตั้งค่า Dead Man's Switch

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการตั้งรอบเวลาและช่องทางติดต่อเอง เพื่อลดโอกาสที่ระบบเข้าใจผิดว่าฉันไม่อยู่แล้ว

#### Acceptance Criteria

1. THE WANGJAI_App SHALL แสดงหน้าตั้งค่า Dead_Man_Switch สำหรับ Owner
2. THE WANGJAI_App SHALL ให้ Owner เลือก Inactivity_Period เป็น 3, 6 หรือ 12 เดือน โดยค่าตั้งต้นเป็น 6 เดือน
3. THE WANGJAI_App SHALL ให้ Owner เลือก Grace_Period เป็น 7 หรือ 14 วัน โดยค่าตั้งต้นเป็น 7 วัน
4. THE WANGJAI_App SHALL ให้ Owner เลือกช่องทางแจ้งเตือนจาก SMS, อีเมล และโทรอัตโนมัติ โดยค่าตั้งต้นเลือกทั้ง 3 ช่องทาง
5. IF Owner ไม่เลือกช่องทางแจ้งเตือนเลย, THEN THE WANGJAI_App SHALL ไม่บันทึกการตั้งค่าและแสดงข้อความให้เลือกอย่างน้อย 1 ช่องทาง
6. WHEN Owner กดบันทึกการตั้งค่า, THE WANGJAI_App SHALL บันทึกหลัง Face_Verification ผ่านเท่านั้น
7. WHEN การตั้งค่าถูกบันทึก, THE WANGJAI_App SHALL บันทึกค่าใหม่ลง Audit_Log

### Requirement 6: การเริ่ม Switch_Run และ timeline

**User Story:** ในฐานะผู้นำเสนอ ฉันต้องการจำลองเหตุการณ์ไม่เคลื่อนไหวและการข้ามเวลา เพื่อแสดง timeline การแจ้งเตือนในเวลาไม่กี่วินาที

#### Acceptance Criteria

1. THE WANGJAI_App SHALL แสดงปุ่มเดโม "จำลองไม่เคลื่อนไหว" ที่เลื่อน Demo_Clock ไปข้างหน้าเท่ากับ Inactivity_Period
2. WHEN Demo_Clock ถึงเวลาที่ไม่มีการเคลื่อนไหวครบ Inactivity_Period และไม่มี Switch_Run สถานะ waiting, THE WANGJAI_App SHALL เริ่ม Switch_Run ด้วยเหตุ "ไม่เคลื่อนไหว"
3. WHEN Legacy_Request ถูกสร้างและไม่มี Switch_Run สถานะ waiting, THE WANGJAI_App SHALL เริ่ม Switch_Run ด้วยเหตุ "มีใบมรณบัตร" ที่ผูกกับคำขอนั้น
4. WHEN Switch_Run เริ่ม, THE WANGJAI_App SHALL เรียก tool `notify.send` ส่งแจ้งเตือนจำลองถึง Owner ทุกช่องทางที่ตั้งไว้
5. THE WANGJAI_App SHALL แสดง timeline ของ Switch_Run ที่มีเวลาเริ่ม การแจ้งเตือนแต่ละช่องทาง เวลาครบกำหนด และผลลัพธ์
6. THE WANGJAI_App SHALL แสดงปุ่มเดโม "ข้ามไป 7 วัน" ที่เลื่อน Demo_Clock ไปข้างหน้า 7 วัน
7. WHILE Switch_Run อยู่ในสถานะ waiting, THE WANGJAI_App SHALL แสดงจำนวนวันที่เหลือก่อนครบ Grace_Period
8. THE WANGJAI_App SHALL ไม่ส่ง SMS อีเมล หรือโทรจริง และแสดง Demo_Badge บน timeline
9. WHEN Switch_Run เริ่มหรือเปลี่ยนสถานะ, THE WANGJAI_App SHALL บันทึกเหตุการณ์ลง Audit_Log
10. WHEN Owner ใช้งานแอพ (บันทึกข้อมูลหรือ Check_In), THE WANGJAI_App SHALL ตั้งเวลาเคลื่อนไหวล่าสุดเป็นเวลา Demo_Clock ปัจจุบัน

### Requirement 7: Owner ยืนยันว่ายังใช้งานอยู่ (Check-in)

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการยืนยันว่ายังใช้งานอยู่ได้ง่าย เพื่อหยุดกระบวนการก่อนข้อมูลถูกดำเนินการต่อ

#### Acceptance Criteria

1. WHILE Switch_Run อยู่ในสถานะ waiting, THE WANGJAI_App SHALL แสดงแบนเนอร์ "ยืนยันว่าคุณยังใช้งานอยู่" บนหน้าหลักของ Owner
2. WHEN Owner กดยืนยันในแบนเนอร์, THE WANGJAI_App SHALL เปิด Face_Verification
3. WHEN Face_Verification ผ่าน, THE WANGJAI_App SHALL เปลี่ยน Switch_Run เป็นสถานะ cancelled และบันทึกลง Audit_Log
4. IF Face_Verification ไม่ผ่านหรือ Owner ยกเลิก, THEN THE WANGJAI_App SHALL คงสถานะ waiting ไว้
5. WHEN Switch_Run ที่มีเหตุ "มีใบมรณบัตร" ถูกเปลี่ยนเป็น cancelled, THE WANGJAI_App SHALL เปลี่ยน Legacy_Request ที่ผูกไว้เป็น Rejected พร้อมเหตุผล "เจ้าของยืนยันว่ายังมีชีวิต"
6. WHEN Legacy_Request ถูกปฏิเสธเพราะ Check_In, THE WANGJAI_App SHALL แจ้งผลผู้ยื่นด้วยข้อความที่ไม่เปิดเผยรายละเอียดข้อมูลส่วนตัว สุขภาพ หรือทรัพย์สิน
7. WHILE Switch_Run ที่ผูกกับ Legacy_Request อยู่ในสถานะ waiting, THE WANGJAI_App SHALL ปิดปุ่มอนุมัติของ Admin และแสดงจำนวนวันที่เหลือ
8. WHILE Switch_Run ที่ผูกกับ Legacy_Request อยู่ในสถานะ waiting, THE WANGJAI_App SHALL ให้ Admin ขอข้อมูลเพิ่มเติมหรือปฏิเสธได้

### Requirement 8: ผลเมื่อ Owner ไม่ตอบภายใน Grace_Period

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการให้ข้อมูลยังล็อกแม้ระบบไม่ได้รับการตอบกลับ เพื่อไม่ให้ข้อมูลรั่วเพราะฉันแค่ไม่ได้เปิดแอพ

#### Acceptance Criteria

1. WHEN Demo_Clock ผ่านเวลาครบกำหนดของ Switch_Run สถานะ waiting, THE WANGJAI_App SHALL เปลี่ยน Switch_Run เป็นสถานะ expired
2. WHEN Switch_Run ที่มีเหตุ "ไม่เคลื่อนไหว" เปลี่ยนเป็น expired, THE WANGJAI_App SHALL เรียก tool `notify.send` แจ้งเตือนจำลองถึง Trusted_Contact ทุกคนตามช่องทางที่แต่ละคนยินยอม
3. THE WANGJAI_App SHALL ใช้ข้อความแจ้ง Trusted_Contact ที่ไม่เปิดเผยรายละเอียดข้อมูลส่วนตัว สุขภาพ หรือทรัพย์สิน และแนะนำขั้นตอนยื่นใบมรณบัตร
4. THE WANGJAI_App SHALL ไม่ปลดล็อกสินทรัพย์หรือข้อมูลทางการเงินจาก Switch_Run ในทุกสถานะ
5. WHEN Switch_Run ที่มีเหตุ "มีใบมรณบัตร" เปลี่ยนเป็น expired, THE WANGJAI_App SHALL เปิดปุ่มอนุมัติของ Admin สำหรับ Legacy_Request ที่ผูกไว้

### Requirement 9: Action Plan สำหรับผู้รับรู้

**User Story:** ในฐานะผู้รับรู้ ฉันต้องการแผนว่าต้องทำอะไรต่อ ไปที่ไหน และใช้เอกสารอะไร เพื่อดำเนินการเรื่องทรัพย์สินได้ถูกต้อง

#### Acceptance Criteria

1. WHILE Legacy_Request ยังไม่ได้รับการอนุมัติ, THE WANGJAI_App SHALL ไม่แสดง Action_Plan แก่ Paired_Contact
2. WHEN Paired_Contact เปิด Action_Plan หลังคำขอได้รับอนุมัติ, THE WANGJAI_App SHALL เรียก tool `legal.build_action_plan` ด้วยหมวดทรัพย์สินที่ Owner อนุญาต
3. THE WANGJAI_App SHALL สร้างขั้นตอนเฉพาะหมวดทรัพย์สินที่มีรายการและที่ Owner อนุญาต
4. THE WANGJAI_App SHALL แสดงขั้นตอนเริ่มต้นร่วม เช่น การเตรียมสำเนาใบมรณบัตร ไว้ก่อนขั้นตอนรายหมวด
5. WHERE ยานพาหนะมีสถานะ "อยู่ระหว่างผ่อน", THE WANGJAI_App SHALL แสดงขั้นตอนติดต่อบริษัทเช่าซื้อและตรวจประกันคุ้มครองสินเชื่อ
6. THE WANGJAI_App SHALL แสดงในแต่ละขั้นตอน เอกสารที่ต้องใช้ สถานที่ติดต่อ และที่มาของข้อมูล
7. THE WANGJAI_App SHALL ติดป้าย "ข้อมูลตัวอย่าง" บนสถานที่และที่มาทุกจุด และไม่แสดงที่อยู่สาขาจริง
8. THE WANGJAI_App SHALL แสดงข้อความว่าการเป็นผู้รับรู้ไม่ได้ทำให้เป็นทายาทหรือผู้จัดการมรดกโดยอัตโนมัติ
9. THE WANGJAI_App SHALL ไม่ระบุว่าผู้รับรู้มีสิทธิ์ในทรัพย์สินรายการใด
10. WHEN Paired_Contact ติ๊กขั้นตอนว่าทำแล้ว, THE WANGJAI_App SHALL เก็บสถานะของขั้นตอนนั้นแยกตามผู้รับรู้
11. WHEN Paired_Contact เปิด Action_Plan, THE WANGJAI_App SHALL บันทึกการเข้าถึงลง Audit_Log

### Requirement 10: แชทช่วยร่างพินัยกรรม

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการตอบคำถามง่ายๆ ทีละข้อ เพื่อได้ร่างพินัยกรรมโดยไม่ต้องพิมพ์เอง

#### Acceptance Criteria

1. THE Will_Assistant SHALL ถามคำถามตามสคริปต์คงที่ทีละข้อเป็นภาษาพูด
2. THE Will_Assistant SHALL ถามชื่อผู้ทำพินัยกรรม คู่สมรส จำนวนและชื่อบุตร การแบ่งทรัพย์สินแต่ละรายการ และผู้จัดการมรดก
3. THE Will_Assistant SHALL ตั้งค่าเริ่มต้นชื่อผู้ทำพินัยกรรมจากข้อมูลส่วนตัวของ Owner
4. WHEN Will_Assistant ถามเรื่องการแบ่งทรัพย์สิน, THE Will_Assistant SHALL ถามทีละรายการทรัพย์สินที่ Owner บันทึกไว้ในแอพ
5. IF ผลรวม Allocation ของทรัพย์สินรายการหนึ่งไม่เท่ากับ 100, THEN THE Will_Assistant SHALL ไม่ไปคำถามถัดไปและแสดงผลรวมปัจจุบัน
6. IF Allocation ใดน้อยกว่าหรือเท่ากับ 0 หรือไม่ใช่ตัวเลข, THEN THE Will_Assistant SHALL แสดงข้อผิดพลาดที่ช่องนั้น
7. THE Will_Assistant SHALL ให้ Owner ย้อนกลับไปแก้คำตอบก่อนหน้าได้
8. WHEN Owner ยืนยันคำตอบทั้งหมด, THE Will_Assistant SHALL เรียก tool `legal.draft_will` และบันทึก Will_Draft หลัง Face_Verification ผ่านเท่านั้น
9. WHEN Will_Draft ถูกบันทึก, THE WANGJAI_App SHALL บันทึกลง Audit_Log และแจ้งเตือนผู้รับรู้ด้วยข้อความกลางตามกฎเดิม
10. THE Will_Assistant SHALL แสดงข้อความแนะนำให้ปรึกษาทนายความก่อนลงนาม

### Requirement 11: ตัวอย่างร่าง พิมพ์ และอัปโหลดฉบับลงนาม

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการพิมพ์ร่าง ไปเซ็นต่อหน้าพยาน แล้วเก็บรูปฉบับจริงไว้ในระบบ

#### Acceptance Criteria

1. THE Will_Preview SHALL แสดงลายน้ำ "ร่าง ไม่มีผลทางกฎหมาย" บนหน้าจอและในงานพิมพ์
2. THE Will_Preview SHALL แสดงข้อความว่าร่างจาก AI ไม่มีผลทางกฎหมายจนกว่าจะทำถูกแบบที่กฎหมายกำหนด
3. THE Will_Preview SHALL แสดงขั้นตอนหลังได้ร่าง ได้แก่ พิมพ์ เซ็นต่อหน้าพยาน 2 คนพร้อมกัน และอัปโหลดรูปฉบับลงนาม
4. THE Will_Preview SHALL แสดงคำเตือนว่าพยานและผู้เขียนพินัยกรรมไม่ควรเป็นผู้รับทรัพย์ตามพินัยกรรม
5. WHEN Owner กดพิมพ์ / บันทึกเป็น PDF, THE Will_Preview SHALL เปิดหน้าต่างพิมพ์ของเบราว์เซอร์โดยพิมพ์เฉพาะเนื้อหาร่าง
6. WHEN Owner อัปโหลดรูปพินัยกรรมฉบับลงนาม, THE WANGJAI_App SHALL เพิ่มเอกสารประเภท "พินัยกรรม" ในหมวดเอกสารสำคัญหลัง Face_Verification ผ่านเท่านั้น
7. THE WANGJAI_App SHALL ไม่สร้างไฟล์ PDF ที่ใช้ลงนามได้จริง

### Requirement 12: ตรวจความไม่สอดคล้องกับร่างพินัยกรรม

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการรู้เมื่อข้อมูลทรัพย์สินในแอพไม่ตรงกับร่างพินัยกรรม เพื่อแก้ให้ตรงกัน

#### Acceptance Criteria

1. WHILE มี Will_Draft, THE WANGJAI_App SHALL เทียบรายการทรัพย์สินใน Will_Draft กับทรัพย์สินปัจจุบันในแอพ
2. IF มีทรัพย์สินในแอพที่ไม่อยู่ใน Will_Draft, THEN THE WANGJAI_App SHALL แสดงคำเตือนพร้อมชื่อรายการนั้น
3. IF มีทรัพย์สินใน Will_Draft ที่ไม่อยู่ในแอพแล้ว, THEN THE WANGJAI_App SHALL แสดงคำเตือนพร้อมชื่อรายการนั้น
4. THE WANGJAI_App SHALL แสดงคำเตือนความไม่สอดคล้องในหน้า Will_Assistant และหน้าทรัพย์สินของ Owner
5. THE WANGJAI_App SHALL ให้ Owner เปิด Will_Assistant เพื่อแก้ร่างจากคำเตือนได้

### Requirement 13: ตรวจความถูกต้องของใบมรณบัตรเป็นเปอร์เซ็นต์

**User Story:** ในฐานะเจ้าหน้าที่ ฉันต้องการรู้ว่าข้อมูลบนใบมรณบัตรตรงกับเจ้าของบัญชีกี่เปอร์เซ็นต์ และช่องไหนไม่ตรง เพื่อตัดสินคำขอได้เร็วขึ้น

#### Acceptance Criteria

1. THE WANGJAI_App SHALL มี Death_Certificate_Sample 3 ไฟล์ ได้แก่ ข้อมูลตรงทุกช่อง, ชื่อและเลขบัตรไม่ตรง และมีร่องรอยการตัดต่อ ทุกไฟล์มีข้อความ "เอกสารสมมติ"
2. WHEN tool `identity.check_consistency` ได้รับชื่อไฟล์ที่เป็น Death_Certificate_Sample, THE MCP_Simulator SHALL เทียบเลขบัตร ชื่อ วันที่เสียชีวิต และข้อมูลนายทะเบียน กับเลขบัตรและชื่อของ Owner และวันที่เสียชีวิตที่ผู้ยื่นกรอก
3. THE MCP_Simulator SHALL คิด Match_Percent เป็นผลรวมน้ำหนักของช่องที่ตรง โดยเลขบัตร 40, ชื่อ 30, วันที่เสียชีวิต 20 และข้อมูลนายทะเบียนครบ 10
4. THE MCP_Simulator SHALL เทียบชื่อโดยไม่สนใจคำนำหน้าชื่อและช่องว่าง และเทียบเลขบัตรเฉพาะตัวเลข
5. THE MCP_Simulator SHALL กำหนด Risk_Level จาก Match_Percent เป็น ปกติ เมื่อ 90 ขึ้นไป, น่าสงสัย เมื่อ 60 ถึง 89 และ ไม่ผ่าน เมื่อต่ำกว่า 60
6. THE WANGJAI_App SHALL แสดงแต่ละช่องว่าตรงหรือไม่ตรง โดยแสดงเลขบัตรแบบปิดบางส่วน
7. IF ไฟล์ใบมรณบัตรไม่ใช่ Death_Certificate_Sample, THEN THE MCP_Simulator SHALL ตอบว่าอ่านเอกสารไม่ได้ และ THE WANGJAI_App SHALL แสดง "อ่านเอกสารไม่ได้ ต้องให้เจ้าหน้าที่ตรวจเอง" พร้อม Risk_Level น่าสงสัย
8. WHEN tool `document.check_tampering` ได้รับชื่อไฟล์ Death_Certificate_Sample ที่มีร่องรอยการตัดต่อ, THE MCP_Simulator SHALL ตอบคะแนนผ่านต่ำกว่า 60 พร้อมเหตุผล

### Requirement 14: การเทียบใบหน้าจริงบนเครื่อง

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการให้ระบบเทียบใบหน้าของฉันจริงโดยไม่ส่งข้อมูลออกนอกเครื่อง เพื่อความปลอดภัยและความเป็นส่วนตัว

#### Acceptance Criteria

1. THE Face_Engine SHALL โหลด model จาก `public/` ของแอพโดยไม่เรียก CDN หรือ network ภายนอก
2. WHEN การสแกนใบหน้าเริ่ม, THE Face_Engine SHALL เปิดกล้องหน้าและแสดงภาพสดในกรอบสแกน
3. THE Face_Engine SHALL ตรวจ liveness ด้วยการกะพริบตาและการหันศีรษะตามคำสั่งสุ่มก่อนสร้าง face descriptor
4. WHEN การสแกนจบหรือถูกยกเลิก, THE Face_Engine SHALL ปิดกล้องทุก track
5. WHEN มี Face_Template, THE WANGJAI_App SHALL เรียก tool `face.verify` ด้วยระยะห่างของ descriptor เพื่อได้ Face_Score
6. THE MCP_Simulator SHALL แปลงระยะห่างเป็น Face_Score ที่ลดลงเมื่อระยะห่างเพิ่มขึ้น และเท่ากับ 85 ที่ระยะห่าง 0.5
7. THE WANGJAI_App SHALL ตัดสินผ่านเมื่อ Face_Score ไม่น้อยกว่า Face_Threshold และ liveness ผ่าน โดยการตัดสินอยู่ในโค้ดของแอพ
8. THE WANGJAI_App SHALL ใช้ Face_Engine กับทุกจุดที่ Owner สแกนใบหน้า ได้แก่ การลงทะเบียน การเข้าสู่ระบบ การบันทึกข้อมูล และ Check_In
9. THE WANGJAI_App SHALL แสดง Face_Score และ Tool_Call_Inspector ของการเทียบใบหน้า
10. IF เบราว์เซอร์ไม่อนุญาตกล้อง ไม่ใช่ https หรือ localhost หรือโหลด model ไม่ได้, THEN THE WANGJAI_App SHALL ใช้ Simulated_Face_Mode พร้อมแจ้งเหตุผล
11. WHERE ชุดทดสอบกำหนด override ผลใบหน้าใน `sim-store`, THE WANGJAI_App SHALL ใช้ Simulated_Face_Mode ตามค่า override
12. THE Face_Engine SHALL ไม่บันทึกภาพจากกล้องในทุกกรณี

### Requirement 15: บันทึก Face_Template บนเครื่อง

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการให้ระบบจำใบหน้าของฉันไว้ตั้งแต่ยืนยันครั้งแรก และลบได้เมื่อต้องการ

#### Acceptance Criteria

1. WHEN Owner สแกนใบหน้าผ่าน liveness ครั้งแรกและยังไม่มี Face_Template, THE WANGJAI_App SHALL ขอความยินยอมก่อนบันทึก Face_Template
2. WHEN Owner ยินยอม, THE WANGJAI_App SHALL บันทึก Face_Template ใน IndexedDB โดยเข้ารหัสด้วย AES-GCM และ key ที่ดึงออกมาไม่ได้
3. IF Owner ไม่ยินยอม, THEN THE WANGJAI_App SHALL ไม่บันทึก Face_Template และใช้ Simulated_Face_Mode ในการสแกนครั้งต่อไป
4. THE WANGJAI_App SHALL ไม่ส่ง Face_Template ออกนอกเครื่อง และไม่ใช้ database
5. THE WANGJAI_App SHALL แสดงสถานะว่ามี Face_Template บนเครื่องนี้หรือไม่ และปุ่มลบ
6. WHEN Owner ลบ Face_Template หรือกดรีเซ็ตเดโม, THE WANGJAI_App SHALL ลบ Face_Template และ key ออกจาก IndexedDB
7. WHEN Face_Template ถูกบันทึกหรือลบ, THE WANGJAI_App SHALL บันทึกเหตุการณ์ลง Audit_Log โดยไม่ใส่ค่า descriptor

### Requirement 16: เข้าสู่ระบบด้วยใบหน้า

**User Story:** ในฐานะเจ้าของบัญชี ฉันต้องการเข้าสู่ระบบด้วยการสแกนหน้า เพื่อไม่ต้องจำรหัส และยังมี PIN สำรอง

#### Acceptance Criteria

1. WHILE มี Face_Template บนเครื่อง, THE WANGJAI_App SHALL แสดงการเข้าสู่ระบบด้วยใบหน้าเป็นวิธีหลัก และปุ่ม "ใช้ PIN แทน"
2. WHEN Face_Score ไม่น้อยกว่า Face_Threshold และ liveness ผ่าน, THE WANGJAI_App SHALL ให้ Owner เข้าสู่ระบบ
3. IF การเข้าสู่ระบบด้วยใบหน้าไม่ผ่าน, THEN THE WANGJAI_App SHALL แสดง Face_Score และจำนวนครั้งที่เหลือ
4. IF การเข้าสู่ระบบด้วยใบหน้าไม่ผ่านครบ 3 ครั้ง, THEN THE WANGJAI_App SHALL ปิดการสแกนใบหน้าและให้ใช้ PIN หรือ OTP แทน
5. WHILE ไม่มี Face_Template บนเครื่อง, THE WANGJAI_App SHALL ให้เข้าสู่ระบบด้วย PIN และเสนอให้ลงทะเบียนใบหน้าหลังเข้าสู่ระบบ
6. WHEN มีการเข้าสู่ระบบ, THE WANGJAI_App SHALL บันทึกวิธีและผลลง Audit_Log
