import { useDemoStore } from '@/store/demo-store';
import { nowIso, uid } from '@/lib/format';
import { allTools, getTool } from './registry';
import './tools';
import { validate } from './schema';
import type { CallToolResult, InvokeResponse, ToolInfo } from './types';

/** JSON-RPC 2.0 "method not found", used when the tool name is not registered. */
export const METHOD_NOT_FOUND = -32601;

export const HANDLER_ERROR_TEXT = 'เกิดข้อผิดพลาดในการประมวลผล';

/** Delay used when the tool name is not registered. */
export const UNKNOWN_TOOL_DELAY_MS = 1000;
let seq = 0;
const errorResult = (text: string): CallToolResult => ({ content: [{ type: 'text', text }], isError: true });

const toText = (output: unknown): string => {
  try {
    return JSON.stringify(output) ?? '';
  } catch {
    return String(output);
  }
};

/** MCP `tools/list` result. */
export function listTools(): { tools: ToolInfo[] } {
  return {
    tools: allTools().map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
  };
}

/**
 * Runs a tool synchronously with no delay and no store side effects (MCP `tools/call`).
 * Never throws: unknown tool → JSON-RPC error, bad input or handler failure → `isError: true`.
 */
export function invokeTool<O = unknown>(name: string, args: unknown): InvokeResponse<O> {
  const tool = getTool(name);
  if (!tool) return { error: { code: METHOD_NOT_FOUND, message: `ไม่พบ tool: ${name}` } };

  const problem = validate(tool.inputSchema, args);
  if (problem) return { result: errorResult(problem) as CallToolResult<O> };

  let output: O;
  try {
    output = tool.handler(args) as O;
  } catch {
    return { result: errorResult(HANDLER_ERROR_TEXT) as CallToolResult<O> };
  }
  return { result: { content: [{ type: 'text', text: toText(output) }], structuredContent: output, isError: false } };
}

/**
 * MCP `tools/call` as the UI uses it: runs `invokeTool`, waits the tool's `delayMs`,
 * records a Tool_Call (and an `ai` audit entry) in the Demo_Store, then resolves.
 * Never rejects: a JSON-RPC error resolves to an `isError` result, with the error kept on the Tool_Call.
 */
export async function callTool<O = unknown>(name: string, args: unknown, contextId: string): Promise<CallToolResult<O>> {
  const startedAt = Date.now();
  const started = nowIso();
  const id = ++seq;
  const response = invokeTool<O>(name, args);
  const delay = getTool(name)?.delayMs ?? UNKNOWN_TOOL_DELAY_MS;
  await new Promise<void>((resolve) => setTimeout(resolve, delay));
  const result = response.result ?? (errorResult(response.error?.message ?? HANDLER_ERROR_TEXT) as CallToolResult<O>);
  try {
    useDemoStore.getState().addToolCall({
      id: uid(),
      seq: id,
      contextId,
      name,
      args,
      result: response.result as CallToolResult | undefined,
      error: response.error,
      started,
      ms: Date.now() - startedAt,
    });
  } catch {
    // Recording is best-effort; the caller still gets the result.
  }
  return result;
}
