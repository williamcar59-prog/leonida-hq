import { APPROVED_PROFILES, PROFILE_KINDS, endingReadiness, fmtUSD, moneyStats } from '../lib/logic'
import type { ProfileKind } from '../types'
import { useProfile } from '../state/ProfileContext'

const levelLabels: Record<1 | 2 | 3 | 4, string> = {
  1: 'Nível 1 — distantes',
  2: 'Nível 2 — esquentando',
  3: 'Nível 3 — próximos',
  4: 'Nível 4 — Hot Together',
}

export function FinalPrep() {
  const { profile, setRelationship } = useProfile()
  const { relationship: rel } = profile
  const readiness = endingReadiness(profile)
  const money = moneyStats(profile.money)

  const missing: string[] = []
  if (!readiness.savingsOk) missing.push(`Depositar ${fmtUSD(money.missing)} no BuckMe Family Savings`)
  if (!readiness.relationshipOk) missing.push('Subir a relação para 4/4 “Hot Together”')
  if (!readiness.profilesOk) missing.push('Deixar Jason e Lucia com perfil Professional ou Hardened')

  return (
    <div className="stack">
      <section className={`card ${readiness.ready ? 'card--ok' : 'card--warn'}`}>
        <div className="sec-head">
          <div>
            <p className="kicker">Checklist do melhor final</p>
            <h1 className="h1">Preparação para o final</h1>
          </div>
          <span className={`pill ${readiness.ready ? 'pill--ok' : 'pill--warn'}`}>
            {readiness.ready ? 'Pronto ✓' : 'Faltam itens'}
          </span>
        </div>
        {readiness.ready ? (
          <p className="small">
            Pelas regras dos guias, seu save já cumpre os pré-requisitos do melhor final: <strong>US$ 2 milhões</strong>{' '}
            depositados, relação <strong>4/4 Hot Together</strong> e os dois com perfil <strong>Professional/Hardened</strong>.
            Não pegue a carta do Y Hotel sem salvar antes!
          </p>
        ) : (
          <ul className="tips">
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
        <div className="readiness-grid">
          <div className={`ready-item ${readiness.savingsOk ? 'is-ok' : ''}`}>
            <span>{readiness.savingsOk ? '✓' : '○'}</span> US$ 2.000.000 no Family Savings
          </div>
          <div className={`ready-item ${readiness.relationshipOk ? 'is-ok' : ''}`}>
            <span>{readiness.relationshipOk ? '✓' : '○'}</span> Relação 4/4 Hot Together
          </div>
          <div className={`ready-item ${readiness.profilesOk ? 'is-ok' : ''}`}>
            <span>{readiness.profilesOk ? '✓' : '○'}</span> Perfis Professional ou Hardened
          </div>
          <div className={`ready-item ${readiness.feePaid ? 'is-ok' : ''}`}>
            <span>{readiness.feePaid ? '✓' : '○'}</span> Taxa de 75k do Abe (Cap. 4) paga
          </div>
          <div className={`ready-item ${readiness.reserveOk ? 'is-ok' : ''}`}>
            <span>{readiness.reserveOk ? '✓' : '○'}</span> Reserva de 150k para o Cap. 5 separada
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Relação do casal</h2>
        <p className="small muted">
          A relação tem 4 níveis; <strong>Hot Together</strong> é o topo. Datas, presentes, comida, roupas e
          atividades em dupla sobem o nível. Depois de VCIA Takedown os dois voltam a andar juntos em público.
        </p>
        <div className="seg" role="group" aria-label="Nível de relação">
          {([1, 2, 3, 4] as const).map((lvl) => (
            <button
              type="button"
              key={lvl}
              className={`seg__btn ${rel.level === lvl ? 'is-active' : ''}`}
              onClick={() => setRelationship({ level: lvl })}
              aria-pressed={rel.level === lvl}
            >
              {lvl}/4{lvl === 4 ? ' ♥' : ''}
            </button>
          ))}
        </div>
        <p className="small" style={{ marginTop: 8 }}>
          Nível atual: <strong>{levelLabels[rel.level]}</strong>
        </p>
        <ul className="checklist" style={{ marginTop: 10 }}>
          <li>
            <label className="check-row">
              <input
                type="checkbox"
                checked={rel.itADateDone}
                onChange={(e) => setRelationship({ itADateDone: e.target.checked })}
              />
              <span>
                <strong>It\'s a Date! feito</strong>
                <em>Courtyard Bar, Stockyard — drinque com os dois antes de Making Gainz.</em>
              </span>
            </label>
          </li>
          <li>
            <label className="check-row">
              <input
                type="checkbox"
                checked={rel.datesDone}
                onChange={(e) => setRelationship({ datesDone: e.target.checked })}
              />
              <span>
                <strong>Rodada de casal feita</strong>
                <em>Encontros, presentes e atividades em dupla antes de Making Gainz.</em>
              </span>
            </label>
          </li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h2">Perfil Criminal</h2>
        <p className="small muted">
          Os perfis definem quais finais ficam disponíveis. Para o melhor final, os dois precisam estar em{' '}
          <strong>Professional</strong> ou <strong>Hardened</strong>. Evite baixas civis, devolva o drone à van
          (Close Surveillance), faça saídas limpas (Delivery Method) e escolhas limpas nas missões.
        </p>
        <div className="money-grid" style={{ marginTop: 10 }}>
          <label className="field">
            <span>Perfil do Jason</span>
            <select
              value={rel.jasonProfile}
              onChange={(e) => setRelationship({ jasonProfile: e.target.value as ProfileKind })}
              aria-label="Perfil criminal do Jason"
            >
              {PROFILE_KINDS.map((p) => (
                <option value={p} key={p}>
                  {p}
                  {APPROVED_PROFILES.includes(p) ? ' ✓' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Perfil da Lucia</span>
            <select
              value={rel.luciaProfile}
              onChange={(e) => setRelationship({ luciaProfile: e.target.value as ProfileKind })}
              aria-label="Perfil criminal da Lucia"
            >
              {PROFILE_KINDS.map((p) => (
                <option value={p} key={p}>
                  {p}
                  {APPROVED_PROFILES.includes(p) ? ' ✓' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!readiness.profilesOk && (
          <div className="callout callout--warn" style={{ marginTop: 10 }}>
            Um dos dois está com perfil fora de Professional/Hardened. Ajuste o perfil ou recupere o
            comportamento no jogo antes do final.
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="h2">Antes de Sunset — não esqueça</h2>
        <ul className="tips">
          <li>
            Deposite tudo na <strong>Family Savings</strong> pelo BuckMe (a conta corrente congela no Cap. 5).
          </li>
          <li>
            Feche os perdíveis: LMG-6 do Francisco (VCIA Takedown), K17 do DWNPLY e Schutzen (Headliners), KZ-59
            do Pete, moto do Dre\'Quan, Thrax e Deliveries do Randy.
          </li>
          <li>Reabasteça munição, colete e itens de cura; saque dinheiro em espécie num ATM.</li>
          <li>
            <strong>Salve manualmente na recepção do Y Hotel ANTES de pegar a carta.</strong> Sunset emenda 6–7
            missões até o Capítulo 5.
          </li>
          <li>
            Exporte um backup na aba <a href="#/backup">Backup</a>.
          </li>
        </ul>
      </section>
    </div>
  )
}
