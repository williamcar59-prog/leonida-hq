import { useMemo, useState } from 'react'
import { Rich } from '../components/Rich'
import { phases, steps, totalSteps } from '../data/steps'
import { countSteps } from '../lib/logic'
import { useProfile } from '../state/ProfileContext'

export function Roadmap() {
  const { profile, toggleStep } = useProfile()
  const [onlyPending, setOnlyPending] = useState(false)
  const count = countSteps(totalSteps, profile.steps)

  const visibleByPhase = useMemo(() => {
    const map = new Map<number, typeof steps>()
    for (const p of phases) {
      const all = steps.filter((s) => s.phase === p.id)
      map.set(
        p.id,
        onlyPending ? all.filter((s) => !profile.steps[String(s.n)]) : all,
      )
    }
    return map
  }, [onlyPending, profile.steps])

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Roteiro do Capítulo 4</p>
            <h1 className="h1">Da sua posição atual até o Capítulo 5</h1>
          </div>
          <span className="pill pill--info">
            {count.done}/{count.total}
          </span>
        </div>
        <p className="small muted">
          Marque cada passo — o progresso fica salvo neste navegador. A ordem vale para não perder nada:
          prazos por gatilho aparecem nas etiquetas.
        </p>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={count.total} aria-valuenow={count.done}>
          <div className="progress__fill" style={{ width: `${count.pct}%` }} />
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setOnlyPending((v) => !v)}
            aria-pressed={onlyPending}
          >
            {onlyPending ? 'Mostrar todos os passos' : 'Mostrar só pendentes'}
          </button>
          <span className="small muted">{count.pct}% concluído</span>
        </div>
      </section>

      {phases.map((phase) => {
        const all = steps.filter((s) => s.phase === phase.id)
        const doneHere = all.filter((s) => profile.steps[String(s.n)]).length
        const visible = visibleByPhase.get(phase.id) ?? []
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
                  const done = !!profile.steps[String(s.n)]
                  return (
                    <label className={`step ${done ? 'is-done' : ''}`} key={s.n} htmlFor={`step-${s.n}`}>
                      <input
                        className="step__check"
                        type="checkbox"
                        id={`step-${s.n}`}
                        checked={done}
                        onChange={(e) => toggleStep(s.n, e.target.checked)}
                      />
                      <span className="step__num" aria-hidden="true">
                        {s.n}
                      </span>
                      <span className="step__body">
                        <span className="step__title">
                          {s.title}
                          {s.tag && <span className={`tag tag--${s.tag.kind}`}>{s.tag.label}</span>}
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
    </div>
  )
}
