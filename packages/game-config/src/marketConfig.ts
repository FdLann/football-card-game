export const MARKET_CONFIG = {
  TAX_RATE: 0.05, // 5% Market Transfer Tax
  MIN_LISTING_PRICE: 100,
  MAX_LISTING_PRICE: 5000000,
  DEFAULT_LISTING_HOURS: 24,
  MAX_ACTIVE_LISTINGS_PER_USER: 10,
};

export function calculateNetProceeds(salePrice: number): { netProceeds: number; taxAmount: number } {
  const taxAmount = Math.floor(salePrice * MARKET_CONFIG.TAX_RATE);
  const netProceeds = salePrice - taxAmount;
  return { netProceeds, taxAmount };
}
