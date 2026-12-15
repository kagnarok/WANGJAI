export const title = 'ความทรงจำสุดท้าย: ข้อความ/วิดีโอถึงผู้รับรู้หลังปลดล็อก (5.2.12, 5.2.15)';

export const tests = [
  {
    id: 'LM-01',
    req: '5.2.15',
    title: 'ก่อนอนุมัติ: ความทรงจำสุดท้ายล็อก และไม่แสดงเนื้อหาข้อความในหมวดเรื่องราว',
    run: async (page, h) => {
      const c1 = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', c1);
      h.eq((await h.sim('lastMessages', c1)).length, 0, 'no messages before approval');
      await h.go('/contact/memories');
      await h.see('ล็อกไว้จนกว่าคำขอจะได้รับอนุมัติ');
      await h.notSee('ขอบคุณที่ดูแลกันมาทุกวัน');
      await h.go('/contact/data/legacy');
      await h.see('ขอบคุณที่อยู่ข้างกันมาตลอด');
      await h.notSee('ขอบคุณที่ดูแลกันมาทุกวัน');
    },
  },
  {
    id: 'LM-02',
    req: '5.2.15',
    title: 'หลังอนุมัติ: ผู้รับเห็นเฉพาะข้อความถึงตัวเอง เปิดอ่านแล้วบันทึก Audit',
    run: async (page, h) => {
      const c1 = await h.contactId('คุณสมใจ ใจดี');
      const c2 = await h.contactId('คุณสมชาย ใจดี');
      await h.sim('pairContact', c1);
      await h.sim('pairContact', c2);
      await h.sim('decideRequest', await h.sim('createRequest', c1), 'Approved', 'ทดสอบ');
      h.ok((await h.sim('inbox', c1))[0].msg.includes('ฝากความทรงจำสุดท้ายถึงคุณ 1 ข้อความ'), 'inbox notice');
      await h.go('/contact');
      await h.click('ความทรงจำสุดท้าย');
      await h.waitPath('/contact/memories');
      await h.see('ถึง คุณสมใจ คู่ชีวิตของฉัน');
      await h.notSee('สมชาย ลูกรัก');
      await h.notSee('ขอบคุณที่ดูแลกันมาทุกวัน');
      await h.click('เปิดอ่านข้อความ');
      await h.see('ขอบคุณที่ดูแลกันมาทุกวัน');
      await h.see('ไม่มีไฟล์จริงในเดโม');
      h.ok((await h.lastAudit('access')).includes('เปิดความทรงจำสุดท้าย “ถึง คุณสมใจ คู่ชีวิตของฉัน”'), 'audit');
    },
  },
  {
    id: 'LM-03',
    req: '5.2.12',
    title: 'ข้อความ "ครบ 1 ปีหลังเสียชีวิต" ยังไม่เปิดจนกว่าจะถึงวัน',
    run: async (page, h) => {
      const c1 = await h.contactId('คุณสมใจ ใจดี');
      const c2 = await h.contactId('คุณสมชาย ใจดี');
      await h.sim('pairContact', c1);
      await h.sim('pairContact', c2);
      await h.sim('decideRequest', await h.sim('createRequest', c1), 'Approved', 'ทดสอบ');
      let [m] = await h.sim('lastMessages', c2);
      h.eq(m.isOpen, false, 'closed right after approval');
      h.ok(new Date(m.opensAt).getTime() - Date.now() > 360 * 864e5, 'opens about a year later');
      await h.sim('advanceClock', 366);
      [m] = await h.sim('lastMessages', c2);
      h.eq(m.isOpen, true, 'open after a year');
    },
  },
  {
    id: 'LM-04',
    req: '5.2.15',
    title: 'เจ้าของแนบวิดีโอ ผู้รับเปิดดูวิดีโอได้จริงหลังอนุมัติ',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/my-life/legacy');
      await page
        .locator('input[type=file][accept*=video]')
        .first()
        .setInputFiles(h.file('resources/test-documents/last-message.webm'));
      await page.locator('video.media').first().waitFor({ state: 'visible' });
      await h.click('บันทึก', true);
      await h.face('pass');
      await h.wait(1800);
      const c1 = await h.contactId('คุณสมใจ ใจดี');
      await h.sim('pairContact', c1);
      await h.sim('decideRequest', await h.sim('createRequest', c1), 'Approved', 'ทดสอบ');
      await h.go('/contact/memories');
      await h.click('เปิดอ่านข้อความ');
      const video = page.locator('video.media').first();
      await video.waitFor({ state: 'visible' });
      await page.waitForFunction(() => (document.querySelector('video.media')?.readyState || 0) >= 1, null, {
        timeout: 8000,
      });
      h.ok((await video.getAttribute('src')).startsWith('blob:'), 'plays the uploaded file');
    },
  },
];
