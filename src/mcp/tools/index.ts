import { registerTool } from '../registry';
import { extractAssetsTool } from './document';

/**
 * Registers every simulated MCP tool. Imported for its side effect by `client.ts`,
 * so tools exist whenever `invokeTool`/`callTool` is used.
 * Tool modules must not import the Demo_Store (the store imports the registry).
 */
registerTool(extractAssetsTool);
