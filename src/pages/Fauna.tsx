import { useEffect, useMemo, useState } from 'react'
import {
  FAUNA,
  FAUNA_ANIMALS,
  FAUNA_CATEGORIES,
  FAUNA_COUNTS,
  FAUNA_FISH,
  FAUNA_SOURCE_NOTE,
  FAUNA_SPOT_BY_ID,
  LURE_LABELS,
  SPOT_KIND_LABELS,
  WATER_LABELS,
  lureLabel,
} from '../data/fauna'
import type { FaunaCategory, FaunaEntry, LureSize, WaterKind } from '../data/fauna'
import { HUNT_WEAPONS } from '../data/hunts'
import { parseDigits } from '../lib/logic'
import { useProfile } from '../state/ProfileContext'

type KindFilter = 'all' | 'animal' | 'fish'
const LURE_SIZES: LureSize[] = ['small', 'medium', 'large', 'candy']
const WATERS: WaterKind[] = ['fresh', 'salt']

const LURE_GUIDE: { size: LureSize; water?: WaterKind; label: string }[] = [
  { size: 'small', water: 'fresh', label: 'Pequena de água doce' },
  { size: 'medium', water: 'fresh', label: 'Média de água doce' },
  { size: 'small', water: 'salt', label: 'Pequena de água salgada' },
  { size: 'medium', water: 'salt', label: 'Média de água salgada' },
  { size: 'large', water: 'salt', label: 'Grande de água salgada' },
  { size: 'candy', label: 'Candy Cane (especial)' },
]

function classWeapon(w: string): string {
  return `weapon-badge weapon-badge--${w.toLowerCase().replace(/[^a-z0-9]/g, '')}`
}

function lureFishCount(size: LureSize, water?: WaterKind): number {
  return FAUNA_FISH.filter((f) => f.lure === size && (size === 'candy' || f.water === water)).length
}

function fishExamples(size: LureSize, water?: WaterKind): string[] {
  return FAUNA_FISH.filter((f) => f.lure === size && (size === 'candy' || f.water === water)).map((f) => f.name)
}

