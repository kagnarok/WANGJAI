import type {
  AuditEntry,
  CategoryMeta,
  Contact,
  HistoryEntry,
  InboxMessage,
  LegacyRequest,
  Notification,
  OwnerData,
  RegistrationDraft,
  ScannedAsset,
  Role,
  ToolCall,
  ViewMode,
} from '@/types/domain';
import type { AssetKey, CategoryKey } from '@/types/schema';

/** Everything that `resetDemo` restores to the seed. */
export interface DemoDomainState {
  onboarded: boolean;
  pin: string;
  /** Which trusted contact the "contact" role is acting as. */
  actAs: string;
  /** Simulate an SMS failure on the next save. */
  failSms: boolean;
  /** True once an admin has approved a Legacy request. */
  legacy: boolean;
  /** Milliseconds added to the real clock by "ข้ามเวลา (เดโม)", used to open scheduled last messages. */
  clockShift: number;
  reg: RegistrationDraft;
  /** Enrolled face: 128-d descriptors from the liveness scan. Null until enrolled (memory only, never uploaded). */
  faceTpl: number[][] | null;
  contacts: Contact[];
  discAsset: Record<AssetKey, boolean>;
  data: OwnerData;
  meta: Partial<Record<CategoryKey, CategoryMeta>>;
  disclosure: Record<CategoryKey, boolean>;
  hist: Record<string, HistoryEntry[]>;
  requests: LegacyRequest[];
  notis: Notification[];
  inbox: Record<string, InboxMessage[]>;
  audit: AuditEntry[];
  /** Assets saved from scanned documents in the current demo session, for the portfolio summary. */
  scanSession: ScannedAsset[];
  /** Simulated MCP tool calls, newest first, capped at `TOOL_CALL_LIMIT`. */
  toolCalls: ToolCall[];
}

export interface DemoUiState {
  view: ViewMode;
  /** Last visited path per role, restored when switching roles. */
  lastPath: Record<Role, string>;
}
