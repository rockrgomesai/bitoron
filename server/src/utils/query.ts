export const qString = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const first = value[0];
    return typeof first === 'string' ? first.trim() : undefined;
  }
  return undefined;
};

export const qDate = (value: unknown): Date | undefined => {
  const s = qString(value);
  if (!s) return undefined;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? undefined : d;
};
