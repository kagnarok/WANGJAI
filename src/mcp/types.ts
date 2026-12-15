/** JSON Schema subset understood by the MCP simulator: type, properties, required, enum, items. */
export type JsonSchemaType = 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean' | 'null';

export interface JsonSchema {
  type?: JsonSchemaType;
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  enum?: readonly unknown[];
  items?: JsonSchema;
}

/** One tool exposed by the simulated MCP server. Handlers are pure and use local fixtures only. */
export interface ToolDef<I = unknown, O = unknown> {
  /** e.g. 'document.extract_assets' */
  name: string;
  /** Thai label for the inspector. */
  title: string;
  description: string;
  inputSchema: JsonSchema;
  /** Simulated latency, 1000–3000 ms. */
  delayMs: number;
  handler: (input: I) => O;
  /** One line for the Audit_Log. */
  summarize: (input: I, output: O) => string;
}

export interface TextContent {
  type: 'text';
  text: string;
}

/** MCP `tools/call` result. */
export interface CallToolResult<O = unknown> {
  content: TextContent[];
  structuredContent?: O;
  isError: boolean;
}

export interface JsonRpcError {
  code: number;
  message: string;
}

/** MCP `tools/list` entry. */
export type ToolInfo = Pick<ToolDef, 'name' | 'description' | 'inputSchema'>;

export interface InvokeResponse<O = unknown> {
  result?: CallToolResult<O>;
  error?: JsonRpcError;
}
