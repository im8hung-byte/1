/** Catalogue price must clear a target margin after a 2.5% fee, rounded up to the dollar. */
export function policyPrice(burden: number, target = 15, base = 0) {
  if (![burden, target, base].every(Number.isSafeInteger) || burden < 0 || base < 0 || target < 0 || target > 80) return null;
  let price = Math.max(base, Math.ceil((10000 * burden) / (9750 - 100 * target)));
  while ((price - burden - Math.ceil(price / 40)) * 100 < price * target) price += 1;
  return price;
}
