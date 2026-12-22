import { useMemo, useState } from 'react'
import { Rich } from '../components/Rich'
import { missionTips } from '../data/missionTips'
import { missionKindLabels, missions } from '../data/missions'
import type { MissionKind } from '../data/missions'
import { cycleMission, missionCounts } from '../lib/logic'
import { missionLabel, resolveMission } from '../lib/view'
import { useProfile } from '../state/ProfileContext'

const kinds: MissionKind[] = ['main', 'extra', 'optional', 'strand']

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function Missions() {
  const { profile, setMission } = useProfile()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<MissionKind | 'all'>('all')

  const statuses = useMemo(
    () => Object.fromEntries(missions.map((m) => [m.id, resolveMission(profile, m)])),
    [profile],
  )
  const counts = missionCounts(statuses)

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return missions.filter((m) => {
      if (kind !== 'all' && m.kind !== kind) return false
      if (!q) return true
      const hay = normalize(
        [
          m.name,
          m.who ?? '',
          m.detail ?? '',
          m.note ?? '',
          (missionTips[m.id] ?? []).join(' '),
          missionLabel[statuses[m.id]],
        ].join(' '),
      )
      return hay.includes(q)
    })
  }, [kind, query, statuses])

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Capítulo 4 · Vice City, Baby</p>
            <h1 className="h1">Missões</h1>
          </div>
          <span className="pill pill--info">{missions.length} entradas</span>
        </div>
        <p className="small muted">
          Clique no selo de status para alternar: <strong>bloqueada → disponível → feito → bloqueada</strong>{' '}
          (perdido vira disponível ao clicar). As missões dos Capítulos 1–3 e 5 estão no{' '}
          <a href="#/roteiro">Roteiro completo</a>.
        </p>
        <p className="small muted" style={{ marginTop: 6 }}>
          Em cada missão, abra <strong>“💡 Como fazer”</strong> para ver a ordem recomendada e as dicas — dá para seguir
          só se você quiser.
        </p>
        <div className="chips" style={{ marginTop: 10 }}>
          <span className="chip chip--ok">✓ {counts.done} feitas</span>
          <span className="chip chip--warn">◐ {counts.open} disponíveis</span>
          <span className="chip">🔒 {counts.locked} bloqueadas</span>
          {counts.lost > 0 && <span className="chip chip--danger">✕ {counts.lost} perdidas</span>}
        </div>
        <div className="row wrap" style={{ marginTop: 12 }}>
          <input
            className="search"
            type="search"
            placeholder="Buscar missão, personagem, nota…"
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
      </section>

      {filtered.length === 0 ? (
        <section className="card">
          <p className="muted">Nenhuma missão encontrada com esses filtros.</p>
        </section>
      ) : (
        <section className="card">
          <ul className="rows">
            {filtered.map((m) => {
              const st = statuses[m.id]
              const tips = missionTips[m.id]
              return (
                <li className="missao" key={m.id}>
                  {m.n && <span className="missao__n">{m.n}</span>}
                  <div className="missao__body">
                    <div className="missao__title">
                      <span>{m.name}</span>
                      <span className={`kind kind--${m.kind}`}>{missionKindLabels[m.kind]}</span>
                    </div>
                    {m.who && <div className="missao__who">{m.who}</div>}
                    {m.detail && <p className="missao__detail">{m.detail}</p>}
                    {m.note && <p className="missao__note">{m.note}</p>}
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
                    aria-label={`Status de ${m.name}: ${missionLabel[st]}. Clique para alternar.`}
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
