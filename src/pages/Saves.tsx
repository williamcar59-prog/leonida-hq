import { useState } from 'react'
import { goldenRule, recommendedSaves } from '../data/savePoints'
import { useProfile } from '../state/ProfileContext'

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR')
  } catch {
    return iso
  }
}

export function Saves() {
  const { profile, addSave, removeSave } = useProfile()
  const [slot, setSlot] = useState('')
  const [note, setNote] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!slot.trim()) return
    addSave(slot, note)
    setSlot('')
    setNote('')
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Sem replay de missão</p>
            <h1 className="h1">Saves manuais</h1>
          </div>
          <span className="pill pill--info">{profile.saves.length} no diário</span>
        </div>
        <p className="small muted">
          O jogo tem 15 slots manuais + 1 autosave. Use slots separados com nomes claros — e registre aqui o que
          cada um guarda.
        </p>
      </section>

      <section className="card">
        <h2 className="h2">Os 5 saves recomendados</h2>
        <ol className="save-list">
          {recommendedSaves.map((s, i) => (
            <li key={s.slot}>
              <span className="save-list__num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <strong>{s.slot}</strong>
                <p className="small muted" style={{ margin: '2px 0' }}>
                  {s.when}
                </p>
                <p className="small" style={{ margin: 0 }}>
                  {s.why}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="callout callout--warn" style={{ marginTop: 12 }}>
          <strong>Regra de ouro dos prazos:</strong> {goldenRule}
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Diário de saves</h2>
        <p className="small muted">
          Anote os saves que você criou (slot, data e o que falta antes de avançar). Fica salvo neste navegador.
        </p>
        <form className="save-form" onSubmit={submit}>
          <label className="field">
            <span>Slot / nome do save</span>
            <input
              type="text"
              value={slot}
              maxLength={80}
              placeholder="ex.: Slot 12 — Pré-Sunset"
              onChange={(e) => setSlot(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Anotação (opcional)</span>
            <input
              type="text"
              value={note}
              maxLength={280}
              placeholder="ex.: falta cofre 3, K17 e depositar 400k"
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button className="btn btn--brand" type="submit" disabled={!slot.trim()}>
            Adicionar ao diário
          </button>
        </form>

        {profile.saves.length === 0 ? (
          <p className="empty small">Nenhum save anotado ainda.</p>
        ) : (
          <ul className="rows" style={{ marginTop: 12 }}>
            {profile.saves.map((s) => (
              <li className="row" key={s.id}>
                <span className="dot dot--save" aria-hidden="true" />
                <div>
                  <div className="row__title">{s.slot}</div>
                  {s.note && <div className="row__desc">{s.note}</div>}
                  <div className="row__desc muted">{fmtDate(s.createdAt)}</div>
                </div>
                <button
                  type="button"
                  className="btn btn--sm btn--danger"
                  onClick={() => removeSave(s.id)}
                  aria-label={`Remover ${s.slot} do diário`}
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
