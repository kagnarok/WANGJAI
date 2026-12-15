export const title = 'AI สกัดข้อมูลจากเอกสาร แบบจำลอง (ai-features.md ฟีเจอร์ 1)';

export const tests = [
  {
    id: 'AI-01',
    req: 'AI-1, human-in-the-loop',
    title: 'สแกนกรมธรรม์ตัวอย่าง แสดงป้ายจำลอง และบันทึกหลังผ่าน Face',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/assets/scan');
      await page.getByLabel('ไฟล์ตัวอย่าง').selectOption('01-insurance-policy.png');
      await h.click('สแกน', true);
      await h.see('ผลจำลอง (Demo)', 5000);
      await h.click('ยืนยันและบันทึก');
      const dup = await h.visible('กรุณาเลือกว่าจะแทนที่หรือข้าม');
      if (dup) {
        await page.getByRole('radio', { name: 'แทนที่รายการเดิม' }).first().click();
        await h.click('ยืนยันและบันทึก');
      }
      await h.face('pass');
      await h.wait(400);
      const act = (await h.audit('edit'))[0]?.act || '';
      h.ok(act.includes('บันทึกทรัพย์สินจากเอกสาร “01-insurance-policy.png”'), `audit: ${act}`);
      return act;
    },
  },
  {
    id: 'AI-02',
    req: 'AI-1, ห้ามเก็บ PIN/Password/CVV/OTP',
    title: 'รูปสมุดบัญชีที่มี PIN: เตือนว่าพบรหัสลับและไม่สกัด',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/assets/scan');
      await page.getByLabel('ไฟล์ตัวอย่าง').selectOption('06-bank-passbook-photo-with-pin.jpg');
      await h.click('สแกน', true);
      await h.see('พบรหัสลับ', 5000);
      const values = await page.locator('input, textarea').evaluateAll((els) => els.map((e) => e.value));
      h.ok(!values.some((v) => /^\d{4,6}$/.test(v)), 'no PIN-like value should be filled in');
    },
  },
  {
    id: 'AI-03',
    req: 'AI-1',
    title: 'สแกนเอกสารเดิมซ้ำ ระบบให้เลือกแทนที่หรือข้าม',
    run: async (page, h) => {
      await h.sim('signIn');
      for (let round = 0; round < 2; round++) {
        await h.go('/owner/assets/scan');
        await page.getByLabel('ไฟล์ตัวอย่าง').selectOption('02-bank-passbook.png');
        await h.click('สแกน', true);
        await h.see('ผลจำลอง (Demo)', 5000);
        await h.click('ยืนยันและบันทึก');
        if (round === 0) {
          if (await h.visible('กรุณาเลือกว่าจะแทนที่หรือข้าม')) {
            await page.getByRole('radio', { name: 'แทนที่รายการเดิม' }).first().click();
            await h.click('ยืนยันและบันทึก');
          }
          await h.face('pass');
          await h.wait(400);
        }
      }
      await h.see('กรุณาเลือกว่าจะแทนที่หรือข้าม');
      await page.getByRole('radio', { name: 'ข้าม (ไม่บันทึกซ้ำ)' }).first().click();
      await h.click('ยืนยันและบันทึก');
      await h.face('pass');
      await h.wait(400);
      const act = (await h.audit('edit'))[0]?.act || '';
      const det = (await h.audit('edit'))[0]?.det || '';
      h.ok(act.includes('02-bank-passbook.png') && det.includes('ข้ามรายการซ้ำ'), `audit: ${act} · ${det}`);
    },
  },
  {
    id: 'AI-04',
    req: 'AI-1',
    title: 'อัปโหลดไฟล์จริงจากเครื่อง ได้ผลสกัดเหมือนไฟล์ตัวอย่าง',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/assets/scan');
      await page.locator('input[type=file]').nth(1).setInputFiles(h.file('resources/test-documents/03-hire-purchase-contract.png'));
      await h.see('ผลจำลอง (Demo)', 5000);
      await h.see('ไม่มีประกันคุ้มครองสินเชื่อ');
    },
  },
  {
    id: 'AI-05',
    req: 'AI-1 (อ่านไม่ได้ → กรอกเอง)',
    title: 'ไฟล์ที่ไม่รู้จัก: แจ้งว่าอ่านไม่ได้และให้กรอกเอง',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/assets/scan');
      await page.locator('input[type=file]').nth(1).setInputFiles(h.file('resources/design/vector-screens/assets/images/avatar-owner.png'));
      await h.see('อ่านเอกสารไม่ได้ กรุณากรอกเอง', 5000);
      await h.see('กรอกเองตามหมวด');
      const a = (await h.audit('ai', 1))[0] || {};
      const text = `${a.act} · ${a.det}`;
      h.ok(text.includes('avatar-owner.png') && text.includes('อ่านไม่ได้'), `audit should record the unreadable file, got "${text}"`);
    },
  },
];
