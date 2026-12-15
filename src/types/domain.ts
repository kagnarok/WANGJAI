import type { CallToolResult, JsonRpcError } from '@/mcp/types';
import type { AssetKey, Ctx } from './schema';

export type Role = 'owner' | 'contact' | 'admin';
export type ViewMode = 'web' | 'mob';
export type IdType = 'บัตรประชาชน' | 'Passport';
export type NotificationChannel = 'Push Notification' | 'SMS';

export type AuditKind = 'edit' | 'auth' | 'noti' | 'contact' | 'legacy' | 'access' | 'ai';

export interface AuditEntry {
  time: string;
  actor: string;
  kind: AuditKind;
  act: string;
  det?: string;
}

export interface Contact {
  id: string;
  name: string;
  rel: string;
  idType: IdType;
  idNo: string;
  phone: string;
  email: string;
  ch: NotificationChannel[];
  status: 'active' | 'revoked';
  added: string;
  paired: string | null;
  revoked?: string;
}

export type CompletionStatus = 'Completed' | 'Draft' | 'empty';

export interface CategoryMeta {
  status: CompletionStatus;
  updated: string;
}

export interface HistoryEntry {
  time: string;
  ch: string[];
}

export type DeliveryStatus = 'Pending' | 'Sent' | 'Failed' | 'Pending Retry';

export interface Delivery {
  cid: string;
  name: string;
  ch: NotificationChannel;
  status: DeliveryStatus;
  tries: number;
}

export interface Notification {
  id: string;
  time: string;
  label: string;
  deliveries: Delivery[];
}

export interface InboxMessage {
  time: string;
  ch: NotificationChannel;
  msg: string;
}

export type RequestStatus = 'Pending Review' | 'Need More Information' | 'Approved' | 'Rejected';

export interface RequestFile {
  label: string;
  name: string;
}

export interface RequestHistoryEntry {
  time: string;
  status: RequestStatus;
  by: string;
  reason?: string;
}

export interface LegacyRequest {
  id: string;
  cid: string;
  status: RequestStatus;
  created: string;
  death: string;
  note: string;
  reason?: string;
  files: RequestFile[];
  history: RequestHistoryEntry[];
}

/** An asset the owner confirmed from a scanned document (ai-features.md feature 1). */
export interface ScannedAsset {
  file: string;
  key: AssetKey;
  item: Ctx;
  /** `assetIdentity` of the item, used so the same account is not counted twice. */
  identity: string;
}
export interface RegistrationDraft {
  name: string;
  phone: string;
  email: string;
  /** Thai national ID, formatted x-xxxx-xxxxx-xx-x (filled from the card scan or typed). */
  idno: string;
  /** Birth date as YYYY-MM-DD (Gregorian). */
  dob: string;
  /** JPEG data URL of the scanned card, kept in memory only. */
  idImg: string;
  terms: boolean;
  pdpa: boolean;
}

export interface OwnerData {
  personal: Ctx;
  health: Ctx;
  care: Ctx;
  donation: Ctx;
  funeral: Ctx;
  docs: Ctx;
  legacy: Ctx;
  assets: Record<string, Ctx[]>;
}
/** One finished MCP `tools/call`, kept for the Tool_Call_Inspector (ai-features-mockup Req 1). */
export interface ToolCall {
  id: string;
  /** Monotonic number used as the JSON-RPC `id`. */
  seq: number;
  /** Screen context used by the inspector filter, e.g. `scan:<file>`, `request:<id>`. */
  contextId: string;
  name: string;
  args: unknown;
  result?: CallToolResult;
  error?: JsonRpcError;
  /** ISO time the call started. */
  started: string;
  /** Elapsed time including the simulated delay. */
  ms: number;
}
