#!/usr/bin/env node
// Runs the WANGJAI requirement tests through the Playwright MCP server.
//
//   node tests/mcp/run.mjs [--device desktop-chrome,iphone] [--base http://localhost:3000] [--only ON-,CT-03] [--headed]
//
// Needs the app running with the `window.__wangjai` hook (`npm run dev`, or a build made with NEXT_PUBLIC_WANGJAI_SIM=1).
// Writes screenshots of failed tests and a JSON report to tests/mcp/.output/ (git-ignored).
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHelpers } from './lib/helpers.mjs';
import { DEVICES, McpClient, parseError, parseResult } from './lib/mcp-client.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const OUT = join(HERE, '.output');

function parseArgs(argv) {
  const opts = { devices: ['desktop-chrome', 'iphone'], base: 'http://localhost:3000', only: [], headed: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--device') opts.devices = argv[++i].split(',');
    else if (a === '--base') opts.base = argv[++i].replace(/\/$/, '');
    else if (a === '--only') opts.only = argv[++i].split(',');
    else if (a === '--headed') opts.headed = true;
    else if (a === '--help') {
      console.log(`Devices: ${Object.keys(DEVICES).join(', ')}`);
      process.exit(0);
    } else throw new Error(`Unknown argument ${a}`);
  }
  return opts;
}

async function loadSpecs() {
  const dir = join(HERE, 'specs');
  const files = readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort();
  const suites = [];
  for (const f of files) {
    const mod = await import(join(dir, f));
    suites.push({ file: f, title: mod.title, tests: mod.tests });
  }
  return suites;
}

/** Waits up to 10 s for the app to mount and install `window.__wangjai` (the first load compiles in dev). */
const WAIT_FOR_HOOK =
  'async () => { for (let i = 0; i < 50 && !window.__wangjai; i++) await new Promise((r) => setTimeout(r, 200)); return typeof window.__wangjai; }';

/** Wraps a test so it runs as one `browser_run_code_unsafe` call with `h` in scope. */
const codeFor = (test) =>
  `async (page) => { const h = (${createHelpers.toString()})(page, ${JSON.stringify(ROOT)}); ` +
  `return await (${test.run.toString()})(page, h); }`;

async function runDevice(device, suites, opts) {
  const client = new McpClient(device, { cwd: ROOT, outputDir: OUT, headed: opts.headed });
  await client.init();
  const results = [];
  for (const suite of suites) {
    console.log(`\n[${device}] ${suite.file.replace(/\.mjs$/, '')} — ${suite.title}`);
    for (const test of suite.tests) {
      const started = Date.now();
      let status = 'PASS';
      let detail = '';
      // Fresh demo data for every test: a full page load resets the in-memory store.
      const nav = await client.call('browser_navigate', { url: opts.base + '/' });
      const hook = nav.isError ? undefined : parseResult((await client.call('browser_evaluate', { function: WAIT_FOR_HOOK })).text);
      if (nav.isError || hook !== 'object') {
        status = 'FAIL';
        detail = nav.isError ? parseError(nav.text) : 'window.__wangjai not found — run `npm run dev` or build with NEXT_PUBLIC_WANGJAI_SIM=1';
      } else {
        const r = await client.call('browser_run_code_unsafe', { code: codeFor(test) });
        if (r.isError) {
          status = 'FAIL';
          detail = parseError(r.text) || 'browser_run_code_unsafe failed without a message';
        } else {
          const value = parseResult(r.text);
          if (value !== undefined && value !== null) detail = typeof value === 'string' ? value : JSON.stringify(value);
        }
      }
      let screenshot;
      if (status === 'FAIL') {
        screenshot = `${device}-${test.id}.png`;
        await client.call('browser_take_screenshot', { filename: join(OUT, screenshot) });
      }
      const ms = Date.now() - started;
      results.push({ device, suite: suite.file, id: test.id, req: test.req, title: test.title, status, detail, ms, screenshot });
      console.log(`  ${status === 'PASS' ? '✓' : '✗'} ${test.id} [${test.req}] ${test.title}${detail ? `\n      ${detail.replace(/\n/g, '\n      ')}` : ''}`);
    }
  }
  await client.call('browser_close');
  client.close();
  return results;
}

const opts = parseArgs(process.argv.slice(2));
mkdirSync(OUT, { recursive: true });
const suites = (await loadSpecs())
  .map((s) => ({ ...s, tests: s.tests.filter((t) => !opts.only.length || opts.only.some((o) => t.id.startsWith(o))) }))
  .filter((s) => s.tests.length);

const all = [];
for (const device of opts.devices) all.push(...(await runDevice(device, suites, opts)));

const failed = all.filter((r) => r.status === 'FAIL');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
writeFileSync(join(OUT, `report-${stamp}.json`), JSON.stringify({ base: opts.base, devices: opts.devices, results: all }, null, 2));
console.log(`\n${all.length - failed.length}/${all.length} passed on ${opts.devices.join(', ')}`);
if (failed.length) {
  console.log('Failed:');
  for (const f of failed) console.log(`  ${f.device} ${f.id} — ${f.title} (screenshot: tests/mcp/.output/${f.screenshot})`);
}
console.log(`Report: tests/mcp/.output/report-${stamp}.json`);
process.exit(failed.length ? 1 : 0);
