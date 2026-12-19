const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
})

/** Formats a number as Philippine pesos, e.g. 650 → "₱650.00". */
export function formatPeso(amount: number): string {
  return pesoFormatter.format(amount)
}

/** Formats a weight in grams, e.g. 250 → "250 g", 1000 → "1 kg". */
export function formatWeight(grams: number): string {
  return grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`
}
