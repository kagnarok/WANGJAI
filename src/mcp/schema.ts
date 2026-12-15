import type { JsonSchema, JsonSchemaType } from './types';

/** JSON type name of a value; non-JSON values (undefined, function, NaN…) keep their JS name. */
const typeOf = (value: unknown): string => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'non-finite number';
    return Number.isInteger(value) ? 'integer' : 'number';
  }
  return typeof value;
};

const matchesType = (expected: JsonSchemaType, value: unknown): boolean => {
  const actual = typeOf(value);
  return actual === expected || (expected === 'number' && actual === 'integer');
};

/**
 * Checks `value` against a small JSON Schema subset (type, properties, required, enum, items).
 * Returns the first problem as a Thai message, or `null` when the value is valid.
 */
export function validate(schema: JsonSchema, value: unknown, path = 'input'): string | null {
  if (schema.type && !matchesType(schema.type, value)) {
    return `${path} ต้องเป็นชนิด ${schema.type} แต่ได้รับ ${typeOf(value)}`;
  }
  if (schema.enum && !schema.enum.some((option) => Object.is(option, value))) {
    return `${path} ต้องเป็นค่าใดค่าหนึ่งใน ${JSON.stringify(schema.enum)}`;
  }
  if (Array.isArray(value) && schema.items) {
    for (let i = 0; i < value.length; i++) {
      const problem = validate(schema.items, value[i], `${path}[${i}]`);
      if (problem) return problem;
    }
  }
  if (typeOf(value) === 'object' && (schema.required || schema.properties)) {
    const record = value as Record<string, unknown>;
    for (const key of schema.required ?? []) {
      if (!Object.prototype.hasOwnProperty.call(record, key) || record[key] === undefined) {
        return `ไม่พบค่าที่จำเป็น ${path}.${key}`;
      }
    }
    for (const [key, child] of Object.entries(schema.properties ?? {})) {
      if (record[key] === undefined) continue;
      const problem = validate(child, record[key], `${path}.${key}`);
      if (problem) return problem;
    }
  }
  return null;
}
