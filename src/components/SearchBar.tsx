import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Input } from 'antd'
import { useState } from 'react'

interface Props {
  placeholder?: string
  onSearch: (keyword: string) => void
  onReset: () => void
}

/** Shared search bar (input on left, Search + Reset buttons on right) reusable across list pages. */
export function SearchBar({ placeholder = 'Search...', onSearch, onReset }: Props) {
  const [value, setValue] = useState('')

  const submit = () => onSearch(value.trim())
  const reset = () => {
    setValue('')
    onReset()
  }

  return (
    <div className="panel search-bar">
      <Input
        className="search-input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onPressEnter={submit}
      />
      <div className="search-actions">
        <Button type="primary" icon={<SearchOutlined />} onClick={submit}>
          Search
        </Button>
        <Button shape="circle" icon={<ReloadOutlined />} onClick={reset} aria-label="Reset" title="Reset" />
      </div>
    </div>
  )
}
