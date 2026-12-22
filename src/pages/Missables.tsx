import { useEffect, useMemo, useState } from 'react'
import { missionNamePt } from '../data/missionNames'
import { allMissables } from '../data/missables'
import { allMissions } from '../data/missions'
import { firstOpenRoadmapStep, roadmapChapters } from '../data/roadmap'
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

const CHAPTERS = [1, 2, 3, 4, 5]

/** Missões ligadas ao perdível pelo mesmo id (ex.: bad-driver, shayna, c1-get-shirleys-rum). */
const missionById = new Map(allMissions.map((m) => [m.id, m]))

const emptyChapterNote: Record<number, string> = {
  2: 'O Capítulo 2 não tem perdíveis de troféu ou 100%: as cartas do Starlet Motel (#1 Vicki e #2 Victor Maravilla) e os cofres Kolt (6823, 6969 e 0300) são oportunidades recomendadas antes de ir para Vice City — veja na aba Extras.',
  5: 'Nada no Capítulo 5 é perdível: depois dos créditos o jogo volta para antes do ponto sem volta e tudo continua aberto no pós-jogo. Só não esqueça os dois saves manuais: antes de Protective Custody e antes de The End of the Road.',
}

function chapterTitle(ch: number): string {
  return roadmapChapters.find((c) => c.n === ch)?.title ?? ''
}

