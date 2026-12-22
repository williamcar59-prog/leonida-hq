import { useEffect, useMemo, useState } from 'react'
import { Rich } from '../components/Rich'
import { RANDY_CARS, isRandyCarId, randyAfter, randyKindLabel, randyRules } from '../data/randy'
import { useProfile } from '../state/ProfileContext'

type Filter = 'todos' | 'pendentes' | 'entregues'

const filters: { id: Filter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'pendentes', label: 'Pendentes' },
  { id: 'entregues', label: 'Entregues' },
]

function hashCarId(): string | null {
  const m = /[?&]car=([^&]+)/.exec(window.location.hash)
  return m ? decodeURIComponent(m[1]) : null
}

export function Randy() {
  const { profile, setRandyDone } = useProfile()
  const [filter, setFilter] = useState<Filter>('todos')
  const [highlight, setHighlight] = useState<string | null>(null)

  const doneSet = useMemo(() => new Set(profile.randyDone), [profile.randyDone])
  const total = RANDY_CARS.length
  const doneCount = RANDY_CARS.filter((c) => doneSet.has(c.id)).length
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0

  // Deep links: #/randy?car=randy-thrax (vindo do mapa ou da busca global).
  useEffect(() => {
    let timer: number | undefined
    const apply = () => {
      const target = hashCarId()
      if (!target || !isRandyCarId(target)) return
      setFilter('todos')
      setHighlight(target)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        document.getElementById(`car-${target}`)?.scrollIntoView({ behavior: 'instant', block: 'start' })
      }, 120)
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', apply)
    }
  }, [])

  const visible = RANDY_CARS.filter((c) => {
    const done = doneSet.has(c.id)
    if (filter === 'entregues') return done
    if (filter === 'pendentes') return !done
    return true
  })

  return (
    <div className="stack">
      <section className="card card--warn">
        <div className="sec-head">
          <div>
            <p className="kicker">Randy · Wish List e chamadas especiais</p>
            <h1 className="h1">Carros do Randy</h1>
          </div>
          <span className={`pill ${doneCount === total ? 'pill--ok' : 'pill--info'}`}>
            {doneCount}/{total} entregues
          </span>
        </div>
        <p className="small muted">
          São <strong>22 veículos</strong> na cadeia do Randy: o <strong>Zorrusso</strong> da missão do Cap. 3, a{' '}
          <strong>Wish List</strong> e as chamadas especiais (<strong>Coquette D10</strong>, <strong>Mamba GT</strong> e{' '}
          <strong>Thrax</strong>). Cada cartão mostra onde encontrar, o pino no mapa e dicas de como roubar e entregar.
          Marque os que você já entregou — o progresso fica salvo neste navegador.
        </p>
        <div
          className="progress"
          role="progressbar"
          aria-label="Carros do Randy entregues"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={doneCount}
        >
          <div className="progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="row wrap" style={{ marginTop: 10, justifyContent: 'space-between' }}>
          <div className="chips">
            <span className="chip chip--ok">✓ {doneCount} entregues</span>
            <span className="chip chip--warn">◐ {total - doneCount} pendentes</span>
            <span className="chip">≈ US$ 30 mil por carro impecável</span>
          </div>
          <a className="btn btn--sm btn--brand" href="#/mapa?randy=1">
            Ver os 22 no mapa →
          </a>
        </div>
      </section>

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Antes de sair roubando</p>
            <h2 className="h2">Como funciona a cadeia do Randy</h2>
          </div>
          <span className="pill pill--muted">{randyRules.length} regras</span>
        </div>
        <ul className="rows">
          {randyRules.map((r) => (
            <li className="row" key={r.title}>
              <span className="dot dot--bags" aria-hidden="true" />
              <div>
                <div className="row__title">{r.title}</div>
                <div className="row__desc">
                  <Rich text={r.text} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Recompensas e depois da lista</p>
            <h2 className="h2">O que você ganha</h2>
          </div>
        </div>
        <ul className="rows">
          {randyAfter.map((r) => (
            <li className="row" key={r.title}>
              <span className="dot dot--save" aria-hidden="true" />
              <div>
                <div className="row__title">{r.title}</div>
                <div className="row__desc">
                  <Rich text={r.text} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filtrar carros do Randy">
          {filters.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`chip chip--btn ${filter === f.id ? 'is-active' : ''}`}
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
            >
              {f.label}
              {f.id === 'todos' ? ` (${total})` : f.id === 'entregues' ? ` (${doneCount})` : ` (${total - doneCount})`}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <section className="card">
          <p className="muted">
            {filter === 'entregues'
              ? 'Nenhum carro marcado como entregue ainda.'
              : 'Nenhum carro pendente — você entregou todos! 🎉'}
          </p>
        </section>
      ) : (
        <div className="stack">
          {visible.map((c) => {
            const done = doneSet.has(c.id)
            const hot = highlight === c.id
            return (
              <article
                className={`card randy-card ${done ? 'is-done' : ''} ${hot ? 'is-highlight' : ''}`}
                id={`car-${c.id}`}
                key={c.id}
              >
                <div className="randy-head">
                  {c.image ? (
                    <img
                      className="randy-thumb"
                      src={`${import.meta.env.BASE_URL}${c.image}`}
                      alt=""
                      width={132}
                      height={74}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="randy-thumb randy-thumb--ph" aria-hidden="true">
                      🚗
                    </span>
                  )}
                  <div className="randy-info">
                    <div className="randy-badges">
                      <span className="randy-num" aria-hidden="true">
                        {String(c.n).padStart(2, '0')}
                      </span>
                      <span className={`kind kind--${c.kind === 'wishlist' ? 'optional' : 'main'}`}>{randyKindLabel[c.kind]}</span>
                      {c.approx && <span className="tag tag--opt">pino aproximado</span>}
                      {done && <span className="pill pill--ok">✓ entregue</span>}
                    </div>
                    <h2 className="randy-name">{c.name}</h2>
                    <p className="randy-official">{c.official}</p>
                    <p className="randy-reward">
                      <strong>💰 Pagamento:</strong> {c.reward}
                    </p>
                  </div>
                  <div className="randy-actions">
                    <a className="btn btn--sm" href={`#/mapa?pin=${c.id}`}>
                      Ver no mapa →
                    </a>
                    <button
                      type="button"
                      className={`btn btn--sm ${done ? 'btn--ok' : 'btn--brand'}`}
                      onClick={() => setRandyDone(c.id, !done)}
                      aria-pressed={done}
                    >
                      {done ? '✓ Entregue — desmarcar' : 'Marcar como entregue'}
                    </button>
                  </div>
                </div>

                <div className="randy-where">
                  <p className="small" style={{ margin: 0 }}>
                    <strong>📍 Onde encontrar:</strong> <Rich text={c.where} />
                  </p>
                  {c.alt && (
                    <p className="small muted" style={{ margin: '4px 0 0' }}>
                      {c.alt}
                    </p>
                  )}
                </div>

                <div className="randy-tips">
                  <div className="randy-tips__title">💡 Dicas para o roubo</div>
                  <ol className="guide-steps">
                    {c.tips.map((t, i) => (
                      <li key={i}>
                        <Rich text={t} />
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
