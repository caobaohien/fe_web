import { DynamicForm } from '../../components/DynamicForm'
import type { FieldConfig } from '../../components/fields'
import { Modal } from '../../components/Modal'
import { useUiStore } from '../../stores/uiStore'
import { useCreateOrder } from './hooks'

const fields: FieldConfig[] = [
  { name: 'customerId', label: 'Customer ID', type: 'text', required: true, defaultValue: 'CUS001' },
  { name: 'productId', label: 'Product ID', type: 'text', required: true, defaultValue: 'P001' },
  { name: 'quantity', label: 'Quantity', type: 'number', required: true, min: 1, defaultValue: 1 },
  { name: 'discount', label: 'Discount (0 - 1, optional)', type: 'number', min: 0, max: 1, step: 0.01 },
]

export function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const create = useCreateOrder()
  const showToast = useUiStore((s) => s.showToast)

  return (
    <Modal title="Create order" onClose={onClose}>
      <DynamicForm
        fields={fields}
        submitLabel="Create"
        pending={create.isPending}
        error={create.error?.message}
        onSubmit={(v) =>
          create.mutate(
            {
              customerId: String(v.customerId), productId: String(v.productId), quantity: Number(v.quantity),
              discount: v.discount === '' ? undefined : Number(v.discount),
            },
            {
              onSuccess: () => {
                showToast('Order created', 'success')
                onClose()
              },
            },
          )
        }
      />
    </Modal>
  )
}
