import { useMemo, useState } from 'react'
import { ActionBar, type ButtonHandlers } from '../components/ActionBar'
import { DataTable, type Column } from '../components/DataTable'
import { SearchBar } from '../components/SearchBar'
import { CreateOrderModal } from '../features/orders/CreateOrderModal'
import { useDeleteOrders, useOrders } from '../features/orders/hooks'
import { filterByKeyword } from '../lib/search'
import { useUiStore } from '../stores/uiStore'
import type { Order } from '../types'
import type { PageProps } from './registry'

const LIMIT = 10
const SEARCH_LIMIT = 1000

const formatDate = (iso: string) => new Date(iso).toLocaleString()
const formatTotal = (amount: string) => `${Number(amount).toLocaleString('vi-VN')} ₫`

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order ID', render: (o) => o.orderId },
  { key: 'date', header: 'Created', render: (o) => formatDate(o.createdAt) },
  { key: 'customer', header: 'Customer', render: (o) => o.customer?.name },
  { key: 'email', header: 'Email', render: (o) => o.customer?.email },
  { key: 'total', header: 'Total', render: (o) => formatTotal(o.totalAmount) },
]

const searchableFields = (o: Order) => ({
  exact: [o.orderId, Number(o.totalAmount)],
  text: [
    formatDate(o.createdAt),
    o.createdAt.slice(0, 19),
    o.customer?.name,
    o.customer?.email,
    formatTotal(o.totalAmount),
    Number(o.totalAmount),
  ],
})

export default function OrderListPage({ menu }: PageProps) {
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [selected, setSelected] = useState<number[]>([])
  const [creating, setCreating] = useState(false)
  const showToast = useUiStore((s) => s.showToast)
  const searching = keyword.length > 0
  const { data: orders = [], isPending, error } = useOrders(searching ? 1 : page, searching ? SEARCH_LIMIT : LIMIT)
  const remove = useDeleteOrders()

  const filtered = useMemo(
    () => (searching ? filterByKeyword(orders, keyword, searchableFields) : orders),
    [orders, keyword, searching],
  )
  const rows = searching ? filtered.slice((page - 1) * LIMIT, page * LIMIT) : filtered
  const hasNext = searching ? page * LIMIT < filtered.length : orders.length >= LIMIT

  const handlers: ButtonHandlers = {
    create: { run: () => setCreating(true) },
    delete: {
      disabled: selected.length === 0 || remove.isPending,
      run: () => {
        if (!window.confirm(`Delete ${selected.length} selected order(s)?`)) return
        remove.mutate(selected, {
          onSuccess: () => {
            setSelected([])
            showToast('Deleted', 'success')
          },
          onError: (e) => showToast(e.message, 'error'),
        })
      },
    },
  }

  const applySearch = (nextKeyword: string) => {
    setKeyword(nextKeyword)
    setPage(1)
    setSelected([])
  }

  const goTo = (next: number) => {
    setPage(next)
    setSelected([])
  }

  return (
    <>
      <SearchBar
        placeholder="Search by keyword"
        onSearch={applySearch}
        onReset={() => applySearch('')}
      />
      <div className="panel list-panel">
        <ActionBar buttons={menu.buttons} handlers={handlers} />
        {error && <p className="error list-error">{error.message}</p>}
        <DataTable columns={columns} rows={rows} rowKey={(o) => o.orderId} selected={selected} onSelectedChange={setSelected} loading={isPending} />
        <div className="pager">
          <button className="btn btn-sm btn-default" disabled={page === 1} onClick={() => goTo(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="btn btn-sm btn-default" disabled={!hasNext} onClick={() => goTo(page + 1)}>Next</button>
        </div>
      </div>
      {creating && <CreateOrderModal onClose={() => setCreating(false)} />}
    </>
  )
}
