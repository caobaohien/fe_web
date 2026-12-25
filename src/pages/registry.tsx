import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { MenuItem } from '../types'

export interface PageProps {
  menu: MenuItem
}

/**
 * Maps the `component` key stored in the menu table to a page. Adding a screen = add a row in `menu`
 * + one line here; routes and sidebar are generated from the menu data.
 */
const pages: Record<string, LazyExoticComponent<ComponentType<PageProps>>> = {
  OrderListPage: lazy(() => import('./OrderListPage')),
}

export function DynamicPage({ menu }: PageProps) {
  const Page = pages[menu.component]
  return Page ? <Page menu={menu} /> : <p className="error">No page registered for "{menu.component}".</p>
}
