export const warehouse = 'warehouse';

export function stockAt(product, location = warehouse) {
  if (product.locations) return Number(product.locations[location] || 0);
  return location === warehouse ? Number(product.stock || 0) : 0;
}

export function adjustStock(product, location, delta) {
  const current = stockAt(product, location);
  const amount = Math.round((current + delta) * 1000) / 1000;
  if (!Number.isFinite(amount) || amount < 0 || amount > 1000000) throw Error('Existencia insuficiente o inválida en la ubicación.');
  product.locations ??= { [warehouse]: Number(product.stock || 0) };
  if (amount) product.locations[location] = amount;
  else delete product.locations[location];
  product.stock = Math.round(Object.values(product.locations).reduce((sum, value) => sum + Number(value), 0) * 1000) / 1000;
}
