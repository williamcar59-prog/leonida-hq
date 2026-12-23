import { useEffect, useMemo, useState } from 'react'
import {
  HUNT_ANIMALS,
  HUNT_DELIVERY_TIPS,
  HUNT_PRISTINE_STEPS,
  HUNT_ROUTE,
  HUNT_ROUTE_POS,
  HUNT_ROUTE_STOP,
  HUNT_SOURCE_NOTE,
  HUNT_WEAPONS,
  LEGENDARY_ANIMALS,
  TARGET_DECKS,
  isHuntDone,
} from '../data/hunts'
import type { WeaponKey } from '../data/hunts'
import type { HuntQuality } from '../types'
import { useProfile } from '../state/ProfileContext'

type HuntFilter = 'all' | 'decks' | 'leg'
const WEAPON_KEYS: WeaponKey[] = ['SM-69', 'W-22', 'Mediator']

function classWeapon(w: string): string {
  return `weapon-badge weapon-badge--${w.toLowerCase().replace(/[^a-z0-9]/g, '')}`
}

export function Hunts() {
  const { profile, setHuntDone, setAnimalHunted, setHuntQuality } = useProfile()
  const done = useMemo(() => profile.huntsDone ?? [], [profile.huntsDone])
  const hunted = useMemo(() => profile.huntedAnimals ?? [], [profile.huntedAnimals])
  const huntedSet = useMemo(() => new Set(hunted), [hunted])
  const qualityMap = useMemo<Record<string, HuntQuality>>(() => profile.huntQuality ?? {}, [profile.huntQuality])
  const [filter, setFilter] = useState<HuntFilter>('all')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [weapon, setWeapon] = useState<WeaponKey | 'all'>('all')
  const [nightOnly, setNightOnly] = useState(false)
  const [rareOnly, setRareOnly] = useState(false)
  const [pristineOnly, setPristineOnly] = useState(false)
  const [routeMode, setRouteMode] = useState(false)
  const [guideOpen, setGuideOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 721px)').matches,
  )
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  const decksDone = useMemo(() => TARGET_DECKS.filter((d) => isHuntDone(done, d.id)).length, [done])
  const legendsDone = useMemo(() => LEGENDARY_ANIMALS.filter((l) => isHuntDone(done, l.id)).length, [done])
  const animalsDone = useMemo(() => HUNT_ANIMALS.filter((a) => huntedSet.has(a.id)).length, [huntedSet])
  const pristineAnimals = useMemo(
    () => HUNT_ANIMALS.filter((a) => qualityMap[a.id] === 'pristine').length,
    [qualityMap],
  )
  const goodAnimals = useMemo(() => HUNT_ANIMALS.filter((a) => qualityMap[a.id] === 'good').length, [qualityMap])
  const pristineDecks = useMemo(
    () => TARGET_DECKS.filter((d) => d.animals.some((a) => qualityMap[a.id] === 'pristine')).length,
    [qualityMap],
  )
  const pristineLegends = useMemo(
    () => LEGENDARY_ANIMALS.filter((l) => qualityMap[l.id] === 'pristine').length,
    [qualityMap],
  )

  const deckPristine = (d: (typeof TARGET_DECKS)[number]) =>
    d.animals.filter((a) => qualityMap[a.id] === 'pristine').length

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
          setWeapon('all')
          setNightOnly(false)
          setRareOnly(false)
          setPristineOnly(false)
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
          setWeapon('all')
          setNightOnly(false)
          setRareOnly(false)
          setPristineOnly(false)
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
  }, [target, filter, pendingOnly, weapon, nightOnly, rareOnly, pristineOnly, routeMode])

  const deckMatches = (d: (typeof TARGET_DECKS)[number]) =>
    (!pendingOnly || !isHuntDone(done, d.id)) &&
    (weapon === 'all' || d.animals.some((a) => a.weapon === weapon)) &&
    (!nightOnly || !!d.night || d.animals.some((a) => a.night)) &&
    (!rareOnly || d.animals.some((a) => a.rare)) &&
    (!pristineOnly || d.animals.some((a) => qualityMap[a.id] === 'pristine'))

  const legendMatches = (l: (typeof LEGENDARY_ANIMALS)[number]) =>
    (!pendingOnly || !isHuntDone(done, l.id)) &&
    (weapon === 'all' || l.weapon === weapon) &&
    (!nightOnly || !!l.night) &&
    (!rareOnly || true) && // todo lendário é uma variante rara/única
    (!pristineOnly || qualityMap[l.id] === 'pristine')

  const decks = TARGET_DECKS.filter(deckMatches)
  if (routeMode) decks.sort((a, b) => (HUNT_ROUTE_POS[a.id] ?? 999) - (HUNT_ROUTE_POS[b.id] ?? 999))
  const legends = LEGENDARY_ANIMALS.filter(legendMatches)
  const extraFilters = weapon !== 'all' || nightOnly || rareOnly || pristineOnly
  const anyFilter = pendingOnly || extraFilters
  const clearFilters = () => {
    setFilter('all')
    setPendingOnly(false)
    setWeapon('all')
    setNightOnly(false)
    setRareOnly(false)
    setPristineOnly(false)
  }
  // Vai até um deck da rota limpando filtros que poderiam escondê-lo.
  const jumpToDeck = (deckId: string) => {
    setFilter('all')
    setPendingOnly(false)
    setWeapon('all')
    setNightOnly(false)
    setRareOnly(false)
    setPristineOnly(false)
    setTarget({ id: deckId, tick: Date.now() })
  }
  const pctDecks = Math.round((decksDone / TARGET_DECKS.length) * 100)
  const pctLegends = Math.round((legendsDone / LEGENDARY_ANIMALS.length) * 100)
  const pctAnimals = Math.round((animalsDone / HUNT_ANIMALS.length) * 100)
  const pctPristine = Math.round((pristineAnimals / HUNT_ANIMALS.length) * 100)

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
          secretos. Cada card mostra <strong>onde caçar no mapa</strong> (com miniatura da zona), a{' '}
          <strong>arma recomendada</strong> e dicas para uma carcaça <strong>Pristine (perfeita)</strong>. Marque os{' '}
          <strong>38 animais um a um</strong> (ou o deck inteiro), registre a <strong>qualidade da carcaça</strong> (P =
          Pristine, G = Good) e acompanhe tudo aqui; o contador de 100% das caçadas do Bret é atualizado sozinho. A{' '}
          <strong>rota por região</strong> sugere a ordem de visita aos 15 decks. Caça liberada no Capítulo 2, após{' '}
          <em>Veteran Hunted</em>, só com o <strong>Jason</strong>.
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
          <div className="hunt-progress__item" data-progress="animals">
            <div className="hunt-progress__top">
              <span className="small muted">Animais dos decks (checklist)</span>
              <strong>
                {animalsDone}/{HUNT_ANIMALS.length}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctAnimals}%` }} />
            </div>
          </div>
          <div className="hunt-progress__item" data-progress="quality">
            <div className="hunt-progress__top">
              <span className="small muted">Pristine nos decks (melhor resultado)</span>
              <strong>
                {pristineAnimals}/{HUNT_ANIMALS.length}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill progress__fill--pristine" style={{ width: `${pctPristine}%` }} />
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
        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar caças por arma">
          <span className="small chips__label">Arma:</span>
          <button
            type="button"
            className={`chip chip--btn ${weapon === 'all' ? 'is-active' : ''}`}
            onClick={() => setWeapon('all')}
            aria-pressed={weapon === 'all'}
          >
            Todas as armas
          </button>
          {WEAPON_KEYS.map((w) => (
            <button
              key={w}
              type="button"
              className={`chip chip--btn ${weapon === w ? 'is-active' : ''}`}
              onClick={() => setWeapon(w)}
              aria-pressed={weapon === w}
            >
              <span className={classWeapon(w)}>{HUNT_WEAPONS[w].short}</span>
            </button>
          ))}
        </div>
        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar caças por raridade e horário">
          <button
            type="button"
            className={`chip chip--btn ${nightOnly ? 'is-active' : ''}`}
            onClick={() => setNightOnly((v) => !v)}
            aria-pressed={nightOnly}
          >
            🌙 Só noturnos
          </button>
          <button
            type="button"
            className={`chip chip--btn ${rareOnly ? 'is-active' : ''}`}
            onClick={() => setRareOnly((v) => !v)}
            aria-pressed={rareOnly}
          >
            ✦ Só raros/variantes
          </button>
          {anyFilter && (
            <button type="button" className="linkbtn" onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
        </div>
        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar caças por qualidade">
          <span className="small chips__label">Qualidade:</span>
          <button
            type="button"
            className={`chip chip--btn ${pristineOnly ? 'is-active' : ''}`}
            onClick={() => setPristineOnly((v) => !v)}
            aria-pressed={pristineOnly}
            title="Mostra decks e lendários com pelo menos um resultado Pristine registrado"
          >
            💎 Só Pristine ({pristineDecks + pristineLegends})
          </button>
          <span className="small muted" style={{ alignSelf: 'center' }}>
            {pristineAnimals} P · {goodAnimals} G nos 38 animais dos decks
          </span>
        </div>
        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Ordenar caças">
          <span className="small chips__label">Ordem:</span>
          <button
            type="button"
            className={`chip chip--btn ${!routeMode ? 'is-active' : ''}`}
            onClick={() => setRouteMode(false)}
            aria-pressed={!routeMode}
          >
            🔢 Decks 1–15
          </button>
          <button
            type="button"
            className={`chip chip--btn ${routeMode ? 'is-active' : ''}`}
            onClick={() => setRouteMode(true)}
            aria-pressed={routeMode}
          >
            🗺️ Rota por região
          </button>
        </div>
        {routeMode && (
          <div className="hunt-route" data-route>
            <p className="small" style={{ margin: '10px 0 6px' }}>
              <strong>🗺️ Rota sugerida ({HUNT_ROUTE.length} paradas):</strong>{' '}
              <span className="muted">
                do sudoeste (Port Gellhorn) às Keys/Capri. Os decks abaixo seguem esta ordem; toque em uma parada ou num
                deck para ir até ele.
              </span>
            </p>
            <ul className="hunt-route__list">
              {HUNT_ROUTE.map((stop) => (
                <li key={stop.id} className="hunt-route__stop" data-route-stop={stop.id}>
                  <div className="hunt-route__line">
                    <button type="button" className="hunt-route__name" onClick={() => jumpToDeck(stop.deckIds[0])}>
                      <strong>
                        {stop.order}. {stop.name}
                      </strong>
                    </button>
                    <span className="hunt-route__decks">
                      {stop.deckIds.map((id) => {
                        const d = TARGET_DECKS.find((x) => x.id === id)
                        return d ? (
                          <button
                            key={id}
                            type="button"
                            className="hunt-route__deck"
                            onClick={() => jumpToDeck(id)}
                            aria-label={`Ir para o Target Deck ${d.n} na parada ${stop.order}`}
                          >
                            Deck #{d.n}
                          </button>
                        ) : null
                      })}
                    </span>
                  </div>
                  <span className="small muted hunt-route__tip">
                    {stop.region} — {stop.tip}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="small muted" style={{ margin: '8px 0 0' }}>
          Valores em <strong>P</strong> = Pristine (perfeita) e <strong>G</strong> = Good (boa), aproximados. Use os
          botões <strong>P</strong> e <strong>G</strong> em cada animal (ou no card do lendário) para registrar a qualidade
          da carcaça: isso marca a caça como feita e guarda o melhor resultado no perfil (P/G nova substitui a anterior;
          desmarcar a caça limpa a qualidade). A zona exata aparece no mapa do jogo (Map → Activities → Target Deck) quando
          o deck está ativo; a miniatura e o pino daqui são a região aproximada de cada caça. Marcar todos os animais de um
          deck conclui o deck (e o contador de 100%).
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
                {TARGET_DECKS.every((d) => isHuntDone(done, d.id))
                  ? 'Todos os Target Decks foram marcados como feitos. ✓'
                  : 'Nenhum Target Deck combina com esses filtros.'}
              </p>
              {anyFilter && (
                <button type="button" className="linkbtn" style={{ marginTop: 6 }} onClick={clearFilters}>
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="hunt-list">
              {decks.map((d) => {
                const isDone = isHuntDone(done, d.id)
                const weapons = [...new Set(d.animals.map((a) => a.weapon))].join(' ')
                const routeStop = HUNT_ROUTE_STOP[d.id]
                const dPristine = deckPristine(d)
                return (
                  <article
                    key={d.id}
                    id={d.id}
                    className={`card hunt-card ${isDone ? 'is-done' : ''} ${target?.id === d.id ? 'is-target' : ''}`}
                    data-hunt-id={d.id}
                    data-weapons={weapons}
                    data-night={d.night || d.animals.some((a) => a.night) ? 'true' : 'false'}
                    data-rare={d.animals.some((a) => a.rare) ? 'true' : 'false'}
                    data-route-pos={HUNT_ROUTE_POS[d.id] ?? ''}
                    data-route-stop={routeStop?.id ?? ''}
                    data-pristine={dPristine > 0 ? 'true' : 'false'}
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
                        {routeMode && routeStop && (
                          <p className="hunt-route-tag">
                            🗺️ Rota {routeStop.order} · {routeStop.name}
                          </p>
                        )}
                      </div>
                      <span className={`pill ${isDone ? 'pill--ok' : 'pill--muted'}`}>
                        {isDone ? '✓ Feito' : d.night ? '🌙 Noturno' : 'Pendente'}
                      </span>
                    </div>
                    <div className="hunt-card__cols">
                      <div className="hunt-card__main">
                        <p className="hunt-card__where">{d.where}</p>
                        <ul className="hunt-animals">
                          {d.animals.map((a) => {
                            const animalDone = huntedSet.has(a.id)
                            const aq = qualityMap[a.id] ?? null
                            return (
                              <li
                                key={a.id}
                                className={`${a.rare ? 'is-rare' : ''} ${animalDone ? 'is-hunted' : ''} ${aq ? `is-${aq}` : ''}`}
                                data-animal-id={a.id}
                                data-quality={aq ?? ''}
                              >
                                <label className="hunt-animal__check">
                                  <input
                                    type="checkbox"
                                    checked={animalDone}
                                    onChange={(e) => setAnimalHunted(a.id, e.target.checked)}
                                    aria-label={`Marcar ${a.name} como caçado`}
                                  />
                                  <span className="hunt-animal__name">
                                    {a.name} <em>{a.en}</em>
                                    {a.rare && <span className="hunt-tag hunt-tag--rare">raro</span>}
                                    {a.night && <span className="hunt-tag">noturno</span>}
                                  </span>
                                </label>
                                <span className={classWeapon(a.weapon)}>{HUNT_WEAPONS[a.weapon].short}</span>
                                {a.pay && <span className="hunt-animal__pay">{a.pay}</span>}
                                <span
                                  className="hunt-quality"
                                  role="group"
                                  aria-label={`Qualidade da carcaça de ${a.name}`}
                                >
                                  <button
                                    type="button"
                                    className={`hunt-qbtn hunt-qbtn--p ${aq === 'pristine' ? 'is-active' : ''}`}
                                    onClick={() => setHuntQuality(a.id, aq === 'pristine' ? null : 'pristine')}
                                    aria-pressed={aq === 'pristine'}
                                    aria-label={`${aq === 'pristine' ? 'Limpar' : 'Marcar'} ${a.name} como Pristine`}
                                    title="Pristine (perfeita): tiro único com a arma certa + Focus"
                                  >
                                    P
                                  </button>
                                  <button
                                    type="button"
                                    className={`hunt-qbtn hunt-qbtn--g ${aq === 'good' ? 'is-active' : ''}`}
                                    onClick={() => setHuntQuality(a.id, aq === 'good' ? null : 'good')}
                                    aria-pressed={aq === 'good'}
                                    aria-label={`${aq === 'good' ? 'Limpar' : 'Marcar'} ${a.name} como Good`}
                                    title="Good (boa): carcaça em bom estado"
                                  >
                                    G
                                  </button>
                                  {aq && (
                                    <span className={`hunt-qpill hunt-qpill--${aq}`}>
                                      {aq === 'pristine' ? 'Pristine' : 'Good'}
                                    </span>
                                  )}
                                </span>
                              </li>
                            )
                          })}
                        </ul>
                        <p className="hunt-card__reward">💰 {d.reward}</p>
                        <ul className="tips hunt-tips">
                          {d.tips.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                      <a
                        className="hunt-mini"
                        href={`#/mapa?hunt=${d.id}`}
                        aria-label={`Ver no mapa a zona aproximada do Target Deck ${d.n}`}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}cacas/${d.id}.webp`}
                          width={440}
                          height={220}
                          loading="lazy"
                          decoding="async"
                          alt={`Mapa da zona aproximada do Target Deck ${d.n} — ${d.region}`}
                        />
                        <span className="hunt-mini__cap">abrir no mapa ↗</span>
                      </a>
                    </div>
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
                const lq = qualityMap[l.id] ?? null
                return (
                  <article
                    key={l.id}
                    id={l.id}
                    className={`card hunt-card hunt-card--legendary ${isDone ? 'is-done' : ''} ${target?.id === l.id ? 'is-target' : ''}`}
                    data-hunt-id={l.id}
                    data-weapons={l.weapon}
                    data-night={l.night ? 'true' : 'false'}
                    data-rare="true"
                    data-quality={lq ?? ''}
                    data-pristine={lq === 'pristine' ? 'true' : 'false'}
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
                    <div className="hunt-card__cols">
                      <div className="hunt-card__main">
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
                          {lq && (
                            <span className={`pill hunt-qpill hunt-qpill--${lq}`}>
                              {lq === 'pristine' ? '💎 Pristine' : '✓ Good'}
                            </span>
                          )}
                        </div>
                        <p className="hunt-card__where">{l.where}</p>
                        <ul className="tips hunt-tips">
                          {l.tips.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                      <a
                        className="hunt-mini hunt-mini--legendary"
                        href={`#/mapa?hunt=${mapId}`}
                        aria-label={`Ver no mapa a zona aproximada de ${l.name}`}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}cacas/${mapId}.webp`}
                          width={440}
                          height={220}
                          loading="lazy"
                          decoding="async"
                          alt={`Mapa da zona aproximada de ${l.name} — ${l.region}`}
                        />
                        <span className="hunt-mini__cap">abrir no mapa ↗</span>
                      </a>
                    </div>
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
                      <button
                        type="button"
                        className={`btn btn--sm hunt-qbtn-btn ${lq === 'pristine' ? 'btn--ok' : ''}`}
                        onClick={() => setHuntQuality(l.id, lq === 'pristine' ? null : 'pristine')}
                        aria-pressed={lq === 'pristine'}
                        aria-label={`${lq === 'pristine' ? 'Limpar' : 'Marcar'} ${l.name} como Pristine`}
                        title="Registrar carcaça Pristine (marca o lendário como caçado)"
                      >
                        💎 Pristine
                      </button>
                      <button
                        type="button"
                        className={`btn btn--sm hunt-qbtn-btn ${lq === 'good' ? 'btn--ok' : ''}`}
                        onClick={() => setHuntQuality(l.id, lq === 'good' ? null : 'good')}
                        aria-pressed={lq === 'good'}
                        aria-label={`${lq === 'good' ? 'Limpar' : 'Marcar'} ${l.name} como Good`}
                        title="Registrar carcaça Good (marca o lendário como caçado)"
                      >
                        ✓ Good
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
