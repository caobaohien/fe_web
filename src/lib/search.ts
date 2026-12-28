const normalize = (value: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')

export interface SearchFields {
  /** Exact-match numeric values (e.g. IDs, numeric totals) checked first for pure-number queries. */
  exact?: unknown[]
  /** Text, date, and formatted display values matched by substring. */
  text: unknown[]
}

/**
 * Filters rows by keyword across columns.
 * Pure integer queries (e.g. "12") match `exact` fields first so searching an ID
 * does not match unrelated dates/timestamps like "12/1/2026".
 */
export function filterByKeyword<T>(rows: T[], keyword: string, getFields: (row: T) => SearchFields): T[] {
  const q = normalize(keyword.trim())
  if (!q) return rows

  if (/^\d+$/.test(q)) {
    const exactMatches = rows.filter((row) => (getFields(row).exact ?? []).some((v) => normalize(v) === q))
    if (exactMatches.length > 0) return exactMatches
    return q.length >= 4
      ? rows.filter((row) => getFields(row).text.some((v) => normalize(v).includes(q)))
      : []
  }

  return rows.filter((row) => {
    const { exact = [], text } = getFields(row)
    return [...exact, ...text].some((v) => normalize(v).includes(q))
  })
}
