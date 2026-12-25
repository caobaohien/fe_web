export interface User {
  id: string
  firstName: string
  lastName: string
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  expiresIn: number
  user: User
}

export interface MenuButton {
  code: string
  label: string
  variant: string // default | primary | danger
}

/** Flat row of the menu tree; `level` is the depth (1 = root). Group nodes have empty path/component. */
export interface MenuItem {
  id: number
  parentId?: number
  name: string
  path: string
  component: string
  level: number
  buttons: MenuButton[]
}

export interface Order {
  orderId: number
  createdAt: string
  totalAmount: string
  customer?: { id: string; name: string; email: string }
}
