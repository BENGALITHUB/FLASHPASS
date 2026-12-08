/*
 * What one pass to an event costs, as shown everywhere on the site (hero, event card, phone
 * booking bar, header). Prices include the platform fee.
 *
 * - One ticket type: that type's price.
 * - Several ticket types: the cheapest one, with isFrom = true when the prices differ
 *   (so the label reads "from ₹X").
 * - No ticket types: the event's base price.
 */
export function eventPrice(ev) {
  const tiers = ev?.ticketTiers || [];
  const eventFeeRupees = Number(ev?.platformFeeRupees) || 0;
  const tierTotal = (t) =>
    (Number(t.pricePaise) || 0) / 100 + (t.platformFeePaise ?? Math.round(eventFeeRupees * 100)) / 100;

  const soloTier = tiers.length === 1 ? tiers[0] : null;
  let totalAmountNum;
  let isFrom = false;
  if (tiers.length > 1) {
    const totals = tiers.map(tierTotal);
    totalAmountNum = Math.min(...totals);
    isFrom = new Set(totals).size > 1;
  } else if (soloTier) {
    totalAmountNum = tierTotal(soloTier);
  } else {
    totalAmountNum = (Number(ev?.basePriceRupees) || 0) + eventFeeRupees;
  }

  return {
    soloTier,
    isFrom,
    totalAmountNum,
    priceLabel: totalAmountNum % 1 ? totalAmountNum.toFixed(2) : String(totalAmountNum),
    totalRupees: totalAmountNum.toFixed(2)
  };
}

// "₹50" or "from ₹50"
export function eventPriceText(ev) {
  const p = eventPrice(ev);
  return `${p.isFrom ? 'from ' : ''}₹${p.priceLabel}`;
}
