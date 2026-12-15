// Seed contacts: คุณสมใจ ใจดี (บัตรประชาชน 3-1001-00012-34-5) and คุณสมชาย ใจดี (Passport AA1234567).
export const title = 'ผู้รับรู้และ ID Mapping (FR-CONTACT-07..10)';

export const tests = [
  {
    id: 'CT-01',
    req: 'FR-CONTACT-08',
    title: 'เพิ่มผู้รับรู้: เลขบัตรประชาชนไม่ครบ 13 หลักถูกปฏิเสธ',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/contacts/new');
      await page.getByLabel('ชื่อ-นามสกุล').fill('ทดสอบ ผู้รับรู้');
      await page.getByLabel('ความสัมพันธ์').selectOption('เพื่อน');
      await page.getByLabel('เลขบัตรประชาชน / เลข Passport').fill('12345');
      await page.getByLabel('เบอร์โทรศัพท์').fill('0812345678');
      await h.click('บันทึก', true);
      await h.see('เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก');
      await h.notSee('เริ่มสแกนใบหน้า');
    },
  },
  {
    id: 'CT-02',
    req: 'FR-CONTACT-08',
    title: 'เพิ่มผู้รับรู้: Passport ผิดรูปแบบถูกปฏิเสธ',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/contacts/new');
      await page.getByLabel('ชื่อ-นามสกุล').fill('ทดสอบ ผู้รับรู้');
      await page.getByLabel('ความสัมพันธ์').selectOption('เพื่อน');
      await page.getByRole('radio', { name: 'Passport' }).click();
      await page.getByLabel('เลขบัตรประชาชน / เลข Passport').fill('AB1');
      await page.getByLabel('เบอร์โทรศัพท์').fill('0812345678');
      await h.click('บันทึก', true);
      await h.see('เลข Passport ต้องเป็นตัวอักษร/ตัวเลข 6–9 ตัว');
    },
  },
  {
    id: 'CT-03',
    req: 'FR-CONTACT-08',
    title: 'เพิ่มผู้รับรู้: เลขซ้ำกับผู้รับรู้ active คนอื่นถูกปฏิเสธ',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/contacts/new');
      await page.getByLabel('ชื่อ-นามสกุล').fill('ทดสอบ ผู้รับรู้');
      await page.getByLabel('ความสัมพันธ์').selectOption('เพื่อน');
      await page.getByLabel('เลขบัตรประชาชน / เลข Passport').fill('3100100012345');
      await page.getByLabel('เบอร์โทรศัพท์').fill('0812345678');
      await h.click('บันทึก', true);
      await h.see('เลขนี้ถูกใช้กับผู้รับรู้คนอื่นแล้ว');
    },
  },
  {
    id: 'CT-04',
    req: 'FR-CONTACT-07, FR-CONTACT-03 (ตัดออก)',
    title: 'เพิ่มผู้รับรู้ถูกต้อง: สถานะ active ยังไม่จับคู่ และไม่ส่ง SMS เชิญ',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/contacts/new');
      await page.getByLabel('ชื่อ-นามสกุล').fill('ทดสอบ ผู้รับรู้');
      await page.getByLabel('ความสัมพันธ์').selectOption('เพื่อน');
      await page.getByLabel('เลขบัตรประชาชน / เลข Passport').fill('1103700012346');
      await page.getByLabel('เบอร์โทรศัพท์').fill('0812345678');
      await h.click('บันทึก', true);
      await h.face('pass');
      await h.wait(1800);
      const c = (await h.sim('contacts')).find((x) => x.name === 'ทดสอบ ผู้รับรู้');
      h.ok(c, 'contact should be added');
      h.eq(c.status, 'active', 'status');
      h.eq(c.paired, null, 'not paired yet');
      const inbox = (await h.sim('inbox', c.id)) || [];
      h.ok(!inbox.some((m) => /เชิญ/.test(m.msg)), 'no invitation message (FR-CONTACT-03 removed)');
      return `${c.name} ${c.idNo}`;
    },
  },
  {
    id: 'CT-05',
    req: 'FR-CONTACT-09',
    title: 'จับคู่: เลขผิดหรือประเภทเอกสารผิด ไม่พบบัญชี',
    run: async (page, h) => {
      await h.go('/contact');
      await page.getByLabel('เลขบัตรประชาชน 13 หลัก').fill('1111111111111');
      await h.click('ค้นหาบัญชีที่เชื่อมโยง');
      await h.see('ไม่พบบัญชีที่เชื่อมโยงกับเลขนี้');
      await page.getByRole('radio', { name: 'Passport' }).click();
      await page.getByLabel('เลข Passport').fill('3-1001-00012-34-5');
      await h.click('ค้นหาบัญชีที่เชื่อมโยง');
      await h.see('ไม่พบบัญชีที่เชื่อมโยงกับเลขนี้');
      h.ok((await h.lastAudit('access')).includes('ไม่พบการเชื่อมโยง'), 'audit should record the failed lookup');
    },
  },
  {
    id: 'CT-06',
    req: 'FR-CONTACT-09',
    title: 'จับคู่ด้วยบัตรประชาชน: OTP ผิดไม่ผ่าน OTP ถูกจับคู่สำเร็จ',
    run: async (page, h) => {
      await h.go('/contact');
      await page.getByLabel('เลขบัตรประชาชน 13 หลัก').fill('3-1001-00012-34-5');
      await h.click('ค้นหาบัญชีที่เชื่อมโยง');
      await h.see('พบบัญชีที่เชื่อมโยงกับคุณ');
      await h.digits('ตัวเลข OTP', '000000');
      await h.click('ยืนยันและจับคู่กับ Owner ID');
      await h.see('รหัส OTP ไม่ถูกต้อง');
      await h.digits('ตัวเลข OTP', await h.sim('otp'));
      await h.click('ยืนยันและจับคู่กับ Owner ID');
      await h.see('จับคู่ Owner ID แล้ว');
      const c = (await h.sim('contacts')).find((x) => x.name === 'คุณสมใจ ใจดี');
      h.ok(c.paired, 'contact should be paired');
    },
  },
  {
    id: 'CT-07',
    req: 'FR-CONTACT-07, FR-CONTACT-09',
    title: 'จับคู่ด้วย Passport สำเร็จ',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมชาย ใจดี');
      await h.go('/contact');
      await page.getByLabel('เข้าใช้ในฐานะผู้รับรู้').selectOption(id);
      await h.waitPath('/contact');
      await h.wait(400);
      await page.getByRole('radio', { name: 'Passport' }).click();
      await page.getByLabel('เลข Passport').fill('AA1234567');
      await h.click('ค้นหาบัญชีที่เชื่อมโยง');
      await h.see('พบบัญชีที่เชื่อมโยงกับคุณ');
      await h.digits('ตัวเลข OTP', await h.sim('otp'));
      await h.click('ยืนยันและจับคู่กับ Owner ID');
      await h.see('จับคู่ Owner ID แล้ว');
    },
  },
  {
    id: 'CT-08',
    req: 'FR-CONTACT-10',
    title: 'เจ้าของเปลี่ยนเลขเอกสารของผู้รับรู้ การจับคู่เดิมสิ้นสุด',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', id);
      await h.sim('signIn');
      await h.go(`/owner/contacts/edit?id=${encodeURIComponent(id)}`);
      await page.getByLabel('เลขบัตรประชาชน / เลข Passport').fill('1103700012346');
      await h.click('บันทึก', true);
      await h.face('pass');
      await h.wait(600);
      const c = (await h.sim('contacts')).find((x) => x.id === id);
      h.eq(c.paired, null, 'pairing should be reset');
      h.ok((await h.lastAudit('contact')).includes('ต้องจับคู่ใหม่'), 'audit should record the reset');
    },
  },
  {
    id: 'CT-09',
    req: 'FR-CONTACT-04 (active/Revoked), FR-NOTI-01',
    title: 'เพิกถอนผู้รับรู้: สถานะ Revoked ไม่ได้รับแจ้งเตือน และเข้าใช้ไม่ได้',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('signIn');
      await h.go('/owner/contacts');
      await h.click('เพิกถอน', true);
      await h.click('ยืนยันการเพิกถอน');
      await h.face('pass');
      const c = (await h.sim('contacts')).find((x) => x.id === id);
      h.eq(c.status, 'revoked', 'status');
      await h.savePersonal();
      const n = (await h.sim('outbox'))[0];
      h.ok(!n.deliveries.some((d) => d.cid === id), 'revoked contact must not be notified');
      await h.go('/contact');
      await h.see('สิทธิ์ผู้รับรู้ของคุณถูกเพิกถอนแล้ว');
    },
  },
];
