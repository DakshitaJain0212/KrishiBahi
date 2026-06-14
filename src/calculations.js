/**
 * Calculates all read-only fields based on purchase entry inputs.
 * Weight = (Bags * 60) + (Paseri * 5)
 * Gross Amount = (Weight * Rate) / 100
 * Tulai = Bags * TulaiRate
 * Net Amount = Gross Amount - Tulai
 * Muddat Amount = Net Amount * (MuddatPercent / 100)
 * Final Amount = Net Amount - Muddat Amount
 */
export function calculatePurchaseFields({
  bags = 0,
  paseri = 0,
  rate = 0,
  muddatPercent = 2,
  tulaiRate = 8.5
}) {
  const parsedBags = Math.max(0, parseInt(bags) || 0);
  const parsedPaseri = Math.max(0, parseFloat(paseri) || 0);
  const parsedRate = Math.max(0, parseFloat(rate) || 0);
  const parsedMuddatPercent = Math.max(0, parseFloat(muddatPercent) === 0 ? 0 : parseFloat(muddatPercent) || 2);
  const parsedTulaiRate = Math.max(0, parseFloat(tulaiRate) === 0 ? 0 : parseFloat(tulaiRate) || 8.5);

  // Weight Calculation: Bags * 60 + Paseri * 5
  const weight = (parsedBags * 60) + (parsedPaseri * 5);

  // Gross Amount = (Weight * Rate) / 100
  const grossAmount = (weight * parsedRate) / 100;

  // Tulai = Effective Bags * TulaiRate (Paseri > 5 rounds up effective bags by +1)
  const effectiveBags = parsedPaseri > 5 ? parsedBags + 1 : parsedBags;
  const tulai = effectiveBags * parsedTulaiRate;

  // Net Amount = Gross Amount - Tulai
  const netAmount = grossAmount - tulai;

  // Muddat Amount = Net Amount * (MuddatPercent / 100)
  const muddatAmount = netAmount * (parsedMuddatPercent / 100);

  // Final Payable Amount = Net Amount - Muddat Amount
  const finalAmount = netAmount - muddatAmount;

  return {
    bags: parsedBags,
    paseri: parsedPaseri,
    rate: parsedRate,
    muddatPercent: parsedMuddatPercent,
    weight,
    grossAmount: Number(grossAmount.toFixed(2)),
    tulai: Number(tulai.toFixed(2)),
    netAmount: Number(netAmount.toFixed(2)),
    muddatAmount: Number(muddatAmount.toFixed(2)),
    finalAmount: Number(finalAmount.toFixed(2))
  };
}
