const calculateEcoImpact = (items = []) => {
  let totalWeightKg = 0;
  let co2SavedKg = 0;

  for (const item of items) {
    const qty = Number(item.quantity || 0);
    const weightPerUnit = Number(item.weightPerUnitKg ?? item.weight_per_unit_kg ?? 1);
    const ecoFactor = Number(item.ecoFactor ?? item.eco_factor ?? 1);

    const itemWeight = qty * weightPerUnit;
    totalWeightKg += itemWeight;
    co2SavedKg += itemWeight * ecoFactor;
  }

  const roundedWeight = Number(totalWeightKg.toFixed(3));
  const roundedCo2 = Number(co2SavedKg.toFixed(3));
  const ecoImpactScore = Number((roundedCo2 * 20).toFixed(2));

  return {
    totalWeightKg: roundedWeight,
    co2SavedKg: roundedCo2,
    ecoImpactScore,
  };
};

module.exports = { calculateEcoImpact };
