'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { clone } from '@/lib/format';
import { getPath, setPath } from '@/lib/paths';
import type { Ctx } from '@/types/schema';

export interface FormApi {
  draft: Ctx;
  errors: Record<string, string>;
  setErrors: (e: Record<string, string>) => void;
  /** True when the draft differs from the initial value. */
  dirty: boolean;
  setValue: (path: string, value: unknown) => void;
  /** Single choice: choosing the selected option again clears it. */
  toggleChoice: (path: string, value: string) => void;
  /** Multi choice: adds or removes `value` from the array at `path`. */
  toggleMember: (path: string, value: string) => void;
  addItem: (path: string) => void;
  /** `path` points at the list item (`items.2`). */
  removeItem: (path: string) => void;
  moveItemUp: (path: string) => void;
}

const splitItemPath = (path: string): [listPath: string, index: number] => {
  const ks = path.split('.');
  const index = +ks.pop()!;
  return [ks.join('.'), index];
};

/** State for a schema-driven form: draft, errors, dirty flag and the edit operations. */
export function useFormDraft(initial: Ctx): FormApi {
  const original = useRef<string>(JSON.stringify(initial));
  const [draft, setDraft] = useState<Ctx>(() => clone(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const edit = useCallback((path: string, fn: (d: Ctx) => void) => {
    setDraft((prev) => {
      const next = clone(prev);
      fn(next);
      return next;
    });
    setErrors((prev) => {
      if (!(path in prev)) return prev;
      const { [path]: _removed, ...rest } = prev;
      return rest;
    });
  }, []);

  return useMemo<FormApi>(
    () => ({
      draft,
      errors,
      setErrors,
      dirty: JSON.stringify(draft) !== original.current,
      setValue: (path, value) => edit(path, (d) => setPath(d, path, value)),
      toggleChoice: (path, value) =>
        edit(path, (d) => setPath(d, path, getPath(d, path) === value ? undefined : value)),
      toggleMember: (path, value) =>
        edit(path, (d) => {
          const arr = [...((getPath(d, path) as string[] | undefined) || [])];
          const i = arr.indexOf(value);
          if (i < 0) arr.push(value);
          else arr.splice(i, 1);
          setPath(d, path, arr);
        }),
      addItem: (path) =>
        edit(path, (d) => {
          const arr = (getPath(d, path) as Ctx[] | undefined) || [];
          arr.push({});
          setPath(d, path, arr);
        }),
      removeItem: (path) =>
        edit(path, (d) => {
          const [listPath, i] = splitItemPath(path);
          (getPath(d, listPath) as Ctx[]).splice(i, 1);
        }),
      moveItemUp: (path) =>
        edit(path, (d) => {
          const [listPath, i] = splitItemPath(path);
          const arr = getPath(d, listPath) as Ctx[];
          if (i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        }),
    }),
    [draft, errors, edit],
  );
}
