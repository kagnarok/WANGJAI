export const title = 'สิทธิ์การเข้าถึงของผู้รับรู้ (CHANGES.md ข้อ 3, AC-08)';

export const tests = [
  {
    id: 'AR-01',
    req: 'CHANGES §3',
    title: 'ยังไม่จับคู่: เปิดข้อมูลหมวดใดก็ไม่ได้',
    run: async (page, h) => {
      await h.go('/contact/data/personal');
      await h.see('ไม่มีสิทธิ์เข้าถึงหมวดนี้');
    },
  },
  {
    id: 'AR-02',
    req: 'CHANGES §3',
    title: 'จับคู่แล้ว: เห็นข้อมูลส่วนตัว สุขภาพ ความประสงค์ แต่สินทรัพย์ล็อก',
    run: async (page, h) => {
      await h.sim('pairContact', await h.contactId('คุณสมใจ ใจดี'));
      await h.go('/contact');
      for (const name of ['ข้อมูลส่วนตัว', 'ประวัติสุขภาพ', 'ความประสงค์ด้านการรักษา'])
        h.ok(await page.getByRole('button', { name }).first().isVisible(), `${name} should be open`);
      await h.see('ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ');
      h.eq(await page.getByRole('button', { name: 'ทรัพย์สินและภาระผูกพัน' }).count(), 0, 'assets must not be clickable');
      await h.go('/contact/data/assets');
      await h.see('ไม่มีสิทธิ์เข้าถึงหมวดนี้');
    },
  },
  {
    id: 'AR-03',
    req: 'CHANGES §3, AC-08',
    title: 'เปิดดูหมวดข้อมูล ระบบบันทึก Audit Log',
    run: async (page, h) => {
      await h.sim('pairContact', await h.contactId('คุณสมใจ ใจดี'));
      await h.go('/contact');
      await page.getByRole('button', { name: 'ประวัติสุขภาพ' }).first().click();
      await h.waitPath('/contact/data/health');
      await h.notSee('ไม่มีสิทธิ์เข้าถึงหมวดนี้');
      h.ok((await h.lastAudit('access')).includes('เปิดดูข้อมูลหมวด “ประวัติสุขภาพ”'), 'audit should record the view');
    },
  },
  {
    id: 'AR-04',
    req: 'CHANGES §3, §5',
    title: 'เอกสารทางการเงินถูกซ่อนก่อนอนุมัติ',
    run: async (page, h) => {
      await h.sim('pairContact', await h.contactId('คุณสมใจ ใจดี'));
      await h.go('/contact/data/docs');
      await h.see('ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ');
      await h.notSee('เอกสารประกันชีวิต');
    },
  },
  {
    id: 'AR-05',
    req: 'CHANGES §3',
    title: 'หลัง Admin อนุมัติ: เปิดสินทรัพย์และเอกสารทางการเงินได้',
    run: async (page, h) => {
      const id = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', id);
      const rid = await h.sim('createRequest', id);
      await h.sim('decideRequest', rid, 'Approved', 'ทดสอบ');
      await h.go('/contact/data/assets');
      await h.notSee('ไม่มีสิทธิ์เข้าถึงหมวดนี้');
      await h.see('บัญชีธนาคาร');
      await h.go('/contact/data/docs');
      await h.see('เอกสารประกันชีวิต');
    },
  },
  {
    id: 'AR-06',
    req: 'CHANGES §3 ("ที่อนุญาต")',
    title: 'เจ้าของปิดสิทธิ์หมวดสุขภาพ ผู้รับรู้เปิดไม่ได้',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/disclosure');
      await page.getByRole('switch', { name: 'ประวัติสุขภาพ' }).click();
      await h.click('บันทึก', true);
      await h.face('pass');
      await h.wait(600);
      await h.sim('pairContact', await h.contactId('คุณสมใจ ใจดี'));
      await h.go('/contact');
      await h.see('เจ้าของไม่ได้อนุญาตให้เข้าถึง');
      await h.go('/contact/data/health');
      await h.see('ไม่มีสิทธิ์เข้าถึงหมวดนี้');
    },
  },
];
