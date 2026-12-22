import { useState } from 'react'
import { fmtUSD, parseDigits } from '../lib/logic'

interface Props {
  value: number
  onCommit: (v: number) => void
  disabled?: boolean
  ariaLabel: string
  placeholder?: string
  prefix?: boolean
}

function fmtNum(n: number): string {
  return Math.trunc(Math.max(0, n)).toLocaleString('pt-BR')
}

/** Campo de dinheiro: digita só números, formata em pt-BR ao sair. */
export function MoneyInput({ value, onCommit, disabled, ariaLabel, placeholder = '0', prefix = false }: Props) {
  const [editing, setEditing] = useState<string | null>(null)

  const shown = editing !== null ? editing : value > 0 ? `${prefix ? 'US$ ' : ''}${fmtNum(value)}` : ''

  return (
    <input
      className="money-input"
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={ariaLabel}
      placeholder={placeholder}
      disabled={disabled}
      value={disabled ? '' : shown}
      onFocus={(e) => {
        if (disabled) return
        setEditing(value > 0 ? String(value) : '')
        const el = e.currentTarget
        requestAnimationFrame(() => {
          try {
            el.select()
          } catch {
            /* ignore */
          }
        })
      }}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D+/g, '').slice(0, 12)
        setEditing(digits)
        onCommit(parseDigits(digits))
      }}
      onBlur={() => setEditing(null)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
      }}
      title={value > 0 ? fmtUSD(value) : undefined}
    />
  )
}
