// Minimal MCP stdio client for the Playwright MCP server.
// Uses the same package version and arguments as the servers in .kiro/settings/mcp.json.
import { spawn } from 'node:child_process';

export const PLAYWRIGHT_MCP = '@playwright/mcp@0.0.87';

/** Device profiles. Keys match the server names in .kiro/settings/mcp.json (without the `pw-` prefix). */
export const DEVICES = {
  'desktop-chrome': ['--browser', 'chrome', '--viewport-size', '1440x900'],
  'desktop-edge': ['--browser', 'msedge', '--viewport-size', '1440x900'],
  'desktop-firefox': ['--browser', 'firefox', '--viewport-size', '1440x900'],
  'desktop-safari': ['--browser', 'webkit', '--viewport-size', '1440x900'],
  iphone: ['--browser', 'webkit', '--device', 'iPhone 15'],
  ipad: ['--browser', 'webkit', '--device', 'iPad Pro 11'],
  android: ['--browser', 'chrome', '--device', 'Pixel 7'],
};

const REQUEST_TIMEOUT_MS = 90_000;

export class McpClient {
  constructor(device, { cwd, outputDir, headed = false }) {
    const args = DEVICES[device];
    if (!args) throw new Error(`Unknown device "${device}". Use one of: ${Object.keys(DEVICES).join(', ')}`);
    this.proc = spawn(
      'npx',
      ['-y', PLAYWRIGHT_MCP, ...args, '--isolated', '--output-dir', outputDir, ...(headed ? [] : ['--headless'])],
      { cwd, stdio: ['pipe', 'pipe', 'pipe'] },
    );
    this.stderr = '';
    this.proc.stderr.on('data', (d) => (this.stderr += d));
    this.nextId = 0;
    this.pending = new Map();
    let buf = '';
    this.proc.stdout.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        const waiter = this.pending.get(msg.id);
        if (waiter) {
          this.pending.delete(msg.id);
          waiter(msg);
        }
      }
    });
  }

  request(method, params) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`MCP request timed out: ${method}`));
      }, REQUEST_TIMEOUT_MS);
      this.pending.set(id, (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      this.proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }

  async init() {
    await this.request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'wangjai-mcp-tests', version: '1.0.0' },
    });
    this.proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }

  /** Calls a tool. Returns `{ text, isError }`. */
  async call(name, args = {}) {
    const msg = await this.request('tools/call', { name, arguments: args });
    if (msg.error) return { text: msg.error.message, isError: true };
    const text = (msg.result?.content || []).map((c) => c.text || '').join('\n');
    return { text, isError: !!msg.result?.isError };
  }

  close() {
    this.proc.kill();
  }
}

/** Extracts the JSON value from a `### Result` section of a Playwright MCP response. */
export function parseResult(text) {
  const m = text.match(/### Result\s*\n([\s\S]*?)(?=\n### |$)/);
  if (!m) return undefined;
  const raw = m[1].trim();
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

/** Extracts the error message from a failed Playwright MCP response. */
export function parseError(text) {
  const m = text.match(/### Error\s*\n([\s\S]*?)(?=\n### |$)/);
  const msg = (m ? m[1] : text).trim();
  return (msg || text.trim()).split('\n').slice(0, 6).join('\n');
}
