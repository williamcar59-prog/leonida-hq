import { useMemo, useState } from 'react'
import { missables } from '../data/missables'
import { cycleMissed } from '../lib/logic'
import { missedLabel, resolveMissed } from '../lib/view'
import type { MissedStatus } from '../types'
import { useProfile } from '../state/ProfileContext'

const kindIcon: Record<string, string> = {
  missao: '🎯',
  item: '👕',
  veiculo: '🚗',
  arma: '🔫',
  encontro: '👀',
}

const filters: { id: MissedStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Pendentes' },
  { id: 'done', label: 'Feitos' },
  { id: 'lost', label: 'Perdidos' },
]

export function Missables() {
  const { profile, setMissed } = useProfile()
  const [filter, setFilter] = useState<MissedStatus | 'all'>('all')

  const items = useMemo(
    () =>
      missables.map((m) => ({ m, status: resolveMissed(profile, m) })),
    [profile],
  )
  const counts: Record<MissedStatus, number> = { pending: 0, done: 0, lost: 0 }
  items.forEach((i) => {
    counts[i.status]++
  })

  const visible = items.filter((i) => filter === 'all' || i.status === filter)

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Checklist de prazos</p>
            <h1 className="h1">Perdíveis</h1>
          </div>
          <span className="pill pill--info">{missables.length} itens</span>
        </div>
        <p className="small muted">
          O que é único, onde fica e até quando dá tempo. Clique no status para alternar:{' '}
          <strong>pendente → feito → perdido → pendente</strong>.
        </p>
        <p className="small muted" style={{ marginTop: 6 }}>
          Esta lista cobre o <strong>Capítulo 4</strong>. Para os perdíveis dos Capítulos 1, 2, 3 e 5, veja a aba{' '}
          <a href="#/extras">Extras</a>.
        </p>
        <div className="chips" style={{ marginTop: 10 }}>
          <span className="chip chip--warn">◐ {counts.pending} pendentes</span>
          <span className="chip chip--ok">✓ {counts.done} feitos</span>
          <span className="chip chip--danger">✕ {counts.lost} perdidos</span>
        </div>
        <div className="chips" style={{ marginTop: 10 }} role="group" aria-label="Filtrar perdíveis">
          {filters.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`chip chip--btn ${filter === f.id ? 'is-active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        {visible.length === 0 ? (
          <p className="muted">Nada com esse filtro.</p>
        ) : (
          <ul className="rows">
            {visible.map(({ m, status }) => (
              <li className={`missable ${status === 'done' ? 'is-done' : ''}`} key={m.id}>
                <span className="missable__icon" aria-hidden="true">
                  {kindIcon[m.kind] ?? '•'}
                </span>
                <div className="missable__body">
                  <div className="missable__title">{m.name}</div>
                  <p className="missable__where">{m.where}</p>
                  <p className="missable__deadline">
                    <strong>Prazo:</strong> {m.deadline}
                  </p>
                </div>
                <button
                  type="button"
                  className={`status status--${status === 'done' ? 'done' : status === 'pending' ? 'open' : 'lost'}`}
                  onClick={() => setMissed(m.id, cycleMissed(status))}
                  title="Clique para mudar o status"
                  aria-label={`Status de ${m.name}: ${missedLabel[status]}. Clique para alternar.`}
                >
                  {missedLabel[status]}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
