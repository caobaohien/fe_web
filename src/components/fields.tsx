import { useState, type ComponentType, type ReactNode } from 'react'
import { EyeIcon } from './icons'

export type FieldType = 'text' | 'email' | 'number' | 'password' | 'checkbox'

/** Declarative description of one form field; add a new field type = add one component to the registry. */
export interface FieldConfig {
  name: string
  label: string
  type: FieldType
  required?: boolean
  autoComplete?: string
  minLength?: number
  min?: number
  max?: number
  step?: number | string
  defaultValue?: string | number
  /** Rendered right under the field (e.g. a "Forgot password?" link). */
  after?: ReactNode
}

interface FieldProps {
  config: FieldConfig
}

function InputField({ config: c }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={c.name}>{c.label}</label>
      <input
        id={c.name} name={c.name} type={c.type} className="input" required={c.required}
        autoComplete={c.autoComplete} minLength={c.minLength} min={c.min} max={c.max} step={c.step}
        defaultValue={c.defaultValue}
      />
    </div>
  )
}

function PasswordField({ config: c }: FieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="field">
      <label htmlFor={c.name}>{c.label}</label>
      <div className="password">
        <input
          id={c.name} name={c.name} type={visible ? 'text' : 'password'} className="input" required={c.required}
          autoComplete={c.autoComplete} minLength={c.minLength}
        />
        <button type="button" className="eye" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>
          <EyeIcon crossed={visible} />
        </button>
      </div>
    </div>
  )
}

function CheckboxField({ config: c }: FieldProps) {
  return (
    <label className="check">
      <input name={c.name} type="checkbox" />
      {c.label}
    </label>
  )
}

const fieldRegistry: Record<FieldType, ComponentType<FieldProps>> = {
  text: InputField,
  email: InputField,
  number: InputField,
  password: PasswordField,
  checkbox: CheckboxField,
}

/** Resolves a field's React component dynamically from `fieldRegistry` by `config.type`. */
export function DynamicField({ config }: FieldProps) {
  const Component = fieldRegistry[config.type]
  return <Component config={config} />
}
