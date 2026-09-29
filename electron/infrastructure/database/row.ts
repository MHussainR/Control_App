export type DbRow = Record<string, unknown>;

export function asRow(value: unknown): DbRow {
  return value as DbRow;
}
