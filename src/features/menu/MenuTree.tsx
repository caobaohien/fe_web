import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import type { MenuNode } from './menu'

const INDENT = 14

/** Recursive: a node with children is a collapsible group that renders MenuTree again for its children. */
function MenuTreeNode({ node }: { node: MenuNode }) {
  const [open, setOpen] = useState(true)
  const style = { paddingLeft: 16 + (node.level - 1) * INDENT }

  if (node.children.length === 0) {
    return node.path ? (
      <NavLink to={node.path} className="menu-link" style={style}>
        {node.name}
      </NavLink>
    ) : null
  }
  return (
    <>
      <button type="button" className="menu-group" style={style} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {node.name}
        <span className={open ? 'chevron open' : 'chevron'} aria-hidden>›</span>
      </button>
      {open && <MenuTree nodes={node.children} />}
    </>
  )
}

export function MenuTree({ nodes }: { nodes: MenuNode[] }) {
  return (
    <ul className="menu-list">
      {nodes.map((n) => (
        <li key={n.id}>
          <MenuTreeNode node={n} />
        </li>
      ))}
    </ul>
  )
}
