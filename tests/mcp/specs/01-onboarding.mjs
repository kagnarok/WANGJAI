// Each `run(page, h)` is serialised and executed inside the Playwright MCP server.
// It must only use `page`, `h` (see lib/helpers.mjs) and literals. Throw to fail; return a string for detail.
export const title = 'สมัครและยืนยันตัวตน (FR-AUTH, FR-SEC-01)';

export const tests = [
  {
    id: 'ON-01',
    req: 'FR-AUTH-01',
    title: 'สมัคร: ไม่กรอกข้อมูลแล้วกดถัดไป ระบบไม่ให้ไปต่อ กรอกครบแล้วไปหน้าสแกนบัตร',
    run: async (page, h) => {
      await h.go('/owner/register');
      // The demo seed pre-fills the profile, so clear it to test validation.
      for (const label of ['ชื่อ-นามสกุล', 'เบอร์โทรศัพท์มือถือ', 'อีเมล']) await page.getByLabel(label).fill('');
      await h.click('ถัดไป', true);
      await h.wait(300);
      h.eq(h.path(), '/owner/register', 'should stay on the form');
      const errors = await page.locator('.fld.err').count();
      h.eq(errors, 4, 'errors on name, phone, email and consent');
      await page.getByLabel('ชื่อ-นามสกุล').fill('ทดสอบ ระบบ');
      await page.getByLabel('เบอร์โทรศัพท์มือถือ').fill('0812345678');
      await page.getByLabel('อีเมล').fill('test@example.com');
      await page.getByRole('checkbox', { name: 'ยอมรับข้อกำหนดการใช้งาน' }).click();
      await page.getByRole('checkbox', { name: 'ยินยอมให้เก็บและใช้ข้อมูลส่วนบุคคล' }).click();
      await h.click('ถัดไป', true);
      await h.waitPath('/owner/register/id-card');
      return `validation errors: ${errors}`;
    },
  },
  {
    id: 'ON-02',
    req: 'FR-AUTH-03',
    title: 'DOPA ผ่าน แสดงผลสำเร็จและบันทึก Audit Log',
    run: async (page, h) => {
      await h.go('/owner/register/dopa');
      await h.see('ตรวจสอบข้อมูลสำเร็จ', 4000);
      h.ok((await h.lastAudit('auth')).includes('DOPA — ผ่าน'), 'audit should record DOPA pass');
      await h.click('ถัดไป', true);
      await h.waitPath('/owner/register/otp');
    },
  },
  {
    id: 'ON-03',
    req: 'FR-AUTH-03',
    title: 'DOPA ไม่ผ่าน แสดงข้อมูลไม่ตรง และตรวจอีกครั้งได้',
    run: async (page, h) => {
      await h.sim('setDopa', 'fail');
      await h.go('/owner/register/dopa');
      await h.see('ข้อมูลไม่ตรงกับฐานข้อมูล', 4000);
      h.ok((await h.lastAudit('auth')).includes('DOPA — ไม่ผ่าน'), 'audit should record DOPA fail');
      await h.notSee('ถัดไป');
      await h.sim('setDopa', null);
      await h.click('ตรวจสอบอีกครั้ง');
      await h.see('ตรวจสอบข้อมูลสำเร็จ', 4000);
    },
  },
  {
    id: 'ON-04',
    req: 'FR-AUTH-04',
    title: 'OTP ผิดแสดงข้อผิดพลาด OTP ถูกไปหน้าตั้ง PIN',
    run: async (page, h) => {
      await h.go('/owner/register/otp');
      await h.digits('ตัวเลข OTP', '000000');
      await h.click('ถัดไป', true);
      await h.see('รหัส OTP ไม่ถูกต้อง');
      h.eq(h.path(), '/owner/register/otp', 'wrong OTP must not continue');
      await h.digits('ตัวเลข OTP', await h.sim('otp'));
      await h.click('ถัดไป', true);
      await h.waitPath('/owner/register/pin');
    },
  },
  {
    id: 'ON-05',
    req: 'FR-AUTH-05',
    title: 'PIN: ห้ามเลขซ้ำ/เลขเรียง และต้องยืนยันตรงกัน',
    run: async (page, h) => {
      await h.go('/owner/register/pin');
      const create = h.btn('สร้างบัญชี');
      for (const weak of ['111111', '123456', '987654']) {
        await h.digits('PIN', weak);
        await h.digits('ยืนยัน PIN', weak);
        h.ok(await create.isDisabled(), `weak PIN ${weak} must be rejected`);
      }
      await h.digits('PIN', '482916');
      await h.digits('ยืนยัน PIN', '482917');
      h.ok(await create.isDisabled(), 'mismatched PIN must be rejected');
      await h.digits('ยืนยัน PIN', '482916');
      h.ok(await create.isEnabled(), 'valid PIN should enable the button');
      await create.click();
      await h.waitPath('/owner/register/face');
      h.ok((await h.lastAudit('auth')).includes('ตั้งรหัส PIN'), 'audit should record PIN set');
    },
  },
  {
    id: 'ON-06',
    req: 'FR-SEC-01',
    title: 'ลงทะเบียนใบหน้าไม่ผ่าน ลองใหม่แล้วผ่าน ไปหน้าลงทะเบียนสำเร็จ',
    run: async (page, h) => {
      await h.sim('setFaceEnroll', 'fail');
      await h.go('/owner/register/face');
      await h.click('สแกนใบหน้า');
      await h.see('ลงทะเบียนใบหน้าไม่สำเร็จ', 4000);
      h.ok((await h.lastAudit('auth')).includes('ไม่สำเร็จ'), 'audit should record enrollment fail');
      await h.sim('setFaceEnroll', 'pass');
      await h.click('ลองอีกครั้ง');
      await h.waitPath('/owner/register/done', 5000);
      await h.see('ลงทะเบียนสำเร็จ');
      h.ok((await h.lastAudit('auth')).includes('Face Enrollment') , 'audit should record enrollment pass');
    },
  },
  {
    id: 'ON-07',
    req: 'Demo',
    title: 'ข้ามไปใช้บัญชีตัวอย่าง เข้าสู่หน้าหลักเจ้าของบัญชี',
    run: async (page, h) => {
      await h.go('/owner/welcome');
      await h.click('ข้ามไปใช้บัญชีตัวอย่าง');
      await h.waitPath('/owner');
      h.eq((await h.sim('state')).onboarded, true, 'owner should be signed in');
    },
  },
];
