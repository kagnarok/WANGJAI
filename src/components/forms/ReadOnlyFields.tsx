'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { UNDECIDED } from '@/data/options';
import { isFilled, isVisible } from '@/lib/form-validation';
import { formatDate } from '@/lib/format';
import { useDemoStore } from '@/store/demo-store';
import type { Ctx, FieldDef } from '@/types/schema';
import type { Contact } from '@/types/domain';

const contactName = (contacts: Contact[], id: string) => contacts.find((c) => c.id === id)?.name || '—';

function ValueText({
  field: f,
  value: v,
  contacts,
}: {
  field: FieldDef;
  value: unknown;
  contacts: Contact[];
}): ReactNode {
  if (!isFilled(v)) return <span className="mut">—</span>;
  if (v === UNDECIDED) return <span className="chip c-warn">{UNDECIDED}</span>;
  if (f.t === 'contacts') return (v as string[]).map((id) => contactName(contacts, id)).join(', ');
  if (f.t === 'contact') return contactName(contacts, v as string);
  if (f.t === 'file')
    return (
      <>
        <Icon name="file" size={14} /> {(v as { name: string }).name}
      </>
    );
  if (f.t === 'date') return formatDate(v as string);
  if (f.mask) return String(v).replace(/^(\d-\d{4})-\d{5}-\d{2}/, '$1-xxxxx-xx');
  if (f.t === 'number') return Number(v).toLocaleString('th-TH');
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

interface ReadOnlyFieldsProps {
  fields: FieldDef[];
  ctx: Ctx | undefined;
}

/** Read-only rendering of a schema and its values (used by trusted contacts). */
export function ReadOnlyFields({ fields, ctx }: ReadOnlyFieldsProps) {
  const contacts = useDemoStore((s) => s.contacts);
  const c = ctx || {};
  return (
    <>
      {fields.map((f, idx) => {
        if (!isVisible(f, c)) return null;
        if (f.t === 'group')
          return (
            <h4 className="vgrp" key={idx}>
              {f.l}
            </h4>
          );
        if (f.t === 'note' || !f.k) return null;
        if (f.t === 'list') {
          const items: Ctx[] = c[f.k] || [];
          return (
            <div className="mt" key={f.k}>
              <b className="sm">{f.l}</b>
              {items.length ? (
                items.map((it, i) => (
                  <div className="vitem" key={i}>
                    <ReadOnlyFields fields={f.fields || []} ctx={it} />
                  </div>
                ))
              ) : (
                <p className="mut sm" style={{ margin: '4px 0' }}>
                  ไม่มีรายการ
                </p>
              )}
            </div>
          );
        }
        return (
          <div className="vrow" key={f.k}>
            <span>{f.l}</span>
            <b>
              <ValueText field={f} value={c[f.k]} contacts={contacts} />
            </b>
          </div>
        );
      })}
    </>
  );
}
