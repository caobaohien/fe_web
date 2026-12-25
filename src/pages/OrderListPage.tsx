import { useState } from 'react'
import { ActionBar, type ButtonHandlers } from '../components/ActionBar'
import { DataTable, type Column } from '../components/DataTable'
import { CreateOrderModal } from '../features/orders/CreateOrderModal'
import { useDeleteOrders, useOrders } from '../features/orders/hooks'
import { useUiStore } from '../stores/uiStore'
import type { Order } from '../types'
import type { PageProps } from './registry'

const LIMIT = 10

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order ID', render: (o) => o.orderId },
  { key: 'date', header: 'Created', render: (o) => new Date(o.createdAt).toLocaleString() },
  { key: 'customer', header: 'Customer', render: (o) => o.customer?.name },
  { key: 'email', header: 'Email', render: (o) => o.customer?.email },
  { key: 'total', header: 'Total', render: (o) => `${Number(o.totalAmount).toLocaleString('vi-VN')} ₫` },
]

export default function OrderListPage({ menu }: PageProps) {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<number[]>([])
  const [creating, setCreating] = useState(false)
  const showToast = useUiStore((s) => s.showToast)
  const { data: orders = [], isPending, error } = useOrders(page, LIMIT)
  const remove = useDeleteOrders()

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

  const goTo = (next: number) => {
    setPage(next)
    setSelected([])
  }

  return (
    <>
      <ActionBar buttons={menu.buttons} handlers={handlers} />
      {error && <p className="error">{error.message}</p>}
      <DataTable columns={columns} rows={orders} rowKey={(o) => o.orderId} selected={selected} onSelectedChange={setSelected} loading={isPending} />
      <div className="pager">
        <button className="btn btn-sm btn-default" disabled={page === 1} onClick={() => goTo(page - 1)}>Previous</button>
        <span>Page {page}</span>
        <button className="btn btn-sm btn-default" disabled={orders.length < LIMIT} onClick={() => goTo(page + 1)}>Next</button>
      </div>
      {creating && <CreateOrderModal onClose={() => setCreating(false)} />}
    </>
  )
}
