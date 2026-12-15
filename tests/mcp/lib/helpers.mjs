// Helpers available to every test as `h`.
// This function is serialised with `.toString()` and runs inside the Playwright MCP server
// (tool `browser_run_code_unsafe`), so it must not reference anything outside its own body.

export function createHelpers(page, ROOT) {
  const h = {
    /** Absolute path of a file in the repo (for `setInputFiles`). */
    file: (rel) => `${ROOT}/${rel}`,

    wait: (ms) => page.waitForTimeout(ms),

    /** Calls a `window.__wangjai` command in the page. */
    sim: (name, ...args) => page.evaluate(([n, a]) => window.__wangjai[n](...a), [name, args]),

    /** Client-side navigation. A full page load would reset the in-memory demo store. */
    go: async (path) => {
      await page.evaluate((p) => window.__wangjai.go(p), path);
      await page.waitForURL((u) => (path.includes('?') ? u.pathname + u.search : u.pathname) === path, { timeout: 8000 });
      await page.waitForTimeout(400);
    },

    path: () => new URL(page.url()).pathname,
    waitPath: (path, timeout = 8000) => page.waitForURL((u) => u.pathname === path, { timeout }),

    btn: (name, exact = false) => page.getByRole('button', { name, exact }).first(),
    click: (name, exact = false) => h.btn(name, exact).click(),

    see: (text, timeout = 6000) => page.getByText(text).first().waitFor({ state: 'visible', timeout }),
    visible: (text) => page.getByText(text).first().isVisible(),
    /** Fails if `text` is visible. */
    notSee: async (text) => {
      if (await h.visible(text)) throw new Error(`Should not show: "${text}"`);
    },

    /** Fills a 6-box DigitInput identified by its aria-label. */
    digits: async (label, value) => {
      const boxes = page.locator(`input[aria-label="${label}"]`);
      for (let i = 0; i < value.length; i++) await boxes.nth(i).fill(value[i]);
    },

    ok: (cond, msg) => {
      if (!cond) throw new Error(msg);
    },
    eq: (actual, expected, msg) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected))
        throw new Error(`${msg}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    },

    audit: (kind, limit = 20) => h.sim('audit', { kind, limit }),
    lastAudit: async (kind) => ((await h.audit(kind, 1))[0] || {}).act || '',

    /** Runs the Face Recognition sheet with a forced result. The sheet must already be open. */
    face: async (result) => {
      await h.sim('setFace', result);
      await h.click('เริ่มสแกนใบหน้า');
      await page.waitForTimeout(3100);
    },

    /** Signs in, opens "ข้อมูลส่วนตัว" and edits the first text field. Returns the new value. */
    editPersonal: async (suffix = ' ทดสอบ') => {
      await h.sim('signIn');
      await h.go('/owner/my-life/personal');
      const input = page.locator('.fld input[type=text]:not([readonly]):not([disabled])').first();
      const value = (await input.inputValue()) + suffix;
      await input.fill(value);
      return value;
    },

    /** Edits personal data, saves, and passes Face Recognition. Waits for delivery to finish. */
    savePersonal: async (suffix) => {
      const value = await h.editPersonal(suffix);
      await h.click('บันทึก', true);
      await h.face('pass');
      await page.waitForTimeout(1800);
      return value;
    },

    contactId: async (name) => {
      const c = (await h.sim('contacts')).find((x) => x.name === name);
      if (!c) throw new Error(`No contact named ${name}`);
      return c.id;
    },

    /** Ticks every ChoiceButton checkbox in the first `.opts` group on the page. */
    tickAll: async () => {
      const boxes = page.locator('.opts').first().getByRole('checkbox');
      const n = await boxes.count();
      for (let i = 0; i < n; i++) if ((await boxes.nth(i).getAttribute('aria-checked')) !== 'true') await boxes.nth(i).click();
      return n;
    },
  };
  return h;
}
