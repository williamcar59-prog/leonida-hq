import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { searchAll } from '../lib/search'
import type { SearchKind, SearchResult } from '../lib/search'

const SUGGESTIONS = ['Y Vice City', 'Thrax', 'VCIA Takedown', '0104', 'Tourist Trap']

const RECENTS_KEY = 'leonida-hq:busca:recentes:v1'
const MAX_RECENTS = 6

const KIND_FILTERS: { id: SearchKind | 'all'; label: string; icon?: string }[] = [
  { id: 'all', label: 'Tudo' },
  { id: 'lugar', label: 'Lugares', icon: '📍' },
  { id: 'randy', label: 'Randy', icon: '🏁' },
  { id: 'caca', label: 'Caças', icon: '🏹' },
  { id: 'fauna', label: 'Fauna', icon: '🦌' },
  { id: 'desafio', label: 'Desafios', icon: '🏆' },
  { id: 'missao', label: 'Missões', icon: '🎯' },
  { id: 'perdivel', label: 'Perdíveis', icon: '⚠️' },
  { id: 'passo', label: 'Roteiro', icon: '🧭' },
  { id: 'cofre', label: 'Cofres', icon: '🔐' },
  { id: 'escolha', label: 'Escolhas', icon: '⚖️' },
]

function loadRecents(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENTS_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw) as unknown
    if (!Array.isArray(arr)) return []
    return arr.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, MAX_RECENTS)
  } catch {
    return []
  }
}

function storeRecents(list: string[]): void {
  try {
    window.localStorage.setItem(RECENTS_KEY, JSON.stringify(list))
  } catch {
    // sem localStorage: os recentes valem só enquanto a busca estiver aberta
  }
}

function addRecent(list: string[], query: string): string[] {
  const q = query.trim()
  if (q.length < 2) return list
  const next = [q, ...list.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, MAX_RECENTS)
  storeRecents(next)
  return next
}

function clearRecents(): void {
  try {
    window.localStorage.removeItem(RECENTS_KEY)
  } catch {
    // ignora
  }
}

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
  const [kind, setKind] = useState<SearchKind | 'all'>('all')
  const [active, setActive] = useState(0)
  const [recents, setRecents] = useState<string[]>(() => loadRecents())
  const inputRef = useRef<HTMLInputElement | null>(null)
  const results = useMemo(() => searchAll(query, 24, kind), [query, kind])
  const trimmed = query.trim()
  const hasQuery = trimmed.length >= 2
  const kindLabel = KIND_FILTERS.find((k) => k.id === kind)?.label ?? 'Tudo'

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
  }, [query, kind])

  useEffect(() => {
    if (!results.length) return
    document.getElementById(`busca-op-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, results.length])

  const openResult = (r: SearchResult) => {
    if (trimmed.length >= 2) setRecents((cur) => addRecent(cur, trimmed))
    onClose()
    window.location.hash = r.href
  }

  const pickQuery = (q: string) => {
    setQuery(q)
    inputRef.current?.focus()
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
      ? 'Digite pelo menos 2 letras para buscar em lugares, caças, desafios, missões, perdíveis, roteiro, Randy e cofres.'
      : trimmed.length < 2
        ? 'Digite mais uma letra…'
        : kind !== 'all'
          ? `Nenhum resultado de ${kindLabel.toLowerCase()} para “${trimmed}”. Tente outro termo, outro tipo ou um destes:`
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

        <div
          className="chips chips--scroll search-types"
          role="group"
          aria-label="Filtrar tipo de resultado"
        >
          {KIND_FILTERS.map((k) => (
            <button
              key={k.id}
              type="button"
              className={`chip chip--btn ${kind === k.id ? 'is-active' : ''}`}
              onClick={() => {
                setKind(k.id)
                inputRef.current?.focus()
              }}
              aria-pressed={kind === k.id}
            >
              {k.icon && (
                <span aria-hidden="true" className="search-types__ico">
                  {k.icon}
                </span>
              )}
              {k.label}
            </button>
          ))}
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
                  onMouseMove={() => setActive(i)}
                  onClick={() => openResult(r)}
                >
                  <span className={`search-item__icon search-item__icon--${r.kind}`} aria-hidden="true">
                    {r.icon}
                  </span>
                  <span className="search-item__body">
                    <span className="search-item__title">{r.title}</span>
                    <span className="search-item__sub">{r.subtitle}</span>
                  </span>
                  <span className={`search-item__kind ${r.kind === 'lugar' ? 'search-item__kind--map' : ''}`}>
                    {r.kindLabel}
                    {r.kind === 'lugar' && <span className="search-item__kind-hint">abrir no mapa</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="search-empty">
            <p className="small muted">{emptyMessage}</p>
            {trimmed.length === 0 && recents.length > 0 && (
              <div className="search-recents">
                <div className="search-recents__head">
                  <span className="small muted">Buscas recentes</span>
                  <button
                    type="button"
                    className="linkbtn"
                    onClick={() => {
                      clearRecents()
                      setRecents([])
                    }}
                  >
                    Limpar
                  </button>
                </div>
                <div className="chips">
                  {recents.map((r) => (
                    <button key={r} type="button" className="chip chip--btn" onClick={() => pickQuery(r)}>
                      🕘 {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="chips" style={{ marginTop: 8 }}>
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip chip--btn" onClick={() => pickQuery(s)}>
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
              ? `${results.length}${results.length >= 24 ? '+' : ''} resultado${results.length === 1 ? '' : 's'}${
                  kind !== 'all' ? ` · ${kindLabel}` : ''
                }`
              : 'Lugares, caças, desafios, missões, perdíveis, roteiro, Randy e cofres'}
          </span>
        </div>
      </div>
    </div>
  )
}