function hashParam(name: string): string | null {
  const m = new RegExp(`[?&]${name}=([^&]+)`).exec(window.location.hash)
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

export function Missables() {
  const { profile, setMissed } = useProfile()
  const [filter, setFilter] = useState<MissedStatus | 'all'>('all')
  // Abre no capítulo atual da pessoa (perfil limpo → Cap. 1; autor → Cap. 4).
  const [chapter, setChapter] = useState<number | 'all'>(() => firstOpenRoadmapStep(profile.steps)?.chapter ?? 5)
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  // Link direto: #/perdiveis?item=<id> (abre o capítulo do item, limpa filtros e destaca).
  useEffect(() => {
    const apply = () => {
      const itemId = hashParam('item')
      const found = itemId ? allMissables.find((m) => m.id === itemId) : null
      if (found) {
        setChapter(found.chapter ?? 4)
        setFilter('all')
        setTarget({ id: found.id, tick: Date.now() })
        return
      }
      setTarget((cur) => (cur ? null : cur))
      const capM = /[?&]cap=(\d+)/.exec(window.location.hash)
      const wantedCap = capM ? parseInt(capM[1], 10) : NaN
      if (wantedCap >= 1 && wantedCap <= 5) {
        setChapter(wantedCap)
        setFilter('all')
      }
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])

  useEffect(() => {
    if (!target) return
    const t = window.setTimeout(() => {
      document.getElementById(`perdivel-${target.id}`)?.scrollIntoView({ behavior: 'instant', block: 'center' })
    }, 160)
    return () => window.clearTimeout(t)
  }, [target, chapter, filter])

  const items = useMemo(
    () => allMissables.map((m) => ({ m, status: resolveMissed(profile, m) })),
    [profile],
  )

  const chapterCounts = useMemo(() => {
    const counts: Record<number, number> = {}
    for (const ch of CHAPTERS) counts[ch] = allMissables.filter((m) => (m.chapter ?? 4) === ch).length
    return counts
  }, [])

  const scoped = useMemo(
    () => (chapter === 'all' ? items : items.filter((i) => (i.m.chapter ?? 4) === chapter)),
    [chapter, items],
  )

  const counts: Record<MissedStatus, number> = { pending: 0, done: 0, lost: 0 }
  scoped.forEach((i) => {
    counts[i.status]++
  })

  const visible = scoped.filter((i) => filter === 'all' || i.status === filter)
  const emptyChapter = chapter !== 'all' && chapterCounts[chapter] === 0

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Checklist de prazos · Capítulos 1 a 5</p>
            <h1 className="h1">Perdíveis</h1>
          </div>
          <span className="pill pill--info">{allMissables.length} itens</span>
        </div>
        <p className="small muted">
          O que é único, onde fica e até quando dá tempo. Clique no status para alternar:{' '}
          <strong>pendente → feito → perdido → pendente</strong>.
        </p>
        <p className="small muted" style={{ marginTop: 6 }}>
          O <strong>Capítulo 4</strong> é o que tem mais prazos; os Capítulos <strong>1</strong> e <strong>3</strong>{' '}
          têm itens que fecham em pontos específicos, e os Capítulos <strong>2</strong> e <strong>5</strong> não têm
          perdíveis de troféu/100%. Dicas extras (cofres, regras) ficam na aba <a href="#/extras">Extras</a>.
        </p>

        <div className="chips chips--scroll" style={{ marginTop: 12 }} role="group" aria-label="Filtrar perdíveis por capítulo">
          <button
            type="button"
            className={`chip chip--btn ${chapter === 'all' ? 'is-active' : ''}`}
            onClick={() => setChapter('all')}
            aria-pressed={chapter === 'all'}
          >
            Todos os capítulos ({allMissables.length})
          </button>
          {CHAPTERS.map((ch) => (
            <button
              type="button"
              key={ch}
              className={`chip chip--btn ${chapter === ch ? 'is-active' : ''}`}
              onClick={() => setChapter(ch)}
              aria-pressed={chapter === ch}
              title={`Cap. ${ch} — ${chapterTitle(ch)}`}
            >
              Cap. {ch} · {chapterTitle(ch)} ({chapterCounts[ch]})
            </button>
          ))}
        </div>

        <div className="chips" style={{ marginTop: 10 }}>
          <span className="chip chip--warn">◐ {counts.pending} pendentes</span>
          <span className="chip chip--ok">✓ {counts.done} feitos</span>
          <span className="chip chip--danger">✕ {counts.lost} perdidos</span>
        </div>

        {chapter !== 'all' && (
          <div className="row wrap" style={{ marginTop: 10 }}>
            <a className="btn btn--sm" href={`#/roteiro?cap=${chapter}`}>
              🧭 Roteiro do Cap. {chapter}
            </a>
            <a className="btn btn--sm" href={`#/missoes?cap=${chapter}`}>
              🎯 Missões do Cap. {chapter}
            </a>
          </div>
        )}

        {!emptyChapter && (
          <div className="chips" style={{ marginTop: 10 }} role="group" aria-label="Filtrar perdíveis por status">
            {filters.map((f) => (
              <button
                type="button"
                key={f.id}
                className={`chip chip--btn ${filter === f.id ? 'is-active' : ''}`}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {emptyChapter ? (
        <section className="card card--ok">
          <h2 className="h2">
            Cap. {chapter} · {chapterTitle(chapter)} — nada é perdível
          </h2>
          <p className="small muted">{emptyChapterNote[chapter]}</p>
          <div className="row wrap" style={{ marginTop: 10 }}>
            <a className="btn btn--sm" href={`#/roteiro?cap=${chapter}`}>
              Ver roteiro do Cap. {chapter}
            </a>
            <a className="btn btn--sm" href="#/extras">
              Cofres e dicas
            </a>
          </div>
        </section>
      ) : (
        <section className="card">
          {visible.length === 0 ? (
            <p className="muted">Nada com esse filtro.</p>
          ) : (
            <ul className="rows">
              {visible.map(({ m, status }) => {
                const ch = m.chapter ?? 4
                return (
                  <li
                    className={`missable ${status === 'done' ? 'is-done' : ''} ${target?.id === m.id ? 'is-target' : ''}`}
                    id={`perdivel-${m.id}`}
                    key={m.id}
                  >
                    <span className="missable__icon" aria-hidden="true">
                      {kindIcon[m.kind] ?? '•'}
                    </span>
                    <div className="missable__body">
                      <div className="missable__title">
                        {chapter === 'all' && <span className="kind kind--cap">Cap. {ch}</span>} {m.name}
                      </div>
                      <p className="missable__where">{m.where}</p>
                      <p className="missable__deadline">
                        <strong>Prazo:</strong> {m.deadline}
                      </p>
                      {missionById.get(m.id) && (
                        <a className="missable__link" href={`#/missoes?missao=${m.id}`}>
                          🎯 Ver missão: {missionNamePt(missionById.get(m.id)!)} →
                        </a>
                      )}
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
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
