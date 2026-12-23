import { useMemo } from 'react'
import { CHALLENGE_FOR_100, CHALLENGE_FOR_TROPHY, CHALLENGE_TOTAL } from '../data/challengesMeta'
import { allMissions } from '../data/missions'
import { checks100, checklistProgress, counters100 } from '../data/progress100'
import { RANDY_CARS } from '../data/randy'
import { countRoadmapSteps, roadmapSteps } from '../data/roadmap'
import { parseDigits } from '../lib/logic'
import { resolveMission } from '../lib/view'
import { useProfile } from '../state/ProfileContext'

function pctOf(value: number, target: number): number {
  return target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0
}

export function Progress100() {
  const { profile, setChecklistCounter, setChecklistCheck } = useProfile()
  const { counters, checks } = profile.checklist
  const progress = useMemo(() => checklistProgress(counters, checks), [counters, checks])
  const checkSet = useMemo(() => new Set(checks), [checks])

  const randyDone = RANDY_CARS.filter((c) => profile.randyDone.includes(c.id)).length
  const mainMissions = useMemo(() => allMissions.filter((m) => m.kind === 'main'), [])
  const mainDone = mainMissions.filter((m) => resolveMission(profile, m) === 'done').length
  const roadmap = useMemo(() => countRoadmapSteps(roadmapSteps, profile.steps), [profile.steps])
  const challengesDone = (profile.challengesDone ?? []).length

  return (
    <div className="stack">
      <section className="card card--ok">
        <div className="sec-head">
          <div>
            <p className="kicker">Checklist de 100%</p>
            <h1 className="h1">Rumo aos 100%</h1>
          </div>
          <span className={`pill ${progress.pct === 100 ? 'pill--ok' : 'pill--info'}`}>{progress.pct}% do checklist</span>
        </div>
        <p className="small muted">
          Acompanhe os sistemas e colecionáveis que contam para 100%: <strong>{counters100.length} contadores</strong>{' '}
          (WAiNK, vida selvagem, meditações, legíveis, garagens, caçadas, strands e cofres de banco) e{' '}
          <strong>{checks100.length} marcos manuais</strong> de pós-jogo. Os números seguem os guias; o progresso fica
          salvo neste navegador junto com o seu perfil.
        </p>
        <div
          className="progress"
          role="progressbar"
          aria-label="Progresso do checklist de 100%"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.pct}
        >
          <div className="progress__fill" style={{ width: `${progress.pct}%` }} />
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <span className="chip chip--ok">
            ✓ {progress.doneItems} de {progress.totalItems} itens completos
          </span>
          <span className="chip">Contadores: {progress.countersDone}/{counters100.length}</span>
          <span className="chip">Marcos manuais: {progress.checksDone}/{checks100.length}</span>
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>
          Cada contador e cada marco manual vale 1 ponto no percentual (o contador contribui proporcionalmente ao alvo).
        </p>
      </section>

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Resumo automático</p>
            <h2 className="h2">O que já está registrado no app</h2>
          </div>
          <span className="pill pill--muted">só leitura</span>
        </div>
        <div className="p100-auto">
          <a className="p100-auto__item" href="#/randy">
            <strong>
              {randyDone}/{RANDY_CARS.length}
            </strong>
            <span>Carros do Randy entregues</span>
            <span className="p100-auto__bar" aria-hidden="true">
              <i style={{ width: `${pctOf(randyDone, RANDY_CARS.length)}%` }} />
            </span>
          </a>
          <a className="p100-auto__item" href="#/missoes">
            <strong>
              {mainDone}/{mainMissions.length}
            </strong>
            <span>Missões principais feitas</span>
            <span className="p100-auto__bar" aria-hidden="true">
              <i style={{ width: `${pctOf(mainDone, mainMissions.length)}%` }} />
            </span>
          </a>
          <a className="p100-auto__item" href="#/roteiro">
            <strong>
              {roadmap.done}/{roadmap.total}
            </strong>
            <span>Passos do roteiro concluídos</span>
            <span className="p100-auto__bar" aria-hidden="true">
              <i style={{ width: `${roadmap.pct}%` }} />
            </span>
          </a>
          <a className="p100-auto__item" href="#/desafios" data-auto="challenges">
            <strong>
              {challengesDone}/{CHALLENGE_TOTAL}
            </strong>
            <span>
              Desafios concluídos ({CHALLENGE_FOR_TROPHY} = troféu · {CHALLENGE_FOR_100} = 100%)
            </span>
            <span className="p100-auto__bar" aria-hidden="true">
              <i style={{ width: `${pctOf(challengesDone, CHALLENGE_TOTAL)}%` }} />
            </span>
          </a>
        </div>
      </section>

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Contadores</p>
            <h2 className="h2">Colecionáveis e sistemas</h2>
          </div>
          <span className="pill pill--info">
            {progress.countersDone}/{counters100.length} completos
          </span>
        </div>
        <ul className="p100-list">
          {counters100.map((c) => {
            const value = Math.max(0, Math.min(c.target, counters[c.id] ?? 0))
            const pct = pctOf(value, c.target)
            const complete = value >= c.target
            return (
              <li className={`p100-item ${complete ? 'is-complete' : ''}`} key={c.id} data-counter={c.id}>
                <div className="p100-item__head">
                  <div>
                    <div className="p100-item__label">{c.label}</div>
                    <div className="p100-item__hint small muted">{c.hint}</div>
                  </div>
                  <span className={`pill ${complete ? 'pill--ok' : 'pill--muted'}`}>
                    {value}/{c.target}
                  </span>
                </div>
                <div className="progress" aria-hidden="true">
                  <div className="progress__fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="p100-item__controls">
                  {c.auto ? (
                    <>
                      <span className="small muted">
                        {c.id === 'wildlife'
                          ? `Automático: ${(profile.faunaDone ?? []).length} do catálogo da aba Fauna (animais e peixes) + ${profile.faunaOther ?? 0} outras espécies fora das listas.`
                          : 'Automático: acompanha os Target Decks concluídos na aba Caças.'}
                      </span>
                      {c.link && (
                        <a className="p100-item__link" href={c.link.href}>
                          {c.link.label} →
                        </a>
                      )}
                    </>
                  ) : (
                    <>
                  <button
                    type="button"
                    className="stepbtn p100-btn"
                    disabled={value <= 0}
                    onClick={() => setChecklistCounter(c.id, value - 1)}
                    aria-label={`Diminuir ${c.label} em 1`}
                  >
                    −
                  </button>
                  <input
                    className="p100-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={value === 0 ? '' : String(value)}
                    placeholder="0"
                    aria-label={`Progresso de ${c.label} (de ${c.target})`}
                    onChange={(e) => setChecklistCounter(c.id, parseDigits(e.target.value, c.target))}
                  />
                  <button
                    type="button"
                    className="stepbtn p100-btn"
                    disabled={value >= c.target}
                    onClick={() => setChecklistCounter(c.id, value + 1)}
                    aria-label={`Aumentar ${c.label} em 1`}
                  >
                    +
                  </button>
                  <span className="p100-item__of small muted">de {c.target}</span>
                  <span className="p100-item__spacer" />
                  {!complete && (
                    <button
                      type="button"
                      className="linkbtn p100-link"
                      onClick={() => setChecklistCounter(c.id, c.target)}
                      aria-label={`Marcar ${c.label} como completo (${c.target})`}
                    >
                      Marcar tudo
                    </button>
                  )}
                  {value > 0 && (
                    <button
                      type="button"
                      className="linkbtn p100-link"
                      onClick={() => setChecklistCounter(c.id, 0)}
                      aria-label={`Zerar ${c.label}`}
                    >
                      Zerar
                    </button>
                  )}
                  {c.link && (
                    <a className="p100-item__link" href={c.link.href}>
                      {c.link.label} →
                    </a>
                  )}
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Pós-jogo e troféus</p>
            <h2 className="h2">Marcos manuais</h2>
          </div>
          <span className="pill pill--info">
            {progress.checksDone}/{checks100.length} marcados
          </span>
        </div>
        <ul className="checklist">
          {checks100.map((c) => (
            <li key={c.id}>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={checkSet.has(c.id)}
                  onChange={(e) => setChecklistCheck(c.id, e.target.checked)}
                  data-check={c.id}
                />
                <span>
                  <strong>{c.label}</strong>
                  <em>{c.hint}</em>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="h2">Antes de correr atrás dos 100%</h2>
        <ul className="tips">
          <li>
            <strong>Nada de 100% ou troféu fica perdido para sempre nos Capítulos 1, 2, 3 e 5</strong> segundo os guias
            (PowerPyx). Mesmo assim, alguns itens têm prazo e recompensas que somem — veja a aba{' '}
            <a href="#/perdiveis">Perdíveis</a>.
          </li>
          <li>
            <strong>Hábitos desde a primeira hora:</strong> escaneie carros com o WAiNK (200), estude animais com
            binóculos (100 espécies) e medite nos 18 pontos.
          </li>
          <li>
            <strong>Dinheiro e 100%:</strong> as entregas do Randy contam para <em>Vehicles Fenced (US$ 200.000)</em> do
            checklist de 100% e ajudam a encher a Family Savings — veja a aba <a href="#/randy">Randy</a>.
          </li>
          <li>
            <strong>Pós-jogo:</strong> depois dos créditos o jogo volta para antes do ponto sem volta; 61 cheats e o
            checklist <em>A Long Road</em> são liberados em Progresso → Stats.
          </li>
        </ul>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm" href="#/extras">
            Cofres, regras e desbloqueios
          </a>
          <a className="btn btn--sm" href="#/backup">
            Exportar backup
          </a>
        </div>
      </section>
    </div>
  )
}
