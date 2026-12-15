import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { ASSET_TYPES } from '@/data/assets';
import { neutralMessage, createSeed } from '@/data/seed';
import { SECTIONS } from '@/data/sections';
import { initialPaths } from '@/config/navigation';
import { changedLabels, missingPaths } from '@/lib/form-validation';
import { clone, nowIso, uid } from '@/lib/format';
import { maskId, normalizeId } from '@/lib/identity';
import { getTool } from '@/mcp/registry';
import type { AuditKind, Delivery, LegacyRequest, RequestStatus, ToolCall } from '@/types/domain';
import type { AssetKey, CategoryKey, Ctx, SectionKey } from '@/types/schema';
import type { Role, ViewMode } from '@/types/domain';
import { toast } from './toast-store';
import type { DemoDomainState, DemoUiState } from './types';
import { activeContacts, contactById, ownerName } from './selectors';
import { demoNow, lastMessagesFor } from '@/lib/last-memory';

/** Maximum number of Tool_Calls kept in the store (newest first). */
export const TOOL_CALL_LIMIT = 50;
/** Audit detail for a finished tool call: the tool's `summarize` line, or the error text. Never includes raw args. */
function toolCallSummary(call: ToolCall): string {
  if (call.error) return call.error.message;
  const r = call.result;
  if (!r || r.isError) return r?.content[0]?.text || 'เกิดข้อผิดพลาด';
  try {
    return getTool(call.name)?.summarize(call.args, r.structuredContent) ?? '';
  } catch {
    return '';
  }
}
export interface DisclosureDraft {
  categories: Record<CategoryKey, boolean>;
  assets: Record<AssetKey, boolean>;
}

/** One confirmed row from the document-scan review. `replaceIndex` overwrites an existing asset. */
export interface ExtractedAssetInput {
  key: AssetKey;
  item: Ctx;
  identity: string;
  replaceIndex: number | null;
}
export interface LegacyRequestInput {
  cid: string;
  death: string;
  note: string;
  cert: string;
  relationDoc: string;
  idCopy: string;
}

interface Actions {
  log: (actor: string, kind: AuditKind, act: string, det?: string) => void;
  setView: (v: ViewMode) => void;
  setLastPath: (role: Role, path: string) => void;
  setActAs: (id: string) => void;
  resetDemo: () => void;

  patchRegistration: (patch: Partial<DemoDomainState['reg']>) => void;
  setFaceTemplate: (tpl: number[][] | null) => void;
  setPin: (pin: string) => void;
  /** Marks the owner as signed in; `fromRegistration` copies the registration profile into personal data. */
  completeSignIn: (fromRegistration?: boolean) => void;

  saveSection: (key: SectionKey, draft: Ctx) => void;
  saveAssetCategory: (key: AssetKey, items: Ctx[]) => void;
  /** Saves assets the owner reviewed from a scanned document (call only after identity verification). */
  saveExtractedAssets: (file: string, rows: ExtractedAssetInput[], skipped: number) => void;
  clearScanSession: () => void;
  saveContact: (id: string | null, draft: Ctx) => void;
  revokeContact: (id: string) => void;
  pairContact: (id: string) => void;
  saveDisclosure: (draft: DisclosureDraft) => void;

  toggleFailSms: () => void;
  retryDelivery: (notificationId: string, index: number) => void;

  submitLegacyRequest: (input: LegacyRequestInput) => void;
  resubmitLegacyRequest: (requestId: string, fileName: string, note: string) => void;
  decideRequest: (requestId: string, status: RequestStatus, reason: string) => void;
  /** Contact opens one of their last messages (logged as access). */
  openLastMessage: (index: number) => void;
  /** Demo only: moves the clock forward so it reaches `iso` (never backwards). */
  advanceClockTo: (iso: string) => void;
  /** Records a finished MCP tool call (capped at `TOOL_CALL_LIMIT`) and an `ai` audit entry. Called by `callTool`. */
  addToolCall: (call: ToolCall) => void;
}

export type DemoStore = DemoDomainState & DemoUiState & Actions;

const initialUi = (view: ViewMode = 'web'): DemoUiState => ({ view, lastPath: { ...initialPaths } });

