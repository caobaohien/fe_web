import { useQuery } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'
import { api } from '../../lib/api'
import type { MenuItem } from '../../types'

export interface MenuNode extends MenuItem {
  children: MenuNode[]
}

export const useMenus = () =>
  useQuery({
    queryKey: ['menus'],
    queryFn: async () => (await api<{ menus?: MenuItem[] }>('/menus')).menus ?? [],
    staleTime: 5 * 60_000,
  })

/** Flat depth-first list (parent before children) -> nested tree. */
export function buildTree(items: MenuItem[]): MenuNode[] {
  const nodes = new Map(items.map((m) => [m.id, { ...m, children: [] } as MenuNode]))
  const roots: MenuNode[] = []
  nodes.forEach((n) => (n.parentId == null ? roots : nodes.get(n.parentId)?.children)?.push(n))
  return roots
}

export function useCurrentMenu(menus: MenuItem[]) {
  const { pathname } = useLocation()
  return menus.find((m) => m.path === pathname)
}
