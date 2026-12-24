import { useEffect, useMemo, useState } from 'react'
import { Rich } from '../components/Rich'
import {
  countRoadmapSteps,
  firstOpenRoadmapStep,
  phasesOfChapter,
  roadmapChapters,
  roadmapSteps,
  stepsOfChapter,
} from '../data/roadmap'
import { useProfile } from '../state/ProfileContext'

function hashParam(name: string): string | null {
  const m = new RegExp(`[?&]${name}=([^&]+)`).exec(window.location.hash)
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

export function Roadmap() {
  const { profile, toggleStep } = useProfile()
  const [onlyPending, setOnlyPending] = useState(false)

  const nextOpen = useMemo(() => firstOpenRoadmapStep(profile.steps), [profile.steps])
  const [chapter, setChapter] = useState<number>(() => {
    const step = roadmapSteps.find((s) => s.key === hashParam('passo'))
    if (step) return step.chapter
    const m = /[?&]cap=(\d+)/.exec(window.location.hash)
    const wanted = m ? parseInt(m[1], 10) : NaN
    if (wanted >= 1 && wanted <= 5) return wanted
    return nextOpen?.chapter ?? 5
  })
  const [target, setTarget] = useState<{ key: string; tick: number } | null>(null)

  // Links diretos: #/roteiro?cap=N e #/roteiro?cap=N&passo=<chave> (destaca e rola até o passo).
  useEffect(() => {
    const apply = () => {
      const step = roadmapSteps.find((s) => s.key === hashParam('passo'))
      if (step) {
        setChapter(step.chapter)
        setOnlyPending(false)
        setTarget({ key: step.key, tick: Date.now() })
        return
      }
      setTarget((cur) => (cur ? null : cur))
      const m = /[?&]cap=(\d+)/.exec(window.location.hash)
      const wanted = m ? parseInt(m[1], 10) : NaN
      if (wanted >= 1 && wanted <= 5) setChapter(wanted)
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])

  useEffect(() => {
    if (!target) return
    const t = window.setTimeout(() => {
      document.getElementById(`passo-${target.key}`)?.scrollIntoView({ behavior: 'instant', block: 'center' })
    }, 160)
    return () => window.clearTimeout(t)
  }, [target, chapter, onlyPending])

  const overall = useMemo(() => countRoadmapSteps(roadmapSteps, profile.steps), [profile.steps])
  const activeChapter = roadmapChapters.find((c) => c.n === chapter) ?? roadmapChapters[0]
  const activeSteps = useMemo(() => stepsOfChapter(chapter), [chapter])
  const activePhases = useMemo(() => phasesOfChapter(chapter), [chapter])
  const chapterCount = useMemo(() => countRoadmapSteps(activeSteps, profile.steps), [activeSteps, profile.steps])
  const nextInChapter = activeSteps.find((s) => !profile.steps[s.key]) ?? null

  // Vai até um passo específico: troca de capítulo, limpa “só pendentes” e destaca/rola até ele.
  const jumpToStep = (step: { key: string; chapter: number } | null) => {
    if (!step) return
    setChapter(step.chapter)
    setOnlyPending(false)
    setTarget({ key: step.key, tick: Date.now() })
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Roteiro completo · Capítulos 1 a 5</p>
            <h1 className="h1">Do início do jogo ao final</h1>
          </div>
          <span className="pill pill--info">
            {overall.done}/{overall.total}
          </span>
        </div>
        <p className="small muted">
          Todo o caminho do GTA 6 em ordem: o que fazer, o que dá para perder, códigos e saves recomendados. Marque cada
          passo — o progresso fica salvo neste navegador e vale para o seu perfil. Passos que são missões também marcam a
          missão como <strong>feita</strong> na aba Missões (e marcar a missão lá marca o passo aqui).
        </p>

        <div className="chapter-tabs" role="tablist" aria-label="Escolher capítulo">
          {roadmapChapters.map((c) => {
            const st = stepsOfChapter(c.n)
            const ct = countRoadmapSteps(st, profile.steps)
            const done = ct.total > 0 && ct.done === ct.total
            const active = c.n === chapter
            return (
              <button
                key={c.n}
                type="button"
                role="tab"
                id={`tab-cap-${c.n}`}
                aria-selected={active}
                aria-controls="painel-capitulo"
                className={`chapter-tab ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                onClick={() => setChapter(c.n)}
              >
                <span className="chapter-tab__n">Cap. {c.n}</span>
                <span className="chapter-tab__t">{c.title}</span>
                <span className="chapter-tab__c">
                  {done ? '✓' : `${ct.done}/${ct.total}`}
                </span>
              </button>
            )
          })}
        </div>

        <div className="row wrap" style={{ marginTop: 10, justifyContent: 'space-between' }}>
          <span className="small muted">
            Progresso geral: <strong>{overall.done}</strong> de <strong>{overall.total}</strong> passos ({overall.pct}%)
          </span>
          {nextOpen && (
            <button
              type="button"
              className="btn btn--sm btn--brand"
              data-jump="next-pending"
              onClick={() => jumpToStep(nextOpen)}
            >
              Ir para o próximo pendente (Cap. {nextOpen.chapter}) ↓
            </button>
          )}
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label="Progresso geral do roteiro"
          aria-valuemin={0}
          aria-valuemax={overall.total}
          aria-valuenow={overall.done}
        >
          <div className="progress__fill" style={{ width: `${overall.pct}%` }} />
        </div>
      </section>

      <section className="card card--next" id="painel-capitulo" role="tabpanel" aria-labelledby={`tab-cap-${activeChapter.n}`}>
        <div className="sec-head">
          <div>
            <p className="kicker">
              Capítulo {activeChapter.n} · {activeChapter.region}
            </p>
            <h2 className="h1">{activeChapter.title}</h2>
            <p className="small muted" style={{ marginTop: 2 }}>
              {activeChapter.meta}
            </p>
          </div>
          <span className={`pill ${chapterCount.done === chapterCount.total ? 'pill--ok' : 'pill--info'}`}>
            {chapterCount.done}/{chapterCount.total} passos
          </span>
        </div>
        <p className="small">{activeChapter.blurb}</p>
        <div className="progress" aria-hidden="true">
          <div className="progress__fill" style={{ width: `${chapterCount.pct}%` }} />
        </div>

        <div className="callout" style={{ marginTop: 12 }}>
          <strong className="small">O que saber neste capítulo</strong>
          <ul className="tips" style={{ marginTop: 6 }}>
            {activeChapter.mustKnow.map((tip) => (
              <li key={tip}>
                <Rich text={tip} />
              </li>
            ))}
          </ul>
        </div>

        <div className="row wrap" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setOnlyPending((v) => !v)}
            aria-pressed={onlyPending}
          >
            {onlyPending ? 'Mostrar todos os passos' : 'Mostrar só pendentes'}
          </button>
          {nextInChapter ? (
            <>
              <span className="small muted">
                Próximo neste capítulo: <strong>{nextInChapter.n}. {nextInChapter.title}</strong>
              </span>
              <button
                type="button"
                className="btn btn--sm"
                data-jump="next-in-chapter"
                onClick={() => jumpToStep(nextInChapter)}
              >
                Ir para este passo ↓
              </button>
            </>
          ) : (
            <span className="small muted">Capítulo concluído ✓</span>
          )}
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm" href={`#/missoes?cap=${activeChapter.n}`}>
            🎯 Ver missões do Cap. {activeChapter.n}
          </a>
          <a className="btn btn--sm" href={`#/perdiveis?cap=${activeChapter.n}`}>
            ⚠️ Perdíveis do Cap. {activeChapter.n}
          </a>
        </div>
      </section>

      {activePhases.map((phase) => {
        const all = activeSteps.filter((s) => s.phase === phase.id)
        const doneHere = all.filter((s) => profile.steps[s.key]).length
        const visible = onlyPending ? all.filter((s) => !profile.steps[s.key]) : all
        return (
          <section className="phase" key={phase.id}>
            <div className="sec-head">
              <div>
                <h2 className="h2">{phase.title}</h2>
                <p className="small muted" style={{ margin: 0 }}>
                  {phase.sub}
                </p>
              </div>
              <span className="pill pill--muted">
                {doneHere}/{all.length}
              </span>
            </div>
            {visible.length === 0 ? (
              <p className="small muted empty">Tudo desta fase está marcado. ✓</p>
            ) : (
              <div className="steps">
                {visible.map((s) => {
                  const done = !!profile.steps[s.key]
                  const isNext = nextOpen?.key === s.key
                  const inputId = `step-${s.key}`
                  return (
                    <label
                      className={`step ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${target?.key === s.key ? 'is-target' : ''}`}
                      key={s.key}
                      id={`passo-${s.key}`}
                      htmlFor={inputId}
                    >
                      <input
                        className="step__check"
                        type="checkbox"
                        id={inputId}
                        checked={done}
                        onChange={(e) => toggleStep(s.key, e.target.checked)}
                      />
                      <span className="step__num" aria-hidden="true">
                        {s.n}
                      </span>
                      <span className="step__body">
                        <span className="step__title">
                          {s.title}
                          {s.tag && <span className={`tag tag--${s.tag.kind}`}>{s.tag.label}</span>}
                          {isNext && !done && <span className="tag tag--next">próximo</span>}
                        </span>
                        <span className="step__detail">
                          <Rich text={s.detail} />
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}

      {overall.done === overall.total && (
        <section className="card card--ok">
          <h2 className="h2">Roteiro completo! 🎉</h2>
          <p className="small muted">
            Você marcou todos os passos dos cinco capítulos. Aproveite o pós-jogo para fechar 100%, colecionáveis e as
            strands que faltaram.
          </p>
        </section>
      )}
    </div>
  )
}