export const useDemoStore = create<DemoStore>()(
  immer((set, get) => {
    /** Records an audit entry inside an existing immer draft. */
    const pushAudit = (s: DemoDomainState, actor: string, kind: AuditKind, act: string, det?: string) => {
      s.audit.unshift({ time: nowIso(), actor, kind, act, det });
    };

    const deliverToInbox = (s: DemoDomainState, d: Delivery, time: string) => {
      (s.inbox[d.cid] = s.inbox[d.cid] || []).unshift({ time: nowIso(), ch: d.ch, msg: neutralMessage(time) });
    };

    /** Pushes the neutral notification to every active contact (Push + SMS), then resolves delivery. */
    const notifyContacts = (label: string) => {
      const contacts = activeContacts(get());
      if (!contacts.length) {
        toast('บันทึกแล้ว · ยังไม่มีผู้รับรู้ให้แจ้งเตือน');
        return;
      }
      const id = uid();
      const time = nowIso();
      const willFail = get().failSms;
      set((s) => {
        s.failSms = false;
        s.notis.unshift({
          id,
          time,
          label,
          deliveries: contacts.flatMap((c) =>
            (c.ch || []).map((ch) => ({ cid: c.id, name: c.name, ch, status: 'Pending' as const, tries: 1 })),
          ),
        });
      });
      setTimeout(() => {
        let failedCount = 0;
        set((s) => {
          const n = s.notis.find((x) => x.id === id);
          if (!n) return;
          let ok = 0;
          let failedOne = false;
          n.deliveries.forEach((d) => {
            if (willFail && d.ch === 'SMS' && !failedOne) {
              d.status = 'Failed';
              failedOne = true;
              failedCount++;
              pushAudit(s, 'ระบบ', 'noti', `ส่ง SMS ถึง ${d.name} — ไม่สำเร็จ (Failed) รอส่งใหม่`);
            } else {
              d.status = 'Sent';
              ok++;
              deliverToInbox(s, d, time);
            }
          });
          pushAudit(
            s,
            'ระบบ',
            'noti',
            `ส่งแจ้งเตือน ${n.deliveries.length} รายการ (Push/SMS): สำเร็จ ${ok} ไม่สำเร็จ ${failedCount}`,
            label,
          );
        });
        if (failedCount) toast(`แจ้งเตือนไม่สำเร็จ ${failedCount} รายการ · ข้อมูลยังบันทึกอยู่`, 'bad');
      }, 1500);
      toast(`กำลังแจ้งเตือนผู้รับรู้ ${contacts.length} คน (Push + SMS)`);
    };

    return {
      ...createSeed(),
      ...initialUi(),

      log: (actor, kind, act, det) => set((s) => pushAudit(s, actor, kind, act, det)),
      setView: (view) => set((s) => void (s.view = view)),
      setLastPath: (role, path) => set((s) => void (s.lastPath[role] = path)),
      setActAs: (id) =>
        set((s) => {
          s.actAs = id;
          s.lastPath.contact = '/contact';
        }),
      resetDemo: () => set((s) => ({ ...createSeed(), ...initialUi(s.view) })),

      patchRegistration: (patch) => set((s) => void Object.assign(s.reg, patch)),
      setFaceTemplate: (tpl) => set((s) => void (s.faceTpl = tpl)),
      setPin: (pin) =>
        set((s) => {
          s.pin = pin;
          pushAudit(s, 'เจ้าของบัญชี', 'auth', 'ตั้งรหัส PIN สำเร็จ');
        }),
      completeSignIn: (fromRegistration) =>
        set((s) => {
          s.onboarded = true;
          const name = s.reg.name.trim();
          if (fromRegistration && name) {
            s.data.personal.name = name;
            s.data.personal.phone = s.reg.phone;
            s.data.personal.email = s.reg.email;
            if (s.reg.idno) s.data.personal.idno = s.reg.idno;
            if (s.reg.dob) s.data.personal.dob = s.reg.dob;
          }
        }),

      saveSection: (key, draft) => {
        const t = nowIso();
        const def = SECTIONS[key];
        const d = clone(draft);
        if (key === 'docs') (d.items || []).forEach((it: Ctx) => (it.up = it.up || t));
        const missing = missingPaths(def.fields, d).length;
        const status =
          key === 'docs'
            ? (d.items || []).length && !missing
              ? 'Completed'
              : 'Draft'
            : missing
              ? 'Draft'
              : 'Completed';
        set((s) => {
          const changed = changedLabels(def.fields, s.data[key], d);
          s.data[key] = d;
          s.meta[key] = { status, updated: t };
          (s.hist[key] = s.hist[key] || []).unshift({ time: t, ch: changed });
          pushAudit(s, 'เจ้าของบัญชี', 'edit', `แก้ไข “${def.n}” → ${status}`, 'ฟิลด์ที่เปลี่ยน: ' + changed.join(', '));
        });
        toast(status === 'Completed' ? 'บันทึกสำเร็จ (Saved)' : 'บันทึกเป็นร่างแล้ว (Draft)', 'ok');
        notifyContacts('อัปเดต' + def.n);
      },

      saveAssetCategory: (key, items) => {
        set((s) => {
          s.data.assets[key] = clone(items);
          s.meta.assets = { status: 'Completed', updated: nowIso() };
          pushAudit(s, 'เจ้าของบัญชี', 'edit', `แก้ไขทรัพย์สิน “${ASSET_TYPES[key].n}” (${items.length} รายการ)`);
        });
        toast('บันทึกสำเร็จ (Saved)', 'ok');
        notifyContacts('อัปเดตทรัพย์สินและภาระผูกพัน');
      },

      saveExtractedAssets: (file, rows, skipped) => {
        set((s) => {
          rows.forEach(({ key, item, identity, replaceIndex }) => {
            const list = (s.data.assets[key] = s.data.assets[key] || []);
            if (replaceIndex !== null && list[replaceIndex]) list[replaceIndex] = clone(item);
            else list.push(clone(item));
            const prev = identity ? s.scanSession.findIndex((x) => x.key === key && x.identity === identity) : -1;
            const scanned = { file, key, item: clone(item), identity };
            if (prev >= 0) s.scanSession[prev] = scanned;
            else s.scanSession.push(scanned);
          });
          s.meta.assets = { status: 'Completed', updated: nowIso() };
          const replaced = rows.filter((r) => r.replaceIndex !== null).length;
          pushAudit(
            s,
            'เจ้าของบัญชี',
            'edit',
            `บันทึกทรัพย์สินจากเอกสาร “${file}” (AI จำลอง · เจ้าของตรวจแล้ว)`,
            [
              rows.map((r) => ASSET_TYPES[r.key].n).join(', ') || 'ไม่มีรายการใหม่',
              replaced ? `แทนที่รายการเดิม ${replaced}` : '',
              skipped ? `ข้ามรายการซ้ำ ${skipped}` : '',
            ]
              .filter(Boolean)
              .join(' · '),
          );
        });
        if (!rows.length) {
          toast('ไม่มีรายการใหม่ · ข้ามรายการซ้ำทั้งหมดแล้ว');
          return;
        }
        toast('บันทึกสำเร็จ (Saved)', 'ok');
        notifyContacts('อัปเดตทรัพย์สินและภาระผูกพัน');
      },
      clearScanSession: () => set((s) => void (s.scanSession = [])),
      saveContact: (id, draft) => {
        const d = clone(draft);
        const t = nowIso();
        set((s) => {
          const existing = id ? s.contacts.find((c) => c.id === id) : undefined;
          if (existing) {
            const reset = normalizeId(existing.idNo) !== normalizeId(d.idNo) || existing.idType !== d.idType;
            Object.assign(existing, d);
            if (reset) existing.paired = null;
            pushAudit(s, 'เจ้าของบัญชี', 'contact', `แก้ไขผู้รับรู้ ${d.name}${reset ? ' — เปลี่ยนเลขยืนยันตัวตน ต้องจับคู่ใหม่' : ''}`);
          } else {
            s.contacts.push({
              ...d,
              id: uid(),
              status: 'active',
              added: t,
              paired: null,
            } as DemoDomainState['contacts'][number]);
            pushAudit(s, 'เจ้าของบัญชี', 'contact', `เพิ่มผู้รับรู้ ${d.name} (${d.idType} ${maskId(d.idType, d.idNo)})`);
          }
        });
        toast(id ? 'บันทึกการแก้ไขผู้รับรู้แล้ว' : `เพิ่มผู้รับรู้แล้ว · ผู้รับรู้เข้าสู่ระบบด้วยเลข ${d.idType} เพื่อจับคู่`, 'ok');
        notifyContacts(id ? 'อัปเดตผู้รับรู้' : 'เพิ่มผู้รับรู้');
      },

      revokeContact: (id) => {
        set((s) => {
          const c = s.contacts.find((x) => x.id === id);
          if (!c) return;
          c.status = 'revoked';
          c.revoked = nowIso();
          pushAudit(s, 'เจ้าของบัญชี', 'contact', `เพิกถอนผู้รับรู้ ${c.name} (Revoked)`);
        });
        toast('เพิกถอนผู้รับรู้แล้ว', 'ok');
      },

      pairContact: (id) => {
        set((s) => {
          const c = s.contacts.find((x) => x.id === id);
          if (!c) return;
          c.paired = nowIso();
          pushAudit(s, c.name, 'access', 'จับคู่อุปกรณ์กับ Owner ID สำเร็จ — เข้าถึงข้อมูลที่อนุญาตได้ (สินทรัพย์/การเงินยังล็อก)');
        });
        toast('จับคู่บัญชีสำเร็จ', 'ok');
      },

      saveDisclosure: (draft) => {
        set((s) => {
          s.disclosure = clone(draft.categories);
          s.discAsset = clone(draft.assets);
          pushAudit(s, 'เจ้าของบัญชี', 'edit', 'แก้ไขขอบเขตข้อมูลที่จะเปิดเผยหลังเสียชีวิต');
        });
        toast('บันทึกสำเร็จ (Saved)', 'ok');
        notifyContacts('อัปเดตขอบเขตการเปิดเผยข้อมูล');
      },

      toggleFailSms: () => set((s) => void (s.failSms = !s.failSms)),

      retryDelivery: (notificationId, index) => {
        set((s) => {
          const d = s.notis.find((x) => x.id === notificationId)?.deliveries[index];
          if (!d) return;
          d.status = 'Pending Retry';
          d.tries++;
          pushAudit(s, 'ระบบ', 'noti', `ส่งแจ้งเตือนใหม่ถึง ${d.name} (${d.ch}) ครั้งที่ ${d.tries}`);
        });
        setTimeout(() => {
          set((s) => {
            const n = s.notis.find((x) => x.id === notificationId);
            const d = n?.deliveries[index];
            if (!n || !d) return;
            d.status = 'Sent';
            deliverToInbox(s, d, n.time);
            pushAudit(s, 'ระบบ', 'noti', `ส่งแจ้งเตือนถึง ${d.name} (${d.ch}) — สำเร็จ`);
          });
        }, 1300);
      },

      submitLegacyRequest: (input) => {
        const t = nowIso();
        set((s) => {
          const c = s.contacts.find((x) => x.id === input.cid);
          const req: LegacyRequest = {
            id: uid(),
            cid: input.cid,
            status: 'Pending Review',
            created: t,
            death: input.death,
            note: input.note,
            files: [
              { label: 'ใบมรณะบัตร', name: input.cert },
              { label: 'เอกสารแสดงความสัมพันธ์', name: input.relationDoc },
              { label: 'บัตรประชาชนผู้ยื่น', name: input.idCopy },
            ],
            history: [{ time: t, status: 'Pending Review', by: c?.name || '' }],
          };
          s.requests.unshift(req);
          pushAudit(
            s,
            c?.name || '',
            'legacy',
            'ยื่นคำขอแจ้งการเสียชีวิตพร้อมใบมรณะบัตร → Pending Review',
            'ยังไม่มีการเปิดเผยข้อมูล',
          );
        });
        toast('ส่งคำขอแล้ว · รอเจ้าหน้าที่ตรวจสอบ', 'ok');
      },

      resubmitLegacyRequest: (requestId, fileName, note) => {
        set((s) => {
          const r = s.requests.find((x) => x.id === requestId);
          if (!r) return;
          const by = contactById(s, r.cid)?.name || '';
          r.files.push({ label: 'เอกสารเพิ่มเติม', name: fileName });
          r.status = 'Pending Review';
          r.history.unshift({
            time: nowIso(),
            status: 'Pending Review',
            by,
            reason: 'ส่งเอกสารเพิ่มเติม' + (note ? ': ' + note : ''),
          });
          pushAudit(s, by, 'legacy', 'ส่งเอกสารเพิ่มเติม → Pending Review');
        });
        toast('ส่งเอกสารเพิ่มเติมแล้ว', 'ok');
      },

      addToolCall: (call) => {
        const det = toolCallSummary(call);
        set((s) => {
          s.toolCalls.unshift(clone(call));
          if (s.toolCalls.length > TOOL_CALL_LIMIT) s.toolCalls.length = TOOL_CALL_LIMIT;
          pushAudit(s, 'ระบบ', 'ai', `AI เรียก tool ${call.name} (จำลอง)`, det || undefined);
        });
      },
      openLastMessage: (index) =>
        set((s) => {
          const c = contactById(s, s.actAs);
          const m = c && lastMessagesFor(s, c.id).find((x) => x.index === index);
          if (!c || !m?.isOpen) return;
          pushAudit(s, c.name, 'access', `เปิดความทรงจำสุดท้าย “ถึง ${m.item.to || ''}” (Legacy)`);
        }),
      advanceClockTo: (iso) =>
        set((s) => {
          const gap = new Date(iso).getTime() - demoNow(s);
          if (gap <= 0) return;
          s.clockShift += gap;
          pushAudit(s, 'ระบบ', 'legacy', `ข้ามเวลา (เดโม) ไปวันที่ ${new Date(iso).toLocaleDateString('th-TH')}`);
        }),
      decideRequest: (requestId, status, reason) => {
        const messages: Record<Exclude<RequestStatus, 'Pending Review'>, string> = {
          Approved: 'คำขอได้รับการอนุมัติ สินทรัพย์และข้อมูลทางการเงินที่เจ้าของอนุญาตถูกปลดล็อกแล้ว',
          'Need More Information': 'เจ้าหน้าที่ขอเอกสารเพิ่มเติมสำหรับคำขอของคุณ เปิดแอปเพื่อดูรายละเอียด',
          Rejected: 'คำขอเข้าถึงข้อมูลไม่ได้รับการอนุมัติ เปิดแอปเพื่อดูเหตุผล',
        };
        if (status === 'Pending Review') return;
        set((s) => {
          const r = s.requests.find((x) => x.id === requestId);
          if (!r) return;
          const t = nowIso();
          r.status = status;
          r.reason = reason;
          r.history.unshift({ time: t, status, by: 'เจ้าหน้าที่ตรวจสอบ', reason });
          const requester = contactById(s, r.cid);
          const recipients = status === 'Approved' ? activeContacts(s) : requester ? [requester] : [];
          recipients.forEach((x) =>
            (s.inbox[x.id] = s.inbox[x.id] || []).unshift({ time: t, ch: 'Push Notification', msg: messages[status] }),
          );
          if (status === 'Approved') {
            s.legacy = true;
            activeContacts(s).forEach((x) => {
              const n = lastMessagesFor(s, x.id).length;
              if (n)
                (s.inbox[x.id] = s.inbox[x.id] || []).unshift({
                  time: t,
                  ch: 'Push Notification',
                  msg: `${ownerName(s)} ฝากความทรงจำสุดท้ายถึงคุณ ${n} ข้อความ เปิดแอปเพื่อดู`,
                });
            });
            pushAudit(
              s,
              'เจ้าหน้าที่',
              'legacy',
              `อนุมัติคำขอ → ปลดล็อกสินทรัพย์/ข้อมูลทางการเงินที่อนุญาต ให้ผู้รับรู้ ${activeContacts(s).length} คน`,
              reason,
            );
          } else {
            pushAudit(
              s,
              'เจ้าหน้าที่',
              'legacy',
              `${status === 'Rejected' ? 'ปฏิเสธคำขอ' : 'ขอข้อมูลเพิ่มเติม'} → ${status}`,
              reason,
            );
          }
          pushAudit(s, 'ระบบ', 'noti', `แจ้งผลคำขอถึง ${recipients.map((x) => x.name).join(', ')}`);
        });
      },
    };
  }),
);
