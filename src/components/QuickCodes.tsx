import { useEffect, useMemo, useRef, useState } from 'react'
import { safeCodeGroups, safeCodeSheetNote, safeCodes } from '../data/extras'
import type { SafeCodeGroupId } from '../data/extras'
import { filterSafeCodes, normalizeCodeText } from '../lib/codes'

interface QuickCodesProps {
  onClose: () => void
}

function CopyButton({ code, label, small = false }: { code: string; label: string; small?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      window.prompt('Copie o código:', code)
    }
  }
  return (
    <button
      type="button"
      className={`code-copy quick-copy ${small ? 'quick-copy--sm' : ''} ${copied ? 'is-copied' : ''}`}
      onClick={copy}
      aria-label={`Copiar código ${code} de ${label}`}
    >
      {copied ? (small ? '✓' : '✓ Copiado') : 'Copiar'}
    </button>
  )
}

/**
 * Menu rápido de códigos (botão 🔐 no topo ou Alt+K): abre de qualquer aba um diálogo
 * com os 53 códigos/pistas da folha de senhas + guias, com filtro por grupo e busca,
 * botão Copiar em cada código e atalho para a lista completa em Extras.
 * Carregado sob demanda (React.lazy no App) para não pesar no bundle inicial.
 */
export function QuickCodes({ onClose }: QuickCodesProps) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<SafeCodeGroupId | 'all'>('all')
  const inputRef = useRef<HTMLInputElement | null>(null)

  const filtered = useMemo(() => filterSafeCodes(query, group), [query, group])
  const qNorm = normalizeCodeText(query)

  const groupsWithItems = useMemo(
    () =>
      safeCodeGroups
        .filter((g) => group === 'all' || g.id === group)
        .map((g) => ({ ...g, total: safeCodes.filter((s) => s.group === g.id).length, items: filtered.filter((s) => s.group === g.id) }))
        .filter((g) => g.items.length > 0),
    [filtered, group],
  )

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const clearFilter = () => {
    setQuery('')
    setGroup('all')
    inputRef.current?.focus()
  }

  const openAll = () => {
    onClose()
    window.location.hash = '#/extras?secao=cofres'
  }

  return (
    <div
      className="search-overlay quick-codes-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Códigos, cofres e senhas"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        }
      }}
    >
      <div className="search-dialog quick-codes" id="quick-codes-dialog">
        <div className="search-bar quick-codes__bar">
          <span className="search-bar__icon" aria-hidden="true">
            🔐
          </span>
          <input
            ref={inputRef}
            type="search"
            aria-label="Filtrar códigos de cofres, portas e senhas"
            placeholder="Filtrar por código, local, grupo ou dica…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="search-close" onClick={onClose} aria-label="Fechar menu de códigos">
            ✕
          </button>
        </div>

        <div className="quick-codes__head">
          <div className="quick-codes__title">
            <strong>Códigos rápidos</strong>
            <span className="small muted" data-quick-count={filtered.length}>
              {filtered.length} de {safeCodes.length} códigos e pistas
            </span>
          </div>
          <div className="chips chips--scroll quick-codes__chips" role="group" aria-label="Filtrar códigos por grupo">
            <button
              type="button"
              className={`chip chip--btn ${group === 'all' ? 'is-active' : ''}`}
              onClick={() => {
                setGroup('all')
                inputRef.current?.focus()
              }}
              aria-pressed={group === 'all'}
            >
              Todos ({safeCodes.length})
            </button>
            {safeCodeGroups.map((g) => {
              const total = safeCodes.filter((s) => s.group === g.id).length
              return (
                <button
                  key={g.id}
                  type="button"
                  className={`chip chip--btn ${group === g.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setGroup(group === g.id ? 'all' : g.id)
                    inputRef.current?.focus()
                  }}
                  aria-pressed={group === g.id}
                  title={g.label}
                >
                  <span className="quick-codes__chip-ico" aria-hidden="true">
                    {g.icon}
                  </span>
                  {g.short} ({total})
                </button>
              )
            })}
          </div>
        </div>

        <div className="quick-codes__list" id="quick-codes-list">
          {groupsWithItems.length === 0 ? (
            <div className="search-empty">
              <p className="small muted">
                Nenhum código corresponde a “{query.trim()}”. Tente o código, o local, o grupo ou parte da dica.
              </p>
              <div className="row wrap" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn--sm" onClick={clearFilter}>
                  Limpar filtro
                </button>
              </div>
            </div>
          ) : (
            groupsWithItems.map((g) => (
              <section className="quick-codes__group" key={g.id} data-quick-group={g.id} aria-label={g.label}>
                <h3 className="quick-codes__group-title">
                  <span aria-hidden="true">{g.icon}</span> {g.label}{' '}
                  <span className="pill pill--muted">{g.items.length}</span>
                </h3>
                {g.note && <p className="small muted quick-codes__group-note">{g.note}</p>}
                <ul className="quick-codes__rows">
                  {g.items.map((s) => (
                    <li
                      key={`${s.group}-${s.code}-${s.where}`}
                      className={`quick-codes__row ${s.kind ? `quick-codes__row--${s.kind}` : ''}`}
                      data-quick-code={s.code}
                      data-quick-badge={s.badge}
                    >
                      <div className="quick-codes__info">
                        <div className="quick-codes__where">
                          <span className="quick-codes__badge">{s.badge}</span> {s.where}
                          {s.reported && (
                            <span
                              className="code-flag"
                              title="Código reportado pela comunidade; pode variar — confira a dica no jogo."
                            >
                              {' '}
                              †
                            </span>
                          )}
                        </div>
                        {s.note && <div className="quick-codes__note">{s.note}</div>}
                        {s.altCodes && s.altCodes.length > 0 && (
                          <div className="quick-codes__alts">
                            {s.altCodes.map((a) => (
                              <span className="quick-codes__alt" key={a.label}>
                                <span className="small muted">{a.label}:</span>{' '}
                                <code className="code-pill code-pill--alt">{a.code}</code>{' '}
                                <CopyButton code={a.code} label={`${s.where} — ${a.label}`} small />
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="quick-codes__side">
                        {s.kind === 'action' ? (
                          <span className="pill pill--info">{s.code}</span>
                        ) : s.kind === 'clue' ? (
                          <span className="pill pill--warn">{s.code}</span>
                        ) : (
                          <>
                            <code className="code-pill">{s.code}</code>
                            <CopyButton code={s.code} label={s.where} />
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        <div className="search-foot quick-codes__foot">
          <span className="quick-codes__legend" title={safeCodeSheetNote}>
            † reportado/variável · zeros à esquerda importam
            {qNorm ? ' · filtro ativo' : ''}
          </span>
          <button type="button" className="linkbtn quick-codes__all" onClick={openAll}>
            Abrir lista completa em Extras →
          </button>
        </div>
      </div>
    </div>
  )
}
