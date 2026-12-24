import { useEffect, useMemo, useState } from 'react'
import { Rich } from '../components/Rich'
import { missionNamePt, missionPt } from '../data/missionNames'
import { allMissables } from '../data/missables'
import { missionTips } from '../data/missionTips'
import { allMissions, missionKindLabels } from '../data/missions'
import type { MissionKind } from '../data/missions'
import { firstOpenRoadmapStep, roadmapChapters } from '../data/roadmap'
import { cycleMission, missionCounts } from '../lib/logic'
import { missionLabel, resolveMission } from '../lib/view'
import { useProfile } from '../state/ProfileContext'

const kinds: MissionKind[] = ['main', 'extra', 'optional', 'strand']
const CHAPTERS = [1, 2, 3, 4, 5]
/** Perdíveis que têm a mesma missão ligada pelo id (ex.: bad-driver, shayna). */
const missableIds = new Set(allMissables.map((m) => m.id))

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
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

export function Missions() {
  const { profile, setMission } = useProfile()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<MissionKind | 'all'>('all')
  // Abre no capítulo em que a pessoa está (perfil limpo → Cap. 1; autor → Cap. 4).
  const [chapter, setChapter] = useState<number | 'all'>(() => firstOpenRoadmapStep(profile.steps)?.chapter ?? 5)
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  // Links diretos: #/missoes?missao=<id> (abre o capítulo, limpa filtros e destaca)
  // e #/missoes?cap=<1..5>.
  useEffect(() => {
    const apply = () => {
      const missionId = hashParam('missao')
      const found = missionId ? allMissions.find((m) => m.id === missionId) : null
      if (found) {
        setChapter(found.chapter ?? 4)
        setKind('all')
        setQuery('')
        setTarget({ id: found.id, tick: Date.now() })
        return
      }
      setTarget((cur) => (cur ? null : cur))
      const ch = Math.floor(Number(hashParam('cap')))
      if (ch >= 1 && ch <= 5) setChapter(ch)
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])

  useEffect(() => {
    if (!target) return
    const t = window.setTimeout(() => {
      document.getElementById(`missao-${target.id}`)?.scrollIntoView({ behavior: 'instant', block: 'center' })
    }, 160)
    return () => window.clearTimeout(t)
  }, [target, chapter, kind, query])

  const statuses = useMemo(
    () => Object.fromEntries(allMissions.map((m) => [m.id, resolveMission(profile, m)])),
    [profile],
  )

  const chapterCounts = useMemo(() => {
    const counts: Record<number, number> = {}
    for (const ch of CHAPTERS) counts[ch] = allMissions.filter((m) => (m.chapter ?? 4) === ch).length
    return counts
  }, [])

  // Contadores de status refletem o capítulo selecionado (ou todos).
  const counts = useMemo(() => {
    const scoped = chapter === 'all' ? allMissions : allMissions.filter((m) => (m.chapter ?? 4) === chapter)
    return missionCounts(Object.fromEntries(scoped.map((m) => [m.id, statuses[m.id]])))
  }, [chapter, statuses])

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return allMissions.filter((m) => {
      const ch = m.chapter ?? 4
      if (chapter !== 'all' && ch !== chapter) return false
      if (kind !== 'all' && m.kind !== kind) return false
      if (!q) return true
      const tips = m.tips ?? missionTips[m.id] ?? []
      const hay = normalize(
        [
          m.name,
          missionPt(m.id),
          m.who ?? '',
          m.detail ?? '',
          m.note ?? '',
          `capítulo ${ch} cap ${ch} ${chapterTitle(ch)}`,
          tips.join(' '),
          missionLabel[statuses[m.id]],
        ].join(' '),
      )
      return hay.includes(q)
    })
  }, [chapter, kind, query, statuses])

  const clearFilters = () => {
    setQuery('')
    setKind('all')
    setChapter('all')
  }

  // Próxima missão pendente na ordem do jogo (capítulo → número da missão): ignora feitas e perdidas.
  const nextPending = useMemo(() => {
    const order = (m: (typeof allMissions)[number]) => {
      const n = parseInt(m.n ?? '', 10)
      return Number.isFinite(n) ? n : 9999
    }
    const ordered = allMissions
      .map((m, i) => ({ m, i }))
      .sort(
        (a, b) =>
          (a.m.chapter ?? 4) - (b.m.chapter ?? 4) ||
          order(a.m) - order(b.m) ||
          a.i - b.i,
      )
      .map((x) => x.m)
    const pending = ordered.filter((m) => {
      const st = statuses[m.id]
      return st !== 'done' && st !== 'lost'
    })
    return pending.find((m) => m.kind === 'main') ?? pending[0] ?? null
  }, [statuses])

  const jumpToMission = (m: (typeof allMissions)[number]) => {
    setChapter(m.chapter ?? 4)
    setKind('all')
    setQuery('')
    setTarget({ id: m.id, tick: Date.now() })
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">História completa · Capítulos 1 a 5</p>
            <h1 className="h1">Missões</h1>
          </div>
          <span className="pill pill--info">{allMissions.length} entradas</span>
        </div>
        <p className="small muted">
          Clique no selo de status para alternar: <strong>bloqueada → disponível → feito → bloqueada</strong>{' '}
          (perdido vira disponível ao clicar). Filtre por <strong>capítulo</strong> e por tipo; em cada missão, abra{' '}
          <strong>“💡 Como fazer”</strong> para ver a ordem recomendada e as dicas — dá para seguir só se você quiser. Os
          nomes originais em inglês aparecem com uma <strong>tradução livre em português entre parênteses</strong>.
          Missões com passo no Roteiro ficam <strong>sincronizadas</strong>: marcar o passo no Roteiro marca a missão como
          feita aqui (e marcar a missão como feita marca o passo lá; desmarcar desfaz os dois).
        </p>

        <div className="chips" style={{ marginTop: 10 }}>
          <span className="chip chip--ok">✓ {counts.done} feitas</span>
          <span className="chip chip--warn">◐ {counts.open} disponíveis</span>
          <span className="chip">🔒 {counts.locked} bloqueadas</span>
          {counts.lost > 0 && <span className="chip chip--danger">✕ {counts.lost} perdidas</span>}
          <span className="chip chip--muted">
            {chapter === 'all' ? 'Todos os capítulos' : `Cap. ${chapter} · ${chapterTitle(chapter)}`}
          </span>
        </div>

        <div className="chips chips--scroll" style={{ marginTop: 12 }} role="group" aria-label="Filtrar por capítulo">
          <button
            type="button"
            className={`chip chip--btn ${chapter === 'all' ? 'is-active' : ''}`}
            onClick={() => setChapter('all')}
            aria-pressed={chapter === 'all'}
          >
            Todos os capítulos ({allMissions.length})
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

        {chapter !== 'all' && (
          <div className="row wrap" style={{ marginTop: 10 }}>
            <a className="btn btn--sm" href={`#/roteiro?cap=${chapter}`}>
              🧭 Roteiro do Cap. {chapter}
            </a>
            <a className="btn btn--sm" href={`#/perdiveis?cap=${chapter}`}>
              ⚠️ Perdíveis do Cap. {chapter}
            </a>
          </div>
        )}

        <div className="row wrap" style={{ marginTop: 12 }}>
          <input
            className="search"
            type="search"
            placeholder="Buscar missão, personagem, capítulo, dica…"
            aria-label="Buscar missão"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="chips" style={{ marginTop: 10 }} role="group" aria-label="Filtrar por tipo">
          <button
            type="button"
            className={`chip chip--btn ${kind === 'all' ? 'is-active' : ''}`}
            onClick={() => setKind('all')}
          >
            Todas
          </button>
          {kinds.map((k) => (
            <button
              type="button"
              key={k}
              className={`chip chip--btn ${kind === k ? 'is-active' : ''}`}
              onClick={() => setKind(k)}
            >
              {missionKindLabels[k]}
            </button>
          ))}
        </div>

        <div className="row wrap" style={{ marginTop: 10, justifyContent: 'space-between' }}>
          {nextPending ? (
            <>
              <span className="small muted">
                Próxima pendente: <strong>Cap. {nextPending.chapter ?? 4} · {nextPending.n ? `${nextPending.n} · ` : ''}{missionNamePt(nextPending)}</strong>
              </span>
              <button
                type="button"
                className="btn btn--sm btn--brand"
                data-jump="next-mission"
                onClick={() => jumpToMission(nextPending)}
              >
                Ir para a próxima pendente ↓
              </button>
            </>
          ) : (
            <span className="small muted">Nenhuma missão pendente — tudo marcado como feito ou perdido. ✓</span>
          )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="card">
          <p className="muted">Nenhuma missão encontrada com esses filtros.</p>
          <div className="row wrap" style={{ marginTop: 8 }}>
            <button type="button" className="btn btn--sm" onClick={clearFilters}>
              Limpar filtros
            </button>
          </div>
        </section>
      ) : (
        <section className="card">
          <p className="small muted" style={{ marginBottom: 8 }}>
            Mostrando <strong>{filtered.length}</strong> de {allMissions.length} missões.
          </p>
          <ul className="rows">
            {filtered.map((m) => {
              const st = statuses[m.id]
              const tips = m.tips ?? missionTips[m.id]
              const ch = m.chapter ?? 4
              return (
                <li
                  className={`missao ${target?.id === m.id ? 'is-target' : ''}`}
                  id={`missao-${m.id}`}
                  key={m.id}
                >
                  {m.n && <span className="missao__n">{m.n}</span>}
                  <div className="missao__body">
                    <div className="missao__title">
                      <span>{missionNamePt(m)}</span>
                      <span className={`kind kind--${m.kind}`}>{missionKindLabels[m.kind]}</span>
                      {chapter === 'all' && <span className="kind kind--cap">Cap. {ch}</span>}
                    </div>
                    {m.who && <div className="missao__who">{m.who}</div>}
                    {m.detail && <p className="missao__detail">{m.detail}</p>}
                    {m.note && <p className="missao__note">{m.note}</p>}
                    {missableIds.has(m.id) && (
                      <a className="missao__link" href={`#/perdiveis?item=${m.id}`}>
                        ⚠️ Ver perdível: {m.name} →
                      </a>
                    )}
                    {tips && tips.length > 0 && (
                      <details className="mission-guide">
                        <summary>
                          💡 Como fazer ({tips.length} {tips.length === 1 ? 'dica' : 'dicas'})
                        </summary>
                        <ol className="guide-steps">
                          {tips.map((t, i) => (
                            <li key={i}>
                              <Rich text={t} />
                            </li>
                          ))}
                        </ol>
                      </details>
                    )}
                  </div>
                  <button
                    type="button"
                    className={`status status--${st}`}
                    title="Clique para mudar o status"
                    aria-label={`Status de ${missionNamePt(m)}: ${missionLabel[st]}. Clique para alternar.`}
                    onClick={() => setMission(m.id, cycleMission(st))}
                  >
                    {missionLabel[st]}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
