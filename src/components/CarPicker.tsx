import { useEffect, useMemo, useRef, useState } from 'react'
import { pickerCars } from '../data/allCars'
import type { Car } from '../data/cars'
import { useProfile } from '../state/ProfileContext'

type PickerFilter = 'todos' | 'carros' | 'motos' | 'especiais'
type CapacityFilter = 'all' | '10' | '6' | '4' | '2' | '0'

const filters: { id: PickerFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'carros', label: 'Carros' },
  { id: 'motos', label: 'Motos' },
  { id: 'especiais', label: 'Edições especiais' },
]

const capacities: { id: CapacityFilter; label: string }[] = [
  { id: 'all', label: 'Qualquer porta-malas' },
  { id: '10', label: '10 malas' },
  { id: '6', label: '6 malas' },
  { id: '4', label: '4 malas' },
  { id: '2', label: '2 malas' },
  { id: '0', label: 'Sem porta-malas' },
]

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function matchesFilter(c: Car, f: PickerFilter): boolean {
  if (f === 'todos') return true
  if (f === 'especiais') return !!c.special
  if (f === 'motos') return c.cls === 'Motocicleta'
  return c.cls !== 'Motocicleta' && !c.special
}

function sortPicker(list: Car[]): Car[] {
  const copy = [...list]
  copy.sort((a, b) => {
    const ra = a.catalog ? 1000 : a.order
    const rb = b.catalog ? 1000 : b.order
    if (ra !== rb) return ra - rb
    if (a.catalog && b.catalog) {
      if (a.special !== b.special) return a.special ? 1 : -1
      return b.capacity - a.capacity || a.name.localeCompare(b.name, 'pt-BR')
    }
    return 0
  })
  return copy
}

interface CarPickerProps {
  onClose: () => void
  /** Ids considerados “já na garagem”. Padrão: os carros do perfil. */
  selectedIds?: string[]
  /** Chamado ao adicionar um carro. Padrão: adiciona direto ao perfil. */
  onPick?: (id: string) => void
  heading?: string
  subheading?: string
  selectedLabel?: string
}

export function CarPicker({
  onClose,
  selectedIds,
  onPick,
  heading = 'Adicionar carro à garagem',
  subheading = 'Escolha um veículo: ele entra com foto, ano, classe e a capacidade de porta-malas já preenchida.',
  selectedLabel = 'já na sua garagem',
}: CarPickerProps) {
  const { profile, addCar } = useProfile()
  const selected = selectedIds ?? profile.myCars
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<PickerFilter>('todos')
  const [capacity, setCapacity] = useState<CapacityFilter>('all')
  const [msg, setMsg] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [onClose])

  const flash = (text: string) => {
    setMsg(text)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setMsg((cur) => (cur === text ? null : cur)), 3200)
  }

  const counts = useMemo(() => {
    const out: Record<PickerFilter, number> = { todos: 0, carros: 0, motos: 0, especiais: 0 }
    for (const c of pickerCars) {
      out.todos++
      if (c.special) out.especiais++
      else if (c.cls === 'Motocicleta') out.motos++
      else out.carros++
    }
    return out
  }, [])

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    const list = pickerCars.filter((c) => {
      if (!matchesFilter(c, filter)) return false
      if (capacity !== 'all' && c.capacity !== Number(capacity)) return false
      if (!q) return true
      const hay = normalize([c.name, c.official, c.tags.join(' '), c.identify, c.real, c.cls ?? ''].join(' '))
      return hay.includes(q)
    })
    return sortPicker(list)
  }, [capacity, filter, query])

  return (
    <div
      className="picker-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="picker" role="dialog" aria-modal="true" aria-labelledby="picker-title">
        <div className="picker__head">
          <div>
            <p className="kicker">Catálogo de veículos</p>
            <h2 className="h2" id="picker-title">
              {heading}
            </h2>
            <p className="small muted" style={{ margin: 0 }}>
              {subheading}
            </p>
          </div>
          <button ref={closeRef} type="button" className="picker__close" onClick={onClose} aria-label="Fechar lista de carros">
            ✕
          </button>
        </div>

        <div className="picker__tools">
          <div className="row wrap" style={{ alignItems: 'stretch' }}>
            <input
              className="search"
              style={{ flex: '1 1 200px' }}
              type="search"
              placeholder="Buscar por nome, marca ou classe (ex.: Speedo, Kuruma, van)…"
              aria-label="Buscar carro no catálogo"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="picker__select"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value as CapacityFilter)}
              aria-label="Filtrar por capacidade de porta-malas"
            >
              {capacities.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="chips" role="group" aria-label="Filtrar por tipo de veículo">
            {filters.map((f) => (
              <button
                type="button"
                key={f.id}
                className={`chip chip--btn ${filter === f.id ? 'is-active' : ''}`}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
              >
                {f.label} ({counts[f.id]})
              </button>
            ))}
          </div>
          <div className="row wrap" style={{ justifyContent: 'space-between' }}>
            <span className="small muted">
              Mostrando <strong>{filtered.length}</strong> de {pickerCars.length} veículos · {selected.length}{' '}
              {selectedLabel}
            </span>
            {msg && (
              <span className="small picker__msg" role="status">
                ✓ {msg}
              </span>
            )}
          </div>
        </div>

        <ul className="picker__list">
          {filtered.length === 0 ? (
            <li className="picker__empty small muted">
              Nenhum veículo encontrado com esses filtros. Tente outro nome ou limpe a busca.
            </li>
          ) : (
            filtered.map((c) => {
              const inGarage = selected.includes(c.id)
              return (
                <li className={`pick ${inGarage ? 'is-added' : ''}`} key={c.id}>
                  <img
                    className="pick__img"
                    src={`${import.meta.env.BASE_URL}${c.image}`}
                    alt=""
                    width={104}
                    height={58}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="pick__body">
                    <div className="pick__name">
                      {c.name}
                      {c.special && <span className="tag tag--gift">especial</span>}
                    </div>
                    <div className="pick__meta">
                      {c.official}
                      {c.year > 0 ? ` · ${c.year}` : ''}
                    </div>
                    <div className="pick__tags">
                      {c.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="pick__side">
                    <span className={`badge-inline badge-inline--${c.capacity}`}>
                      {c.capacity > 0 ? `${c.capacity} malas` : 'sem porta-malas'}
                    </span>
                    {inGarage ? (
                      <span className="pill pill--ok">Na garagem ✓</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn--sm btn--brand"
                        onClick={() => {
                          if (onPick) onPick(c.id)
                          else addCar(c.id)
                          flash(`${c.name} adicionado à garagem.`)
                        }}
                      >
                        ＋ Adicionar
                      </button>
                    )}
                  </div>
                </li>
              )
            })
          )}
        </ul>

        <div className="picker__foot">
          <span className="small muted">
            Capacidades e fotos do catálogo extra: GTABase (campo Storage). Fotos © Rockstar Games.
          </span>
          <button type="button" className="btn btn--sm" onClick={onClose}>
            Concluir
          </button>
        </div>
      </div>
    </div>
  )
}
