import { useEffect, useMemo, useState } from 'react'
import {
  HUNT_DELIVERY_TIPS,
  HUNT_PRISTINE_STEPS,
  HUNT_SOURCE_NOTE,
  HUNT_WEAPONS,
  LEGENDARY_ANIMALS,
  TARGET_DECKS,
  isHuntDone,
} from '../data/hunts'
import { useProfile } from '../state/ProfileContext'

type HuntFilter = 'all' | 'decks' | 'leg'

function classWeapon(w: string): string {
  return `weapon-badge weapon-badge--${w.toLowerCase().replace(/[^a-z0-9]/g, '')}`
}

export function Hunts() {
  const { profile, setHuntDone } = useProfile()
  const done = useMemo(() => profile.huntsDone ?? [], [profile.huntsDone])
  const [filter, setFilter] = useState<HuntFilter>('all')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [guideOpen, setGuideOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 721px)').matches,
  )
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  const decksDone = useMemo(() => TARGET_DECKS.filter((d) => isHuntDone(done, d.id)).length, [done])
  const legendsDone = useMemo(() => LEGENDARY_ANIMALS.filter((l) => isHuntDone(done, l.id)).length, [done])

  // Links diretos: #/cacas?deck=N e #/cacas?hunt=<id> (usados pelo mapa e pela busca global).
  useEffect(() => {
    const apply = () => {
      const hash = window.location.hash
      const deckM = /[?&]deck=(\d+)/.exec(hash)
      if (deckM) {
        const d = TARGET_DECKS.find((x) => x.n === Number(deckM[1]))
        if (d) {
          setFilter('all')
          setPendingOnly(false)
          setTarget({ id: d.id, tick: Date.now() })
          return
        }
      }
      const huntM = /[?&]hunt=([^&]+)/.exec(hash)
      if (huntM) {
        let id = huntM[1]
        try {
          id = decodeURIComponent(id)
        } catch {
          // mantém o valor cru
        }
        const l = LEGENDARY_ANIMALS.find((x) => x.id === id)
        if (l) {
          setFilter('all')
          setPendingOnly(false)
          setTarget({ id: l.id, tick: Date.now() })
          return
        }
      }
      setTarget((cur) => (cur ? null : cur))
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])

  useEffect(() => {
    if (!target) return
    const t = window.setTimeout(() => {
      document.getElementById(target.id)?.scrollIntoView({ behavior: 'instant', block: 'center' })
    }, 180)
    return () => window.clearTimeout(t)
  }, [target, filter, pendingOnly])

  const decks = TARGET_DECKS.filter((d) => !pendingOnly || !isHuntDone(done, d.id))
  const legends = LEGENDARY_ANIMALS.filter((l) => !pendingOnly || !isHuntDone(done, l.id))
  const pctDecks = Math.round((decksDone / TARGET_DECKS.length) * 100)
  const pctLegends = Math.round((legendsDone / LEGENDARY_ANIMALS.length) * 100)

  return (
    <div className="stack hunt-page">
      <section className="card hunt-hero">
        <div className="sec-head">
          <div>
            <p className="kicker">Bret Vogel · Killtelligence Provisions</p>
            <h1 className="h1">Caças lendárias</h1>
          </div>
          <span className="pill pill--info">
            {TARGET_DECKS.length} Target Decks · {LEGENDARY_ANIMALS.length} lendários
          </span>
        </div>
        <p className="small muted">
          A cadeia de caça do Bret Vogel: <strong>15 Target Decks</strong> (38 animais, todos contam para 100%) e os{' '}
          <strong>11 animais lendários/notáveis Snapmatic</strong> — 9 com dica do Bret (3 deles são os decks 13–15) e 2
          secretos. Cada card mostra <strong>onde caçar no mapa</strong>, a <strong>arma recomendada</strong> e dicas para
          uma carcaça <strong>Pristine (perfeita)</strong>. Caça liberada no Capítulo 2, após <em>Veteran Hunted</em>, só
          com o <strong>Jason</strong>.
        </p>
        <div className="hunt-progress">
          <div className="hunt-progress__item">
            <div className="hunt-progress__top">
              <span className="small muted">Target Decks</span>
              <strong>
                {decksDone}/{TARGET_DECKS.length}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctDecks}%` }} />
            </div>
          </div>
          <div className="hunt-progress__item">
            <div className="hunt-progress__top">
              <span className="small muted">Animais lendários</span>
              <strong>
                {legendsDone}/{LEGENDARY_ANIMALS.length}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctLegends}%` }} />
            </div>
          </div>
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm btn--brand" href="#/mapa?cacas=1">
            📍 Abrir mapa das caças
          </a>
          <a className="btn btn--sm" href="#/missoes?missao=c2-veteran-hunted">
            🎯 Missão Veteran Hunted (Bret)
          </a>
          <a className="btn btn--sm" href="#/cem">
            🏆 Checklist 100% (15 caçadas)
          </a>
        </div>
      </section>

      <section className="card hunt-guide-card">
        <details className="hunt-guide" open={guideOpen} onToggle={(e) => setGuideOpen(e.currentTarget.open)}>
          <summary>
            <span className="hunt-guide__title">Como garantir uma carcaça Pristine (perfeita)</span>
            <span className="map-help__hint">passo a passo · armas · entrega no Bret</span>
          </summary>
          <ol className="hunt-steps">
            {HUNT_PRISTINE_STEPS.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong> {s.text}
              </li>
            ))}
          </ol>
          <div className="hunt-weapons">
            {(Object.keys(HUNT_WEAPONS) as (keyof typeof HUNT_WEAPONS)[]).map((k) => {
              const w = HUNT_WEAPONS[k]
              return (
                <div className="hunt-weapon" key={k}>
                  <span className={classWeapon(w.short)}>{w.short}</span>
                  <div>
                    <strong>{w.name}</strong>
                    <span>{w.use}</span>
                    <small>{w.note}</small>
                  </div>
                </div>
              )
            })}
          </div>
          <ul className="tips hunt-tips hunt-tips--general">
            {HUNT_DELIVERY_TIPS.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </details>
      </section>

      <section className="card hunt-filters">
        <div className="chips" role="group" aria-label="Filtrar caças">
          {(
            [
              ['all', `Todos (${TARGET_DECKS.length + LEGENDARY_ANIMALS.length})`],
              ['decks', `Target Decks (${TARGET_DECKS.length})`],
              ['leg', `Lendários (${LEGENDARY_ANIMALS.length})`],
            ] as [HuntFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip chip--btn ${filter === id ? 'is-active' : ''}`}
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            className={`chip chip--btn ${pendingOnly ? 'is-active' : ''}`}
            onClick={() => setPendingOnly((v) => !v)}
            aria-pressed={pendingOnly}
          >
            ◌ Só pendentes
          </button>
        </div>
        <p className="small muted" style={{ margin: '8px 0 0' }}>
          Valores em <strong>P</strong> = Pristine (perfeita) e <strong>G</strong> = Good (boa), aproximados. A zona exata
          aparece no mapa do jogo (Map → Activities → Target Deck) quando o deck está ativo; os pinos daqui são a região
          aproximada de cada caça.
        </p>
      </section>

      {(filter === 'all' || filter === 'decks') && (
        <section className="hunt-section" aria-labelledby="hunt-decks-title">
          <div className="sec-head">
            <div>
              <p className="kicker">Strand Veteran Hunted · Jason</p>
              <h2 className="h2" id="hunt-decks-title">
                Target Decks
              </h2>
            </div>
            <span className="pill pill--muted">
              {decksDone}/{TARGET_DECKS.length} feitos
            </span>
          </div>
          {decks.length === 0 ? (
            <div className="card">
              <p className="muted" style={{ margin: 0 }}>
                Todos os Target Decks foram marcados como feitos. ✓
              </p>
            </div>
          ) : (
            <div className="hunt-list">
              {decks.map((d) => {
                const isDone = isHuntDone(done, d.id)
                return (
                  <article
                    key={d.id}
                    id={d.id}
                    className={`card hunt-card ${isDone ? 'is-done' : ''} ${target?.id === d.id ? 'is-target' : ''}`}
                    data-hunt-id={d.id}
                  >
                    <div className="hunt-card__head">
                      <span className="hunt-card__num" aria-hidden="true">
                        #{d.n}
                      </span>
                      <div className="hunt-card__titles">
                        <h3 className="hunt-card__title">
                          {d.namePt} <span className="hunt-card__en">{d.name}</span>
                        </h3>
                        <p className="hunt-card__region">📍 {d.region}</p>
                      </div>
                      <span className={`pill ${isDone ? 'pill--ok' : 'pill--muted'}`}>
                        {isDone ? '✓ Feito' : d.night ? '🌙 Noturno' : 'Pendente'}
                      </span>
                    </div>
                    <p className="hunt-card__where">{d.where}</p>
                    <ul className="hunt-animals">
                      {d.animals.map((a) => (
                        <li key={a.en} className={a.rare ? 'is-rare' : ''}>
                          <span className="hunt-animal__name">
                            {a.name} <em>{a.en}</em>
                            {a.rare && <span className="hunt-tag hunt-tag--rare">raro</span>}
                            {a.night && <span className="hunt-tag">noturno</span>}
                          </span>
                          <span className={classWeapon(a.weapon)}>{HUNT_WEAPONS[a.weapon].short}</span>
                          {a.pay && <span className="hunt-animal__pay">{a.pay}</span>}
                        </li>
                      ))}
                    </ul>
                    <p className="hunt-card__reward">💰 {d.reward}</p>
                    <ul className="tips hunt-tips">
                      {d.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                    <div className="row wrap hunt-card__actions">
                      <a className="btn btn--sm btn--brand" href={`#/mapa?hunt=${d.id}`}>
                        📍 Ver no mapa
                      </a>
                      <button
                        type="button"
                        className={`btn btn--sm ${isDone ? 'btn--ok' : ''}`}
                        onClick={() => setHuntDone(d.id, !isDone)}
                        aria-pressed={isDone}
                      >
                        {isDone ? '✓ Deck concluído — desmarcar' : 'Marcar deck concluído'}
                      </button>
                      {d.uniqueLegendary && (
                        <a className="btn btn--sm" href={`#/cacas?hunt=${d.uniqueLegendary}`}>
                          🐾 Ficha do lendário
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {(filter === 'all' || filter === 'leg') && (
        <section className="hunt-section" aria-labelledby="hunt-leg-title">
          <div className="sec-head">
            <div>
              <p className="kicker">Caças Snapmatic · lendárias e secretas</p>
              <h2 className="h2" id="hunt-leg-title">
                Animais lendários
              </h2>
            </div>
            <span className="pill pill--muted">
              {legendsDone}/{LEGENDARY_ANIMALS.length} caçados
            </span>
          </div>
          <p className="small muted">
            9 têm dica do Bret (os 3 últimos são os Target Decks 13–15). <strong>Karkinos</strong> e a{' '}
            <strong>Pantera de Gangue</strong> são secretos (sem dica) e não contam para 100% — puro dinheiro extra.
          </p>
          {legends.length === 0 ? (
            <div className="card">
              <p className="muted" style={{ margin: 0 }}>
                Todos os animais lendários foram marcados como caçados. ✓
              </p>
            </div>
          ) : (
            <div className="hunt-list">
              {legends.map((l) => {
                const isDone = isHuntDone(done, l.id)
                const deck = l.deckId ? TARGET_DECKS.find((d) => d.id === l.deckId) : null
                const mapId = l.deckId ?? l.id
                return (
                  <article
                    key={l.id}
                    id={l.id}
                    className={`card hunt-card hunt-card--legendary ${isDone ? 'is-done' : ''} ${target?.id === l.id ? 'is-target' : ''}`}
                    data-hunt-id={l.id}
                  >
                    <div className="hunt-card__head">
                      <span className="hunt-card__num hunt-card__num--paw" aria-hidden="true">
                        🐾
                      </span>
                      <div className="hunt-card__titles">
                        <h3 className="hunt-card__title">
                          {l.name} <span className="hunt-card__en">{l.alias}</span>
                        </h3>
                        <p className="hunt-card__region">📍 {l.region}</p>
                      </div>
                      <span className={`pill ${isDone ? 'pill--ok' : 'pill--muted'}`}>
                        {isDone ? '✓ Caçado' : l.secret ? 'Secreto' : 'Pendente'}
                      </span>
                    </div>
                    <div className="hunt-badges">
                      {l.secret ? (
                        <span className="pill pill--warn">Secreto · sem dica</span>
                      ) : deck ? (
                        <span className="pill pill--info">Target Deck #{deck.n}</span>
                      ) : (
                        <span className="pill pill--info">Snapmatic · dica do Bret</span>
                      )}
                      {l.night && <span className="pill pill--muted">🌙 à noite</span>}
                      <span className="pill pill--muted">💰 {l.pay}</span>
                      <span className={classWeapon(l.weapon)}>{HUNT_WEAPONS[l.weapon].name}</span>
                    </div>
                    <p className="hunt-card__where">{l.where}</p>
                    <ul className="tips hunt-tips">
                      {l.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                    <div className="row wrap hunt-card__actions">
                      <a className="btn btn--sm btn--brand" href={`#/mapa?hunt=${mapId}`}>
                        📍 Ver no mapa
                      </a>
                      <button
                        type="button"
                        className={`btn btn--sm ${isDone ? 'btn--ok' : ''}`}
                        onClick={() => setHuntDone(l.id, !isDone)}
                        aria-pressed={isDone}
                      >
                        {isDone ? '✓ Caçado — desmarcar' : 'Marcar como caçado'}
                      </button>
                      {deck && (
                        <a className="btn btn--sm" href={`#/cacas?deck=${deck.n}`}>
                          Ver no Target Deck #{deck.n}
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      <p className="small muted hunt-source">{HUNT_SOURCE_NOTE}</p>
    </div>
  )
}
