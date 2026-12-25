import { Suspense, useEffect, useMemo } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useLogout } from '../auth/hooks'
import { buildTree, useCurrentMenu, useMenus } from '../features/menu/menu'
import { MenuTree } from '../features/menu/MenuTree'
import { DynamicPage } from '../pages/registry'
import { useAuthStore } from '../stores/authStore'
import { useUiStore } from '../stores/uiStore'

export default function AppLayout() {
  const user = useAuthStore((s) => s.user)
  const sidebarOpen = useUiStore((s) => s.sidebarOpen)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const logout = useLogout()
  const { data: menus = [], isPending, error } = useMenus()

  const tree = useMemo(() => buildTree(menus), [menus])
  const pages = useMemo(() => menus.filter((m) => m.path && m.component), [menus])
  const current = useCurrentMenu(menus)

  // Browser tab: URL = menu path (routes below), title = menu name.
  useEffect(() => {
    document.title = current?.name ?? 'Order Management'
  }, [current])

  return (
    <div className={sidebarOpen ? 'shell' : 'shell collapsed'}>
      <aside className="sidebar">
        <div className="brand">Order Management</div>
        <MenuTree nodes={tree} />
      </aside>
      <div className="main">
        <header className="header">
          <button type="button" className="icon-btn" onClick={toggleSidebar} aria-label="Toggle menu">☰</button>
          <h1>{current?.name}</h1>
          <span className="user">{user?.firstName} {user?.lastName}</span>
          <button className="btn btn-sm btn-default" onClick={() => logout.mutate()}>Logout</button>
        </header>
        <main className="content">
          {error && <p className="error">{error.message}</p>}
          {!isPending && (
            <Suspense fallback={<p>Loading…</p>}>
              <Routes>
                {pages.map((m) => (
                  <Route key={m.id} path={m.path} element={<DynamicPage menu={m} />} />
                ))}
                <Route path="*" element={pages[0] ? <Navigate to={pages[0].path} replace /> : <p>No menu available.</p>} />
              </Routes>
            </Suspense>
          )}
        </main>
      </div>
    </div>
  )
}
