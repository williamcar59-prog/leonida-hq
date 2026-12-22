import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { searchAll } from '../lib/search'
import type { SearchResult } from '../lib/search'

const SUGGESTIONS = ['Y Vice City', 'Thrax', 'VCIA Takedown', '0104', 'Tourist Trap']

interface GlobalSearchProps {
  onClose: () => void
}

/**
 * Busca global (Ctrl+K, “/” ou botão no topo): procura em lugares do mapa, carros do
 * Randy, missões, perdíveis, passos do roteiro e cofres/senhas, com links diretos.
 * O índice vive num chunk próprio (carregado sob demanda) para não pesar o app inicial.
 */
export function GlobalSearch({ onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const results = useMemo(() => searchAll(query), [query])
  const trimmed = query.trim()
  const hasQuery = trimmed.length >= 2

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    setActive(0)
  }, [query])

  useEffect(() => {
    if (!results.length) return
    document.getElementById(`busca-op-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, results.length])

  const openResult = (r: SearchResult) => {
    onClose()
    window.location.hash = r.href
  }

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (results.length) setActive((i) => (i + 1) % results.length)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (results.length) setActive((i) => (i - 1 + results.length) % results.length)
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      const r = results[active]
      if (r) openResult(r)
    }
  }

  const emptyMessage =
    trimmed.length === 0
      ? 'Digite pelo menos 2 letras para buscar em lugares, missões, perdíveis, roteiro, Randy e cofres.'
      : trimmed.length < 2
        ? 'Digite mais uma letra…'
        : `Nenhum resultado para “${trimmed}”. Tente outro termo ou um destes:`

  return (
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Busca global"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={onKeyDown}
    >
      <div className="search-dialog">
        <div className="search-bar">
          <span className="search-bar__icon" aria-hidden="true">
            🔎
          </span>
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="Buscar no guia"
            aria-expanded={hasQuery && results.length > 0}
            aria-controls="busca-global-resultados"
            aria-autocomplete="list"
            aria-activedescendant={results.length ? `busca-op-${active}` : undefined}
            placeholder="Buscar lugar, missão, perdível, passo, Randy, cofre…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="search-close" onClick={onClose} aria-label="Fechar busca">
            ✕
          </button>
        </div>

        {hasQuery && results.length > 0 ? (
          <ul className="search-results" id="busca-global-resultados" role="listbox" aria-label="Resultados da busca">
            {results.map((r, i) => (
              <li key={r.id} role="presentation">
                <button
                  type="button"
                  id={`busca-op-${i}`}
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  className={`search-item search-item--${r.kind} ${i === active ? 'is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => openResult(r)}
                >
                  <span className={`search-item__icon search-item__icon--${r.kind}`} aria-hidden="true">
                    {r.icon}
                  </span>
                  <span className="search-item__body">
                    <span className="search-item__title">{r.title}</span>
                    <span className="search-item__sub">{r.subtitle}</span>
                  </span>
                  <span className="search-item__kind">{r.kindLabel}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="search-empty">
            <p className="small muted">{emptyMessage}</p>
            <div className="chips" style={{ marginTop: 8 }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip chip--btn"
                  onClick={() => {
                    setQuery(s)
                    inputRef.current?.focus()
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="search-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> navegar · <kbd>Enter</kbd> abrir · <kbd>Esc</kbd> fechar
          </span>
          <span className="search-foot__count">
            {hasQuery && results.length > 0
              ? `${results.length}${results.length >= 24 ? '+' : ''} resultado${results.length === 1 ? '' : 's'}`
              : 'Lugares, missões, perdíveis, roteiro, Randy e cofres'}
          </span>
        </div>
      </div>
    </div>
  )
}
