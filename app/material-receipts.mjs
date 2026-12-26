export function sumReceivedQuantities(materials, transactions) {
  const totals = Object.fromEntries(materials.map(({ id }) => [id, 0]));

  for (const transaction of transactions) {
    if (transaction.type !== "purchase" || !Object.hasOwn(totals, transaction.materialId)) continue;
    const quantity = Number(transaction.quantity);
    if (Number.isFinite(quantity) && quantity > 0) {
      totals[transaction.materialId] += quantity;
    }
  }

  return totals;
}