export function Fauna() {
  const { profile, setFaunaDone, setFaunaOther } = useProfile()
  const done = useMemo(() => profile.faunaDone ?? [], [profile.faunaDone])
  const doneSet = useMemo(() => new Set(done), [done])
  const other = profile.faunaOther ?? 0

  const [kindFilter, setKindFilter] = useState<KindFilter>('all')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [category, setCategory] = useState<FaunaCategory | 'all'>('all')
  const [rareOnly, setRareOnly] = useState(false)
  const [water, setWater] = useState<WaterKind | 'all'>('all')
  const [lure, setLure] = useState<LureSize | 'all'>('all')
  const [spotFilter, setSpotFilter] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 721px)').matches,
  )
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  // Links diretos: #/fauna?item=<id> (busca global) e #/fauna?spot=<id> (ponto do mapa).
  useEffect(() => {
    const apply = () => {
      const hash = window.location.hash
      const clearFilters = () => {
        setKindFilter('all')
        setPendingOnly(false)
        setCategory('all')
        setRareOnly(false)
        setWater('all')
        setLure('all')
      }
      const itemM = /[?&]item=([^&]+)/.exec(hash)
      if (itemM) {
        let id = itemM[1]
        try {
          id = decodeURIComponent(id)
        } catch {
          // mantém o valor cru
        }
        const e = FAUNA.find((x) => x.id === id)
        if (e) {
          clearFilters()
          setSpotFilter(null)
          setTarget({ id: e.id, tick: Date.now() })
          return
        }
      }
      const spotM = /[?&]spot=([^&]+)/.exec(hash)
      if (spotM) {
        let id = spotM[1]
        try {
          id = decodeURIComponent(id)
        } catch {
          // mantém o valor cru
        }
        if (FAUNA_SPOT_BY_ID.has(id)) {
          clearFilters()
          setSpotFilter(id)
          setTarget(null)
          return
        }
      }
      setTarget((cur) => (cur ? null : cur))
      setSpotFilter(null)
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
  }, [target, kindFilter, pendingOnly, category, rareOnly, water, lure, spotFilter])

  const animalsDone = useMemo(() => FAUNA_ANIMALS.filter((e) => doneSet.has(e.id)).length, [doneSet])
  const fishDone = useMemo(() => FAUNA_FISH.filter((e) => doneSet.has(e.id)).length, [doneSet])
  const catalogDone = animalsDone + fishDone
  const speciesAuto = Math.min(100, catalogDone + other)
  const pctAnimals = Math.round((animalsDone / FAUNA_COUNTS.animals) * 100)
  const pctFish = Math.round((fishDone / FAUNA_COUNTS.fish) * 100)
  const pctCatalog = Math.round((catalogDone / FAUNA_COUNTS.total) * 100)
  const pctSpecies = Math.round((speciesAuto / 100) * 100)

  // Base dos filtros de tipo/água/isca: respeita o ponto do mapa e “só pendentes”.
  const scoped = useMemo(
    () =>
      FAUNA.filter(
        (e) => (!spotFilter || e.spotId === spotFilter) && (!pendingOnly || !doneSet.has(e.id)),
      ),
    [spotFilter, pendingOnly, doneSet],
  )
  const scopedAnimals = useMemo(() => scoped.filter((e) => e.kind === 'animal'), [scoped])
  const scopedFish = useMemo(() => scoped.filter((e) => e.kind === 'fish'), [scoped])

  const visible = useMemo(() => {
    if (kindFilter === 'animal') {
      return scopedAnimals.filter(
        (e) => (category === 'all' || e.category === category) && (!rareOnly || !!e.rare),
      )
    }
    if (kindFilter === 'fish') {
      return scopedFish.filter(
        (e) =>
          (water === 'all' || e.water === water) && (lure === 'all' || e.lure === lure),
      )
    }
    return scoped
  }, [scoped, scopedAnimals, scopedFish, kindFilter, category, rareOnly, water, lure])

  const visibleAnimals = useMemo(() => visible.filter((e) => e.kind === 'animal'), [visible])
  const visibleFish = useMemo(() => visible.filter((e) => e.kind === 'fish'), [visible])

  const animalGroups = useMemo(
    () =>
      FAUNA_CATEGORIES.map((c) => ({
        ...c,
        items: visibleAnimals.filter((e) => e.category === c.id),
      })).filter((g) => g.items.length > 0),
    [visibleAnimals],
  )

  const catCounts = useMemo(() => {
    const out: Record<string, number> = {}
    for (const c of FAUNA_CATEGORIES) out[c.id] = 0
    for (const e of scopedAnimals) if (e.category) out[e.category] = (out[e.category] ?? 0) + 1
    return out
  }, [scopedAnimals])
  const rareCount = scopedAnimals.filter((e) => e.rare).length
  const uniqueCount = scopedAnimals.filter((e) => e.category === 'unique').length
  const waterCount = (w: WaterKind) => scopedFish.filter((e) => e.water === w).length
  const lureCount = (l: LureSize) => scopedFish.filter((e) => e.lure === l).length

  const activeExtra =
    kindFilter === 'animal'
      ? category !== 'all' || rareOnly
      : kindFilter === 'fish'
        ? water !== 'all' || lure !== 'all'
        : false
  const anyFilter = pendingOnly || activeExtra || spotFilter !== null
  const spot = spotFilter ? (FAUNA_SPOT_BY_ID.get(spotFilter) ?? null) : null

  const clearFilters = () => {
    setKindFilter('all')
    setPendingOnly(false)
    setCategory('all')
    setRareOnly(false)
    setWater('all')
    setLure('all')
    setSpotFilter(null)
  }
  const changeKind = (k: KindFilter) => {
    setKindFilter(k)
    setCategory('all')
    setRareOnly(false)
    setWater('all')
    setLure('all')
  }

  const renderAnimal = (e: FaunaEntry) => {
    const isDone = doneSet.has(e.id)
    return (
      <article
        key={e.id}
        id={e.id}
        className={`card fauna-card ${isDone ? 'is-done' : ''} ${target?.id === e.id ? 'is-target' : ''}`}
        data-fauna-id={e.id}
        data-kind="animal"
        data-category={e.category}
        data-rare={e.rare ? 'true' : 'false'}
        data-unique={e.unique ? 'true' : 'false'}
        data-spot={e.spotId ?? ''}
      >
        <div className="fauna-card__head">
          <label className="fauna-check">
            <input
              type="checkbox"
              checked={isDone}
              onChange={(ev) => setFaunaDone(e.id, ev.target.checked)}
              aria-label={`Marcar ${e.name} como estudado`}
            />
            <span className="fauna-card__title">
              {e.name} <em className="fauna-card__en">{e.en}</em>
            </span>
          </label>
          <span className={`pill ${isDone ? 'pill--ok' : 'pill--muted'}`}>
            {isDone ? '✓ Estudado' : e.unique ? 'Único' : e.rare ? 'Raro' : 'Pendente'}
          </span>
        </div>
        <div className="fauna-badges">
          <span className="pill pill--info">{e.categoryLabel}</span>
          {e.weapon && (
            <span
              className={classWeapon(e.weapon)}
              title={`Arma recomendada: ${HUNT_WEAPONS[e.weapon].name}`}
            >
              {HUNT_WEAPONS[e.weapon].short}
            </span>
          )}
          {e.rare && <span className="pill pill--warn">Variante rara</span>}
          {e.unique && <span className="pill pill--warn">Snapmatic · único</span>}
          {e.pay && <span className="pill pill--muted">💰 {e.pay}</span>}
        </div>
        <p className="fauna-card__region">📍 {e.region}</p>
        <p className="fauna-card__where">{e.where}</p>
        {e.tips.length > 0 && (
          <ul className="tips hunt-tips">
            {e.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        )}
        <div className="row wrap fauna-card__actions">
          {e.spotId && (
            <a className="btn btn--sm btn--brand" href={`#/mapa?fauna=${e.spotId}`}>
              📍 Ver ponto no mapa
            </a>
          )}
          {e.legendMapHref && (
            <a className="btn btn--sm btn--brand" href={e.legendMapHref}>
              📍 Ver no mapa
            </a>
          )}
          {e.huntHref && (
            <a className="btn btn--sm" href={e.huntHref}>
              🏹 Ficha em Caças
            </a>
          )}
        </div>
      </article>
    )
  }

  const renderFish = (e: FaunaEntry) => {
    const isDone = doneSet.has(e.id)
    return (
      <article
        key={e.id}
        id={e.id}
        className={`card fauna-card fauna-card--fish ${isDone ? 'is-done' : ''} ${target?.id === e.id ? 'is-target' : ''}`}
        data-fauna-id={e.id}
        data-kind="fish"
        data-water={e.water}
        data-lure={e.lure}
        data-spot={e.spotId ?? ''}
      >
        <div className="fauna-card__head">
          <label className="fauna-check">
            <input
              type="checkbox"
              checked={isDone}
              onChange={(ev) => setFaunaDone(e.id, ev.target.checked)}
              aria-label={`Marcar ${e.name} como estudado`}
            />
            <span className="fauna-card__title">
              {e.name} <em className="fauna-card__en">{e.en}</em>
            </span>
          </label>
          <span className={`pill ${isDone ? 'pill--ok' : 'pill--muted'}`}>{isDone ? '✓ Estudado' : 'Pendente'}</span>
        </div>
        <div className="fauna-badges">
          <span className={`pill ${e.water === 'fresh' ? 'pill--fresh' : 'pill--salt'}`}>
            {e.water ? WATER_LABELS[e.water] : 'Peixe'}
          </span>
          {e.lure && <span className="pill pill--info">🪝 {lureLabel(e.lure, e.water)}</span>}
          {e.dare && <span className="pill pill--warn">{e.dare.startsWith('Desafio') ? 'Desafio do Cal' : 'Isca especial'}</span>}
        </div>
        <p className="fauna-card__region">📍 {e.region}</p>
        <p className="fauna-card__where">{e.where}</p>
        {e.tips.length > 0 && (
          <ul className="tips hunt-tips">
            {e.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        )}
        <div className="row wrap fauna-card__actions">
          {e.spotId && (
            <a className="btn btn--sm btn--brand" href={`#/mapa?fauna=${e.spotId}`}>
              📍 Ver ponto no mapa
            </a>
          )}
        </div>
      </article>
    )
  }

  return (
    <div className="stack hunt-page fauna-page">
      <section className="card hunt-hero fauna-hero">
        <div className="sec-head">
          <div>
            <p className="kicker">Leonida · Fauna e pesca</p>
            <h1 className="h1">Fauna e peixes</h1>
          </div>
          <span className="pill pill--info">
            {FAUNA_COUNTS.animals} animais · {FAUNA_COUNTS.fish} peixes
          </span>
        </div>
        <p className="small muted">
          O catálogo completo das listas do Progresso: <strong>{FAUNA_COUNTS.animals} animais de caça</strong> e{' '}
          <strong>{FAUNA_COUNTS.fish} espécies de peixe</strong> ({FAUNA_COUNTS.total} no total). Marque cada espécie
          estudada com os <strong>binóculos</strong> (zoom + segurar R1/RB; nos peixes basta mergulhar perto — não precisa
          pescar para o Progresso). O contador <strong>“Espécies estudadas (binóculos)”</strong> da aba 100% agora é{' '}
          <strong>automático</strong>: as {FAUNA_COUNTS.total} do catálogo contam sozinhas e o campo “Outras espécies”
          completa as 100 exigidas (qualquer uma das 255 do jogo vale).
        </p>
        <div className="hunt-progress">
          <div className="hunt-progress__item" data-progress="fauna-animals">
            <div className="hunt-progress__top">
              <span className="small muted">Animais de caça</span>
              <strong>
                {animalsDone}/{FAUNA_COUNTS.animals}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctAnimals}%` }} />
            </div>
          </div>
          <div className="hunt-progress__item" data-progress="fauna-fish">
            <div className="hunt-progress__top">
              <span className="small muted">Peixes</span>
              <strong>
                {fishDone}/{FAUNA_COUNTS.fish}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctFish}%` }} />
            </div>
          </div>
          <div className="hunt-progress__item" data-progress="fauna-catalog">
            <div className="hunt-progress__top">
              <span className="small muted">Estudadas no catálogo</span>
              <strong>
                {catalogDone}/{FAUNA_COUNTS.total}
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctCatalog}%` }} />
            </div>
          </div>
          <div className="hunt-progress__item" data-progress="fauna-100">
            <div className="hunt-progress__top">
              <span className="small muted">Espécies para o 100%</span>
              <strong>
                {speciesAuto}/100
              </strong>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="progress__fill" style={{ width: `${pctSpecies}%` }} />
            </div>
          </div>
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm btn--brand" href="#/mapa?fauna=1">
            📍 Abrir mapa da fauna
          </a>
          <a className="btn btn--sm" href="#/cem">
            🏆 Ver contador no 100%
          </a>
          <a className="btn btn--sm" href="#/cacas">
            🏹 Caças lendárias do Bret
          </a>
        </div>
      </section>

      <details
        className="card hunt-guide fauna-guide"
        open={guideOpen}
        onToggle={(ev) => setGuideOpen(ev.currentTarget.open)}
      >
        <summary>
          <span className="hunt-guide__title">Como estudar, pescar e vender</span>
          <span className="small muted">binóculos · R1/RB · iscas · Pristine</span>
        </summary>
        <ol className="hunt-steps">
          <li>
            <strong>Estude, não precisa matar:</strong> animais entram no Progresso com os binóculos (zoom máximo e segurar
            R1/RB); peixes entram mergulhando perto e segurando R1/RB. Matar ou fisgar não é obrigatório para estudar.
          </li>
          <li>
            <strong>Animais de caça:</strong> para vender a carcaça, faça a missão <em>Veteran Hunted</em> (Bret Vogel, Cap.
            2, só Jason) e use a arma certa — SM-69 (grandes), Mediator (coyotes, lince, raposa branca) ou W-22 (pequenos,
            aves, répteis). Um tiro com Focus = carcaça <strong>Pristine</strong>.
          </li>
          <li>
            <strong>Peixes e iscas:</strong> para o troféu <em>Pro Angler</em> (pegar todas as 35), compre a isca certa nas
            Ammu-Nations com ícone de peixe ou no balcão da Chuck’s Tackle em Key Lento. A <strong>Candy Cane</strong> fica
            na bancada da garagem da Anti Sugar Residence, a sudoeste de Ambrosia.
          </li>
          <li>
            <strong>Raros e únicos:</strong> são 17 variantes raras (albino, melânica, dourada, azul, vermelha…) e 8 animais
            “Unique” (Snapmatic). Os 8 únicos só aparecem depois da dica do Bret e têm a ficha completa na aba Caças.
          </li>
          <li>
            <strong>100%:</strong> o jogo pede 100 espécies estudadas entre as 255 existentes. Aqui, as 96 do catálogo
            contam automaticamente; use “Outras espécies” para aves, mamíferos, pets ou aquáticos que você estudou fora das
            listas.
          </li>
        </ol>
        <div className="hunt-weapons fauna-lures">
          {LURE_GUIDE.map((g) => (
            <div className="hunt-weapon" key={g.label}>
              <div>
                <strong>
                  {g.label} <span className="muted">({lureFishCount(g.size, g.water)})</span>
                </strong>
                <span>{fishExamples(g.size, g.water).join(', ')}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ margin: '10px 0 0' }}>
          Fonte das iscas e locais dos peixes: PowerPyx (All Fish), GTA Boss, u7buy e GTA6 Tracker. Para peixes, o local é
          onde a espécie costuma aparecer — use a isca da coluna (tamanho + água) e arremesse por perto.
        </p>
      </details>

      <section className="card hunt-filters fauna-filters">
        <div className="chips" role="group" aria-label="Filtrar fauna por tipo">
          {(
            [
              ['all', `Tudo (${scoped.length})`],
              ['animal', `Animais (${scopedAnimals.length})`],
              ['fish', `Peixes (${scopedFish.length})`],
            ] as [KindFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip chip--btn ${kindFilter === id ? 'is-active' : ''}`}
              onClick={() => changeKind(id)}
              aria-pressed={kindFilter === id}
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
            ◌ Só pendentes ({FAUNA.filter((e) => !doneSet.has(e.id) && (!spotFilter || e.spotId === spotFilter)).length})
          </button>
        </div>

        {kindFilter === 'animal' && (
          <>
            <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar fauna por categoria">
              <span className="small chips__label">Categoria:</span>
              <button
                type="button"
                className={`chip chip--btn ${category === 'all' ? 'is-active' : ''}`}
                onClick={() => setCategory('all')}
                aria-pressed={category === 'all'}
              >
                Todas ({scopedAnimals.length})
              </button>
              {FAUNA_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`chip chip--btn ${category === c.id ? 'is-active' : ''}`}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={category === c.id}
                >
                  {c.short} ({catCounts[c.id] ?? 0})
                </button>
              ))}
            </div>
            <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar animais raros e únicos">
              <button
                type="button"
                className={`chip chip--btn ${rareOnly ? 'is-active' : ''}`}
                onClick={() => {
                  const next = !rareOnly
                  setRareOnly(next)
                  if (next && category === 'unique') setCategory('all')
                }}
                aria-pressed={rareOnly}
              >
                ✦ Só raros/variantes ({rareCount})
              </button>
              <button
                type="button"
                className={`chip chip--btn ${category === 'unique' ? 'is-active' : ''}`}
                onClick={() => {
                  const next = category === 'unique' ? 'all' : 'unique'
                  setCategory(next)
                  if (next === 'unique') setRareOnly(false)
                }}
                aria-pressed={category === 'unique'}
              >
                🐾 Só únicos ({uniqueCount})
              </button>
            </div>
          </>
        )}

        {kindFilter === 'fish' && (
          <>
            <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar peixes por água">
              <span className="small chips__label">Água:</span>
              <button
                type="button"
                className={`chip chip--btn ${water === 'all' ? 'is-active' : ''}`}
                onClick={() => setWater('all')}
                aria-pressed={water === 'all'}
              >
                Todas ({scopedFish.length})
              </button>
              {WATERS.map((w) => (
                <button
                  key={w}
                  type="button"
                  className={`chip chip--btn ${water === w ? 'is-active' : ''}`}
                  onClick={() => setWater(w)}
                  aria-pressed={water === w}
                >
                  {WATER_LABELS[w]} ({waterCount(w)})
                </button>
              ))}
            </div>
            <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar peixes por isca">
              <span className="small chips__label">Isca:</span>
              <button
                type="button"
                className={`chip chip--btn ${lure === 'all' ? 'is-active' : ''}`}
                onClick={() => setLure('all')}
                aria-pressed={lure === 'all'}
              >
                Todas ({scopedFish.length})
              </button>
              {LURE_SIZES.map((l) => (
                <button
                  key={l}
                  type="button"
                  className={`chip chip--btn ${lure === l ? 'is-active' : ''}`}
                  onClick={() => setLure(l)}
                  aria-pressed={lure === l}
                >
                  {LURE_LABELS[l]} ({lureCount(l)})
                </button>
              ))}
            </div>
          </>
        )}

        {anyFilter && (
          <div className="row wrap" style={{ marginTop: 8, alignItems: 'center' }}>
            <button type="button" className="linkbtn" onClick={clearFilters}>
              Limpar filtros
            </button>
            <span className="small muted">
              Mostrando {visible.length} de {FAUNA.length} espécies
            </span>
          </div>
        )}

        {spot && (
          <div className="callout fauna-spot-banner" data-spot-filter={spot.id}>
            <strong>📍 Ponto no mapa: {spot.label}</strong> <span className="muted">· {SPOT_KIND_LABELS[spot.kind]}</span>
            <p className="small muted" style={{ margin: '4px 0 0' }}>
              {spot.where}
            </p>
            <button type="button" className="linkbtn" onClick={() => setSpotFilter(null)}>
              Mostrar todas as espécies
            </button>
          </div>
        )}

        <p className="small muted" style={{ margin: '8px 0 0' }}>
          Estudo = <strong>binóculos</strong> (R1/RB com zoom) nos animais e <strong>mergulhar perto + R1/RB</strong> nos
          peixes. A arma recomendada dos animais que aparecem nos Target Decks vem da ficha do Bret; para os demais é a
          recomendação geral por porte/família. Valores em <strong>P</strong> = Pristine e <strong>G</strong> = Good são
          aproximados.
        </p>
      </section>

      <section className="card fauna-other" data-fauna-other={other}>
        <div className="sec-head" style={{ marginBottom: 6 }}>
          <div>
            <p className="kicker">Para fechar as 100 espécies</p>
            <h2 className="h2" style={{ fontSize: '1.02rem' }}>
              Outras espécies (fora das listas)
            </h2>
          </div>
          <span className="pill pill--info">
            {catalogDone} do catálogo + {other} outras = {speciesAuto}/100
          </span>
        </div>
        <p className="small muted" style={{ margin: '0 0 8px' }}>
          Aves, mamíferos, gatos e cachorros, aquáticos e “outros” do jogo também contam para as 100 espécies estudadas com
          os binóculos (são 255 no total). Anote aqui quantas você já estudou fora dos 61 animais de caça e dos 35 peixes.
        </p>
        <div className="escala-row fauna-other__row">
          <button
            type="button"
            className="stepbtn p100-btn"
            disabled={other <= 0}
            onClick={() => setFaunaOther(other - 1)}
            aria-label="Diminuir outras espécies em 1"
          >
            −
          </button>
          <input
            className="p100-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={other === 0 ? '' : String(other)}
            placeholder="0"
            aria-label="Outras espécies estudadas fora das listas (0 a 100)"
            onChange={(ev) => setFaunaOther(parseDigits(ev.target.value, 100))}
          />
          <button
            type="button"
            className="stepbtn p100-btn"
            disabled={other >= 100}
            onClick={() => setFaunaOther(other + 1)}
            aria-label="Aumentar outras espécies em 1"
          >
            +
          </button>
          <span className="small muted">de 100 (0–100)</span>
          {other > 0 && (
            <button type="button" className="linkbtn" onClick={() => setFaunaOther(0)}>
              Zerar
            </button>
          )}
        </div>
      </section>

      {visible.length === 0 && (
        <section className="card">
          <p className="muted" style={{ margin: 0 }}>
            {pendingOnly && scoped.length === 0
              ? 'Tudo que está neste filtro já foi estudado. ✓'
              : 'Nenhuma espécie combina com esses filtros.'}
          </p>
          {anyFilter && (
            <button type="button" className="linkbtn" style={{ marginTop: 6 }} onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
        </section>
      )}

      {animalGroups.map((g) => (
        <section className="fauna-section" key={g.id} aria-labelledby={`fauna-cat-${g.id}`}>
          <div className="sec-head">
            <div>
              <p className="kicker">
                {g.items.length} espécie{g.items.length === 1 ? '' : 's'}
                {g.id === 'unique' ? ' · aparecem só após a dica do Bret' : ''}
              </p>
              <h2 className="h2" id={`fauna-cat-${g.id}`}>
                {g.label}
              </h2>
            </div>
            <span className="pill pill--muted">
              {g.items.filter((e) => doneSet.has(e.id)).length}/{g.items.length} estudados
            </span>
          </div>
          <div className="fauna-list">{g.items.map(renderAnimal)}</div>
        </section>
      ))}

      {visibleFish.length > 0 && (
        <section className="fauna-section" aria-labelledby="fauna-fish-title">
          <div className="sec-head">
            <div>
              <p className="kicker">
                {FAUNA_COUNTS.fresh} de água doce · {FAUNA_COUNTS.salt} de água salgada
              </p>
              <h2 className="h2" id="fauna-fish-title">
                Peixes
              </h2>
            </div>
            <span className="pill pill--muted">
              {visibleFish.filter((e) => doneSet.has(e.id)).length}/{visibleFish.length} estudados
            </span>
          </div>
          <p className="small muted">
            Para o Progresso basta <strong>mergulhar perto e segurar R1/RB</strong>. Para pegar (troféu Pro Angler), use a
            isca indicada em cada card — a cor/tamanho da isca importa: pequena, média, grande (por água) ou Candy Cane.
          </p>
          <div className="fauna-list">{visibleFish.map(renderFish)}</div>
        </section>
      )}

      <p className="small muted hunt-source">{FAUNA_SOURCE_NOTE}</p>
    </div>
  )
}
