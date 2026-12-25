import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, post } from '../../lib/api'
import type { Order } from '../../types'

export const useOrders = (page: number, limit: number) =>
  useQuery({
    queryKey: ['orders', page, limit],
    queryFn: async () => (await api<{ orders?: Order[] }>(`/orders?page=${page}&limit=${limit}`)).orders ?? [],
    placeholderData: keepPreviousData,
  })

export interface CreateOrderInput {
  customerId: string
  productId: string
  quantity: number
  discount?: number
}

export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ customerId, productId, quantity, discount }: CreateOrderInput) =>
      post('/orders', { customerId, items: [{ id: productId, quantity, discount }] }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })
}

export function useDeleteOrders() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: number[]) => Promise.all(ids.map((id) => api<void>(`/orders/${id}`, { method: 'DELETE' }))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })
}
