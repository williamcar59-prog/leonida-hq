import { useEffect, useState } from 'react'
import { checklistProgress } from '../data/progress100'
import { countRoadmapSteps, roadmapSteps } from '../data/roadmap'
import { MAX_PROFILES, PROFILE_NAME_MAX } from '../lib/profiles'
import type { ProfileEntry } from '../types'
import { useProfile } from '../state/ProfileContext'

function profileStats(entry: ProfileEntry) {
  const steps = countRoadmapSteps(roadmapSteps, entry.profile.steps)
  const cem = checklistProgress(entry.profile.checklist.counters, entry.profile.checklist.checks)
  return {
    stepsDone: steps.done,
    stepsTotal: steps.total,
    cars: entry.profile.myCars.length,
    randy: entry.profile.randyDone.length,
    cemPct: cem.pct,
  }
}

/**
 * Gerencia os perfis salvos neste navegador: trocar, criar, renomear, duplicar e excluir.
 * O perfil ativo é o que aparece em todas as abas e no backup/backup por link.
 */
export function ProfileManager() {
  const {
    profiles,
    activeProfileId,
    switchProfile,
    createProfile,
    duplicateProfile,
    renameProfile,
    deleteProfile,
  } = useProfile()
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const full = profiles.length >= MAX_PROFILES

  // Link vindo do Início: #/backup?secao=perfis (rola até esta seção).
  useEffect(() => {
    let timer: number | undefined
    const apply = () => {
      if (!/[?&]secao=perfis/.test(window.location.hash)) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        document.getElementById('bk-perfis')?.scrollIntoView({ behavior: 'instant', block: 'start' })
      }, 240)
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', apply)
    }
  }, [])

  const startRename = (entry: ProfileEntry) => {
    setRenamingId(entry.id)
    setRenameValue(entry.name)
  }

  const commitRename = (id: string) => {
    if (!renameValue.trim()) return
    renameProfile(id, renameValue)
    setRenamingId(null)
  }

  const onDelete = (entry: ProfileEntry) => {
    const extra = entry.id === activeProfileId ? ' O perfil ativo passará para outro.' : ''
    if (
      window.confirm(
        `Excluir o perfil “${entry.name}”? Todo o progresso dele neste navegador será apagado.${extra}`,
      )
    ) {
      deleteProfile(entry.id)
      if (renamingId === entry.id) setRenamingId(null)
    }
  }

  return (
    <section className="card" id="bk-perfis">
      <div className="sec-head">
        <div>
          <p className="kicker">Conta e perfis · neste navegador</p>
          <h2 className="h2">Perfis neste navegador</h2>
        </div>
        <span className={`pill ${full ? 'pill--warn' : 'pill--info'}`}>
          {profiles.length} de {MAX_PROFILES} perfis
        </span>
      </div>
      <p className="small muted">
        Cada perfil tem o próprio roteiro, garagem, checklist de 100%, missões/perdíveis, mapa e novidades vistas — tudo
        salvo só neste navegador. O perfil <strong>ativo</strong> é o que aparece nas abas e no backup.
      </p>
      <div className="row wrap" style={{ marginTop: 10, alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn--brand"
          onClick={() => createProfile()}
          disabled={full}
          title={full ? `Limite de ${MAX_PROFILES} perfis atingido` : undefined}
        >
          ＋ Novo perfil
        </button>
        <span className="small muted">
          {full
            ? `Limite de ${MAX_PROFILES} perfis atingido — exclua um para criar outro.`
            : 'O perfil novo começa zerado e abre o assistente “Configurar meu save”.'}
        </span>
      </div>

      <ul className="profile-list">
        {profiles.map((entry) => {
          const active = entry.id === activeProfileId
          const s = profileStats(entry)
          return (
            <li
              className={`profile-row ${active ? 'is-active' : ''}`}
              key={entry.id}
              data-profile-id={entry.id}
              data-profile-name={entry.name}
            >
              {renamingId === entry.id ? (
                <form
                  className="profile-row__rename"
                  onSubmit={(e) => {
                    e.preventDefault()
                    commitRename(entry.id)
                  }}
                >
                  <label className="field" style={{ margin: 0 }}>
                    <span>Novo nome de “{entry.name}”</span>
                    <input
                      type="text"
                      value={renameValue}
                      maxLength={PROFILE_NAME_MAX}
                      onChange={(e) => setRenameValue(e.target.value)}
                      aria-label={`Novo nome do perfil ${entry.name}`}
                      autoFocus
                    />
                  </label>
                  <div className="row wrap" style={{ marginTop: 6 }}>
                    <button type="submit" className="btn btn--sm btn--brand" disabled={!renameValue.trim()}>
                      Salvar nome
                    </button>
                    <button type="button" className="btn btn--sm" onClick={() => setRenamingId(null)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="profile-row__main">
                    <div className="profile-row__name">
                      <strong>{entry.name}</strong>
                      <span className={`pill ${active ? 'pill--ok' : 'pill--muted'}`}>
                        {active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <div className="row__desc">
                      {s.stepsDone}/{s.stepsTotal} passos do roteiro · {s.cars} carro{s.cars === 1 ? '' : 's'} na
                      garagem · {s.randy}/22 do Randy · {s.cemPct}% do checklist de 100%
                    </div>
                  </div>
                  <div className="profile-row__actions">
                    {!active && (
                      <button
                        type="button"
                        className="btn btn--sm btn--brand"
                        onClick={() => switchProfile(entry.id)}
                        aria-label={`Usar o perfil ${entry.name}`}
                      >
                        Usar este perfil
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => startRename(entry)}
                      aria-label={`Renomear o perfil ${entry.name}`}
                    >
                      Renomear
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => duplicateProfile(entry.id)}
                      disabled={full}
                      title={full ? `Limite de ${MAX_PROFILES} perfis atingido` : 'Cria uma cópia e passa a usá-la'}
                      aria-label={`Duplicar o perfil ${entry.name}`}
                    >
                      Duplicar
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm btn--danger"
                      onClick={() => onDelete(entry)}
                      disabled={profiles.length <= 1}
                      title={profiles.length <= 1 ? 'É preciso manter ao menos um perfil' : 'Exclui só este perfil'}
                      aria-label={`Excluir o perfil ${entry.name}`}
                    >
                      Excluir
                    </button>
                  </div>
                </>
              )}
            </li>
          )
        })}
      </ul>
      <p className="small muted" style={{ marginTop: 8 }}>
        Trocar de perfil mantém todos salvos aqui. Para levar um perfil para outro aparelho, use o backup ou o{' '}
        <strong>link de transferência</strong> acima — e escolha <strong>“Importar como novo perfil”</strong> se não
        quiser substituir o perfil ativo.
      </p>
    </section>
  )
}
