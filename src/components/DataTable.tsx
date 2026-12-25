import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
}

interface Props<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => number
  selected: number[]
  onSelectedChange: (keys: number[]) => void
  loading?: boolean
}

/** Config-driven table with row selection; pages only describe their columns. */
export function DataTable<T>({ columns, rows, rowKey, selected, onSelectedChange, loading }: Props<T>) {
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(rowKey(r)))
  const toggle = (key: number) =>
    onSelectedChange(selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key])

  return (
    <table className="table">
      <thead>
        <tr>
          <th className="col-check">
            <input
              type="checkbox" aria-label="Select all" checked={allSelected}
              onChange={() => onSelectedChange(allSelected ? [] : rows.map(rowKey))}
            />
          </th>
          {columns.map((c) => <th key={c.key}>{c.header}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)} className={selected.includes(rowKey(row)) ? 'selected' : undefined}>
            <td className="col-check">
              <input type="checkbox" aria-label="Select row" checked={selected.includes(rowKey(row))} onChange={() => toggle(rowKey(row))} />
            </td>
            {columns.map((c) => <td key={c.key}>{c.render(row)}</td>)}
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={columns.length + 1} className="empty">{loading ? 'Loading…' : 'No data'}</td>
          </tr>
        )}
      </tbody>
    </table>
  )
}
