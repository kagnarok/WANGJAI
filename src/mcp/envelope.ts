import type { ToolCall } from '@/types/domain';

/** JSON-RPC 2.0 `tools/call` request for a recorded Tool_Call. */
export function requestEnvelope(call: Pick<ToolCall, 'seq' | 'name' | 'args'>) {
  return { jsonrpc: '2.0' as const, id: call.seq, method: 'tools/call' as const, params: { name: call.name, arguments: call.args } };
}

/** JSON-RPC 2.0 response for a recorded Tool_Call: `error` when present, otherwise `result`. */
export function responseEnvelope(call: Pick<ToolCall, 'seq' | 'result' | 'error'>) {
  return call.error
    ? { jsonrpc: '2.0' as const, id: call.seq, error: call.error }
    : { jsonrpc: '2.0' as const, id: call.seq, result: call.result };
}

/** Pretty-printed JSON for the inspector; never throws. */
export function prettyJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}
