import type { MenuButton } from '../types'

/** What a page does for each button code configured in the DB. Codes without a handler are not rendered. */
export type ButtonHandlers = Record<string, { run: () => void; disabled?: boolean }>

interface Props {
  buttons: MenuButton[]
  handlers: ButtonHandlers
}

/** Renders the buttons configured for a menu (create, delete, ...) and wires them to the page's handlers. */
export function ActionBar({ buttons, handlers }: Props) {
  return (
    <div className="action-bar">
      {buttons.map((b) => {
        const handler = handlers[b.code]
        return handler ? (
          <button key={b.code} className={`btn btn-sm btn-${b.variant}`} disabled={handler.disabled} onClick={handler.run}>
            {b.label}
          </button>
        ) : null
      })}
    </div>
  )
}
