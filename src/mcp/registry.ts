import type { ToolDef } from './types';

/**
 * Tools exposed by the simulated MCP server, in `tools/list` order.
 * Feature tasks add their tool definitions to this array (or call `registerTool`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TOOLS: ToolDef<any, any>[] = [];

/** Adds a tool, replacing any existing tool with the same name. */
export function registerTool<I, O>(tool: ToolDef<I, O>): void {
  const i = TOOLS.findIndex((t) => t.name === tool.name);
  if (i >= 0) TOOLS[i] = tool;
  else TOOLS.push(tool);
}

export function getTool(name: string): ToolDef | undefined {
  return TOOLS.find((t) => t.name === name);
}

export function allTools(): readonly ToolDef[] {
  return TOOLS;
}
