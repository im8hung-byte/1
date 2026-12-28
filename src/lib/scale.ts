/** The selling price stays on this scale. 100 is the counted price. It does not move until a mark is chosen. */
export const PRICE_SCALE = { min: 50, max: 200, step: 5, base: 100 } as const;

export function snapScale(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(n)) return null;
  if (n < PRICE_SCALE.min || n > PRICE_SCALE.max || n % PRICE_SCALE.step !== 0) return null;
  return n;
}

export function scaleOrBase(value: unknown) {
  return snapScale(value) ?? PRICE_SCALE.base;
}
