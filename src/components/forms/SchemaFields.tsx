'use client';

import { Icon } from '@/components/ui/Icon';
import { ChoiceButton } from '@/components/ui/ChoiceButton';
import { Callout } from '@/components/ui/Callout';
import { MediaPlayer, isPlayable, toFileValue } from '@/components/ui/MediaPlayer';
import { isVisible } from '@/lib/form-validation';
import { today } from '@/lib/format';
import { activeContacts } from '@/store/selectors';
import { useDemoStore } from '@/store/demo-store';
import type { Ctx, FieldDef } from '@/types/schema';
import type { FormApi } from './useFormDraft';

const ALWAYS_FULL = ['textarea', 'radio', 'checks', 'contacts', 'list'];

interface SchemaFieldsProps {
  fields: FieldDef[];
  ctx: Ctx | undefined;
  api: FormApi;
  /** Dotted path of `ctx` inside the form draft (used for list items). */
  prefix?: string;
}

/** Renders a schema (see `data/sections.ts`) as editable form fields. */
export function SchemaFields({ fields, ctx, api, prefix = '' }: SchemaFieldsProps) {
  const c = ctx || {};
  return (
    <>
      {fields.map((f, idx) =>
        isVisible(f, c) ? <Field key={f.k ?? `${f.t}-${idx}`} field={f} ctx={c} api={api} prefix={prefix} /> : null,
      )}
    </>
  );
}

function Field({ field: f, ctx, api, prefix }: { field: FieldDef; ctx: Ctx; api: FormApi; prefix: string }) {
  const contacts = activeContacts(useDemoStore());
  if (f.t === 'group') return <h3 className="grp full">{f.l}</h3>;
  if (f.t === 'note')
    return (
      <Callout tone={f.w ? 'warn' : 'info'} className="fnote full">
        {f.x}
      </Callout>
    );

  const key = f.k as string;
  const path = prefix ? `${prefix}.${key}` : key;
  const value = ctx[key];
  const error = api.errors[path];
  const cls = `fld ${f.full || ALWAYS_FULL.includes(f.t) ? 'full' : ''} ${error ? 'err' : ''} ${f.flag ? 'flag' : ''}`
    .replace(/\s+/g, ' ')
    .trim();
  const label = (
    <span>
      {f.l}
      {f.req && (
        <>
          {' '}
          <i>*</i>
        </>
      )}
    </span>
  );
  const footer = (
    <>
      {f.flag && (
        <small className="flg">
          <Icon name="alert" size={13} /> {f.flag}
        </small>
      )}
      {f.hint && <small className="hint">{f.hint}</small>}
      {error && <small className="em">{error}</small>}
    </>
  );

  switch (f.t) {
    case 'list': {
      const items: Ctx[] = value || [];
      return (
        <div className="lst full" id={`L-${path}`}>
          <div className="lst-h">
            <b>
              {f.l}
              {f.req && <i style={{ color: 'var(--bad)', fontStyle: 'normal' }}> *</i>}
            </b>
            <span className="mut sm">{items.length} รายการ</span>
          </div>
          {items.length ? (
            items.map((it, i) => {
              const title = f.title?.(it);
              const phone = f.call ? (it[f.call] as string | undefined) : undefined;
              return (
                <div className="item" key={i}>
                  <div className="item-h">
                    <span>
                      {f.one} {i + 1}
                      {title ? ` · ${title}` : ''}
                    </span>
                    <div>
                      {phone && (
                        <a
                          className="ibtn"
                          href={`tel:${phone.replace(/[^\d]/g, '')}`}
                          title={`โทร ${phone}`}
                          aria-label={`โทร ${phone}`}
                        >
                          <Icon name="phone" size={17} />
                        </a>
                      )}
                      {f.order && (
                        <button
                          type="button"
                          className="ibtn"
                          aria-label="เลื่อนขึ้น"
                          disabled={!i}
                          onClick={() => api.moveItemUp(`${path}.${i}`)}
                        >
                          <Icon name="up" size={17} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="ibtn"
                        aria-label="ลบ"
                        onClick={() => api.removeItem(`${path}.${i}`)}
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </div>
                  <div className="fgrid">
                    <SchemaFields fields={f.fields || []} ctx={it} api={api} prefix={`${path}.${i}`} />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-s">
              ยังไม่มี{f.one} — กด “เพิ่ม{f.one}” เพื่อเริ่มบันทึก
            </div>
          )}
          <button type="button" className="btn ghost sm" onClick={() => api.addItem(path)}>
            <Icon name="plus" size={17} /> เพิ่ม{f.one}
          </button>
        </div>
      );
    }
    case 'radio':
      return (
        <div className={cls} role="radiogroup">
          {label}
          <div className="opts">
            {(f.opts || []).map((o) => (
              <ChoiceButton
                key={o}
                kind="radio"
                value={o}
                selected={value === o}
                onClick={() => api.toggleChoice(path, o)}
              >
                {o}
              </ChoiceButton>
            ))}
          </div>
          {footer}
        </div>
      );
    case 'checks':
      return (
        <div className={cls}>
          {label}
          <div className="opts">
            {(f.opts || []).map((o) => (
              <ChoiceButton
                key={o}
                kind="checkbox"
                value={o}
                selected={(value || []).includes(o)}
                onClick={() => api.toggleMember(path, o)}
              >
                {o}
              </ChoiceButton>
            ))}
          </div>
          {footer}
        </div>
      );
    case 'contacts':
      return (
        <div className={cls}>
          {label}
          <div className="opts">
            {contacts.length ? (
              contacts.map((c) => (
                <ChoiceButton
                  key={c.id}
                  kind="checkbox"
                  selected={(value || []).includes(c.id)}
                  onClick={() => api.toggleMember(path, c.id)}
                >
                  {c.name}
                </ChoiceButton>
              ))
            ) : (
              <span className="mut sm">ยังไม่มีผู้รับรู้ — เพิ่มได้ที่เมนูผู้รับรู้</span>
            )}
          </div>
          {footer}
        </div>
      );
    case 'contact':
    case 'select': {
      const options =
        f.t === 'contact'
          ? contacts.map((c) => ({ value: c.id, label: c.name }))
          : (f.opts || []).map((o) => ({ value: o, label: o }));
      return (
        <label className={cls}>
          {label}
          <select value={value ?? ''} onChange={(e) => api.setValue(path, e.target.value)}>
            <option value="">— เลือก —</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {footer}
        </label>
      );
    }
    case 'textarea':
      return (
        <label className={cls}>
          {label}
          <textarea value={value ?? ''} placeholder={f.ph || ''} onChange={(e) => api.setValue(path, e.target.value)} />
          {footer}
        </label>
      );
    case 'file':
      return (
        <div className={cls}>
          {label}
          <label className="file">
            <Icon name="upload" size={18} />
            <span>{value?.name ? <b>{value.name}</b> : <span className="mut">เลือกไฟล์ (จำลองการอัปโหลด)</span>}</span>
            <input
              type="file"
              accept={f.accept}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) api.setValue(path, toFileValue(file));
              }}
            />
          </label>
          {isPlayable(value) && <MediaPlayer file={value} />}
          {footer}
        </div>
      );
    default:
      return (
        <label className={cls}>
          {label}
          <input
            type={f.t === 'number' ? 'text' : f.t}
            inputMode={f.t === 'number' || f.t === 'tel' ? 'numeric' : undefined}
            value={value ?? ''}
            placeholder={f.ph || ''}
            max={f.t === 'date' && f.past ? today() : undefined}
            onChange={(e) => api.setValue(path, e.target.value)}
          />
          {footer}
        </label>
      );
  }
}
