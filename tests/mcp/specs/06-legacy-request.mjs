export const title = 'ใบมรณบัตรและการตรวจของ Admin (CHANGES.md ข้อ 3, กฎข้อ 7)';

export const tests = [
  {
    id: 'LG-01',
    req: 'CHANGES §3 ขั้น 1',
    title: 'ยื่นคำขอโดยไม่แนบเอกสาร ระบบไม่สร้างคำขอ',
    run: async (page, h) => {
      await h.sim('pairContact', await h.contactId('คุณสมใจ ใจดี'));
      await h.go('/contact/request');
      await h.click('ส่งคำขอตรวจสอบ');
      await h.see('จำเป็นต้องแนบ/กรอก');
      h.eq((await h.sim('requests')).length, 0, 'no request');
    },
  },
  {
    id: 'LG-02',
    req: 'CHANGES §3 ขั้น 1–2, กฎข้อ 7',
    title: 'ยื่นใบมรณบัตรครบ: สร้างคำขอ Pending Review และยังไม่ปลดล็อก',
    run: async (page, h) => {
      await h.sim('pairContact', await h.contactId('คุณสมใจ ใจดี'));
      await h.go('/contact/request');
      await page.getByLabel('วันที่เสียชีวิต').fill('2026-12-01');
      const files = page.locator('input[type=file]');
      await files.nth(0).setInputFiles(h.file('resources/test-documents/01-insurance-policy.png'));
      await files.nth(1).setInputFiles(h.file('resources/test-documents/02-bank-passbook.png'));
      await files.nth(2).setInputFiles(h.file('resources/test-documents/04-land-title-deed.png'));
      await h.click('ส่งคำขอตรวจสอบ');
      await h.wait(1700);
      const r = (await h.sim('requests'))[0];
      h.ok(r, 'request created');
      h.eq(r.status, 'Pending Review', 'status');
      h.eq(r.files.length, 3, 'three files');
      h.eq((await h.sim('state')).legacyUnlocked, false, 'submitting must not unlock');
      await h.go('/contact/data/assets');
      await h.see('ไม่มีสิทธิ์เข้าถึงหมวดนี้');
    },
  },
  {
    id: 'LG-03',
    req: 'CHANGES §3 ขั้น 3–5',
    title: 'Admin อนุมัติได้เมื่อติ๊กครบ 3 ข้อ แล้วปลดล็อกและแจ้งผู้รับรู้',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', id);
      const rid = await h.sim('createRequest', id);
      await h.go(`/admin/requests/review?id=${encodeURIComponent(rid)}`);
      const approve = page.getByRole('button', { name: 'อนุมัติ', exact: true }).first();
      h.ok(await approve.isDisabled(), 'approve must be disabled before the checklist');
      h.eq(await h.tickAll(), 3, 'checklist items');
      await approve.click();
      await page.getByRole('button', { name: 'อนุมัติ', exact: true }).last().click();
      await h.wait(500);
      h.eq((await h.sim('requests'))[0].status, 'Approved', 'status');
      h.eq((await h.sim('state')).legacyUnlocked, true, 'assets unlocked');
      const inbox = await h.sim('inbox', id);
      h.ok(inbox.some((m) => m.msg.includes('ได้รับการอนุมัติ')), 'contact should be told');
      h.ok((await h.lastAudit('noti')).includes('แจ้งผลคำขอ'), 'audit should record the notice');
    },
  },
  {
    id: 'LG-04',
    req: 'FR-LEGACY (Need More Information)',
    title: 'Admin ขอข้อมูลเพิ่ม (ต้องมีเหตุผล) ผู้รับรู้ส่งเอกสารเพิ่มแล้วกลับเป็น Pending Review',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', id);
      const rid = await h.sim('createRequest', id);
      await h.go(`/admin/requests/review?id=${encodeURIComponent(rid)}`);
      await h.click('ขอข้อมูลเพิ่มเติม');
      await h.see('กรุณาระบุเหตุผล');
      h.eq((await h.sim('requests'))[0].status, 'Pending Review', 'status unchanged without reason');
      await page.locator('textarea').fill('ขอสำเนาทะเบียนบ้าน');
      await h.click('ขอข้อมูลเพิ่มเติม');
      await h.wait(400);
      h.eq((await h.sim('requests'))[0].status, 'Need More Information', 'status');
      await h.go('/contact/request');
      await page.locator('input[type=file]').first().setInputFiles(h.file('resources/test-documents/05-investment-statement.png'));
      await page.getByRole('button', { name: 'ส่งเอกสารเพิ่มเติม' }).click();
      await h.wait(400);
      const r = (await h.sim('requests'))[0];
      h.eq(r.status, 'Pending Review', 'back to review');
      h.eq(r.files.length, 4, 'extra file attached');
    },
  },
  {
    id: 'LG-05',
    req: 'FR-LEGACY (Rejected)',
    title: 'Admin ปฏิเสธ: ไม่ปลดล็อก และผู้รับรู้ยื่นใหม่ได้',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', id);
      const rid = await h.sim('createRequest', id);
      await h.go(`/admin/requests/review?id=${encodeURIComponent(rid)}`);
      await page.locator('textarea').fill('เอกสารไม่ชัดเจน');
      await page.getByRole('button', { name: 'ปฏิเสธ', exact: true }).first().click();
      await page.getByRole('button', { name: 'ปฏิเสธ', exact: true }).last().click();
      await h.wait(400);
      h.eq((await h.sim('requests'))[0].status, 'Rejected', 'status');
      h.eq((await h.sim('state')).legacyUnlocked, false, 'must stay locked');
      await h.go('/contact');
      await h.see('คำขอก่อนหน้าถูกปฏิเสธ');
      await h.see('อัปโหลดใบมรณะบัตร');
    },
  },
];
