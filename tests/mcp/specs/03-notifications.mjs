export const title = 'แจ้งเตือน Push + SMS (FR-NOTI, NFR-NOTI-01, กฎข้อ 5)';

export const tests = [
  {
    id: 'NT-01',
    req: 'FR-NOTI-01, FR-NOTI-02',
    title: 'บันทึกแล้วส่ง Push และ SMS ถึงผู้รับรู้ active ทุกคน',
    run: async (page, h) => {
      await h.savePersonal();
      const n = (await h.sim('outbox'))[0];
      const active = (await h.sim('contacts')).filter((c) => c.status === 'active');
      const expected = active.reduce((sum, c) => sum + c.channels.length, 0);
      h.eq(n.deliveries.length, expected, 'one delivery per contact per consented channel');
      h.ok(n.deliveries.every((d) => d.status === 'Sent'), 'all deliveries should be Sent');
      h.eq([...new Set(n.deliveries.map((d) => d.ch))].sort(), ['Push Notification', 'SMS'], 'both channels used');
      return n.deliveries.map((d) => `${d.name}:${d.ch}`).join(', ');
    },
  },
  {
    id: 'NT-02',
    req: 'NFR-NOTI-01',
    title: 'SMS ส่งไม่สำเร็จ แสดง Failed และกดส่งใหม่สำเร็จ',
    run: async (page, h) => {
      await h.sim('failNextSms', true);
      await h.savePersonal();
      let n = (await h.sim('outbox'))[0];
      const failed = n.deliveries.filter((d) => d.status === 'Failed');
      h.eq(failed.length, 1, 'exactly one failed SMS');
      h.eq(failed[0].ch, 'SMS', 'failed channel');
      h.ok((await h.audit('noti')).some((a) => a.act.includes('ไม่สำเร็จ (Failed)')), 'audit should record the failure');
      await h.go('/owner/notifications');
      await h.click('ส่งใหม่');
      await h.wait(1700);
      n = (await h.sim('outbox'))[0];
      const retried = n.deliveries.find((d) => d.tries === 2);
      h.ok(retried && retried.status === 'Sent', 'retried delivery should be Sent with tries = 2');
    },
  },
  {
    id: 'NT-03',
    req: 'กฎข้อ 5',
    title: 'ข้อความแจ้งเตือนไม่เปิดเผยข้อมูลที่แก้ไข เลขบัตร หรือเบอร์โทร',
    run: async (page, h) => {
      const marker = ' ข้อมูลลับทดสอบ';
      await h.savePersonal(marker);
      const inbox = await h.sim('inbox');
      const msgs = Object.values(inbox).flat().map((m) => m.msg);
      h.ok(msgs.length > 0, 'contacts should receive messages');
      for (const m of msgs) {
        h.ok(!m.includes(marker.trim()), `message leaks edited value: ${m}`);
        h.ok(!/\d{13}|\d-\d{4}-\d{5}-\d{2}-\d/.test(m), `message leaks an ID number: ${m}`);
        h.ok(!/0\d{8,9}/.test(m.replace(/[\s-]/g, '')), `message leaks a phone number: ${m}`);
      }
      return msgs[0];
    },
  },
];
