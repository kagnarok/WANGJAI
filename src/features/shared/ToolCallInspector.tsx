'use client';
import { useState } from 'react';
import { Chip } from '@/components/ui/Chip';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { formatDateTime } from '@/lib/format';
import { listTools } from '@/mcp/client';
import { prettyJson, requestEnvelope, responseEnvelope } from '@/mcp/envelope';
import { useDemoStore } from '@/store/demo-store';
import type { ToolCall } from '@/types/domain';

function CallStatus({ call }: { call: ToolCall }) {
  if (call.error) return <Chip tone="c-bad">JSON-RPC error {call.error.code}</Chip>;
  if (call.result?.isError) return <Chip tone="c-bad">isError</Chip>;
  return <Chip tone="c-ok">สำเร็จ</Chip>;
}

/** Shows the simulated MCP JSON-RPC traffic recorded for one screen context (newest first). */
export function ToolCallInspector({ contextId, title }: { contextId: string; title?: string }) {
  const all = useDemoStore((s) => s.toolCalls);
  const calls = all.filter((c) => c.contextId === contextId);
  const [showTools, setShowTools] = useState(false);
  return (
    <details className="insp">
      <summary>
        <span>{title ?? 'AI เรียก tool อะไร (MCP จำลอง)'}</span> <DemoBadge /> <Chip>{calls.length} ครั้ง</Chip>
      </summary>
      <div className="stk">
        {calls.length ? (
          calls.map((c) => (
            <div key={c.id} className="insp-call">
              <div className="fl insp-h">
                <b className="insp-n">{c.name}</b>
                <CallStatus call={c} />
              </div>
              <p className="xs mut">
                {formatDateTime(c.started)} · {c.ms} ms · id {c.seq}
              </p>
              <p className="xs mut">request</p>
              <pre>{prettyJson(requestEnvelope(c))}</pre>
              <p className="xs mut">response</p>
              <pre>{prettyJson(responseEnvelope(c))}</pre>
            </div>
          ))
        ) : (
          <p className="mut sm">ยังไม่มีการเรียก tool</p>
        )}
        <button type="button" className="btn ghost sm" aria-expanded={showTools} onClick={() => setShowTools((v) => !v)}>
          {showTools ? 'ซ่อนรายชื่อ tool' : 'ดูรายชื่อ tool ทั้งหมด'}
        </button>
        {showTools && <pre>{prettyJson(listTools())}</pre>}
      </div>
    </details>
  );
}
