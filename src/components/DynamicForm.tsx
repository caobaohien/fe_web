import { Fragment, type FormEvent } from 'react'
import { DynamicField, type FieldConfig } from './fields'

export type FormValues = Record<string, string | boolean>

interface Props {
  fields: FieldConfig[]
  submitLabel: string
  onSubmit: (values: FormValues) => void
  pending?: boolean
  error?: string
}

/** Renders any form from a field config via DynamicField (dynamic component rendering). */
export function DynamicForm({ fields, submitLabel, onSubmit, pending, error }: Props) {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    onSubmit(
      Object.fromEntries(
        fields.map((f) => [f.name, f.type === 'checkbox' ? data.has(f.name) : String(data.get(f.name) ?? '')]),
      ),
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      {fields.map((f) => (
        <Fragment key={f.name}>
          <DynamicField config={f} />
          {f.after}
        </Fragment>
      ))}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? 'Please wait…' : submitLabel}
      </button>
    </form>
  )
}
