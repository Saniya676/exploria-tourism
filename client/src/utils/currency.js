const USD_TO_INR_RATE = 83;

export function toINR(baseAmount) {
  const numeric = Number(baseAmount || 0);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round((numeric * USD_TO_INR_RATE) / 100) * 100;
}

export function formatINR(baseAmount, { convertFromBase = true } = {}) {
  const value = convertFromBase ? toINR(baseAmount) : Math.round(Number(baseAmount || 0));
  return `₹${value.toLocaleString('en-IN')}`;
}

/**
 * Ensures booking totals always match unitINR * travelers_count
 * across cards, drawers, checkout pages, and booking history.
 */
export function formatBookingTotalINR(totalBaseAmount, travelersCount = 1) {
  const count = Math.max(1, Number(travelersCount) || 1);
  const unitBase = Number(totalBaseAmount || 0) / count;
  const totalINR = toINR(unitBase) * count;
  return `₹${totalINR.toLocaleString('en-IN')}`;
}

export function formatINRHourly(baseHourly) {
  const numeric = Number(baseHourly || 25);
  const rounded = Math.round((numeric * USD_TO_INR_RATE) / 50) * 50;
  return `₹${rounded.toLocaleString('en-IN')}`;
}
