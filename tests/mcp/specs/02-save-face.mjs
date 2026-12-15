export const title = 'บันทึกข้อมูลผ่าน Face Recognition (FR-SEC-02..06, AC-01, AC-02)';

export const tests = [
  {
    id: 'SV-01',
    req: 'AC-02, FR-SEC-04',
    title: 'Face ไม่ผ่าน: ไม่บันทึก ไม่แจ้งเตือน และบันทึก Audit Log',
    run: async (page, h) => {
      const before = (await h.sim('outbox')).length;
      await h.editPersonal();
      await h.click('บันทึก', true);
      await h.face('fail');
      await h.see('ยืนยันตัวตนไม่ผ่าน');
      await h.see('ยังไม่ได้บันทึกการเปลี่ยนแปลง');
      h.ok((await h.lastAudit('auth')).includes('ไม่ผ่าน'), 'audit should record face fail');
      const edits = (await h.audit('edit')).filter((a) => a.act.includes('ข้อมูลส่วนตัว'));
      h.eq(edits.length, 0, 'no edit should be saved');
      h.eq((await h.sim('outbox')).length, before, 'no notification should be sent');
    },
  },
  {
    id: 'SV-02',
    req: 'AC-01, FR-SEC-02',
    title: 'Face ผ่าน: บันทึกข้อมูลและสร้างการแจ้งเตือน',
    run: async (page, h) => {
      const before = (await h.sim('outbox')).length;
      await h.savePersonal();
      h.ok((await h.lastAudit('auth')).includes('ผ่าน'), 'audit should record face pass');
      const edit = (await h.audit('edit'))[0];
      h.ok(edit && edit.act.includes('ข้อมูลส่วนตัว'), 'edit should be saved');
      const out = await h.sim('outbox');
      h.eq(out.length, before + 1, 'one notification should be created');
      return out[0].label;
    },
  },
  {
    id: 'SV-03',
    req: 'FR-SEC-05',
    title: 'Face ไม่ผ่านครบ 3 ครั้ง ปุ่มสแกนใหม่ถูกปิด',
    run: async (page, h) => {
      await h.editPersonal();
      await h.click('บันทึก', true);
      await h.face('fail');
      for (let i = 0; i < 2; i++) {
        await h.click('ลองสแกนอีกครั้ง');
        await h.wait(3100);
      }
      await h.see('ครบจำนวนครั้ง');
      h.ok(await h.btn('ลองสแกนอีกครั้ง').isDisabled(), 'retry should be disabled after 3 fails');
      const fails = (await h.audit('auth')).filter((a) => a.act.includes('Face Recognition — ไม่ผ่าน'));
      h.eq(fails.length, 3, 'three failed attempts in audit');
    },
  },
  {
    id: 'SV-04',
    req: 'FR-SEC-05',
    title: 'ทางสำรอง MFA: OTP ผิดไม่ผ่าน OTP ถูกแล้วบันทึกได้',
    run: async (page, h) => {
      await h.editPersonal();
      await h.click('บันทึก', true);
      await h.face('fail');
      await h.click('ยืนยันด้วยรหัส OTP (MFA)');
      await h.digits('ตัวเลข OTP', '000000');
      await h.click('ยืนยันรหัส');
      await h.see('รหัสไม่ถูกต้อง');
      await h.digits('ตัวเลข OTP', await h.sim('otp'));
      await h.click('ยืนยันรหัส');
      await h.wait(600);
      h.ok((await h.lastAudit('auth')).includes('OTP (MFA) — ผ่าน'), 'audit should record MFA pass');
      const edit = (await h.audit('edit'))[0];
      h.ok(edit && edit.act.includes('ข้อมูลส่วนตัว'), 'edit should be saved after MFA');
    },
  },
  {
    id: 'SV-05',
    req: 'FR-SEC-05',
    title: 'ทางสำรอง Manual Verification: ได้เลขอ้างอิง และยังไม่บันทึก',
    run: async (page, h) => {
      await h.editPersonal();
      await h.click('บันทึก', true);
      await h.face('fail');
      await h.click('ขอตรวจสอบโดยเจ้าหน้าที่');
      await h.see('ส่งคำขอตรวจสอบแล้ว');
      const act = await h.lastAudit('auth');
      h.ok(/Manual Verification MV-/.test(act), `audit should have a reference, got "${act}"`);
      const edits = (await h.audit('edit')).filter((a) => a.act.includes('ข้อมูลส่วนตัว'));
      h.eq(edits.length, 0, 'manual request must not save the edit');
      return act;
    },
  },
  {
    id: 'SV-06',
    req: 'NFR-UX-02',
    title: 'กดบันทึกโดยไม่แก้ไข แจ้งว่าไม่มีการเปลี่ยนแปลง ไม่เปิดสแกนใบหน้า',
    run: async (page, h) => {
      await h.sim('signIn');
      await h.go('/owner/my-life/personal');
      await h.click('บันทึก', true);
      await h.see('ไม่มีการเปลี่ยนแปลง');
      await h.notSee('เริ่มสแกนใบหน้า');
    },
  },
];
