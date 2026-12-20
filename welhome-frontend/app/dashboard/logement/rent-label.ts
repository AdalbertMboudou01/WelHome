/** « À partir de 300,76 €/mois », ou null si la source ne donne pas de loyer. */
export function rentLabel(rentMin: number | null): string | null {
  if (rentMin === null) return null
  const amount = rentMin.toLocaleString("fr-FR", {
    minimumFractionDigits: Number.isInteger(rentMin) ? 0 : 2,
    maximumFractionDigits: 2,
  })
  return `À partir de ${amount} €/mois`
}
