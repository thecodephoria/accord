export function formatVnDate(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}
