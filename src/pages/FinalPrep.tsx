import { useEffect, useState } from 'react'
import { choiceSummary, isChoiceId, STORY_CHOICES } from '../data/choices'
import { missionNamePt } from '../data/missionNames'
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
  const { profile, setRelationship, setChoice } = useProfile()
  const { relationship: rel } = profile
  const readiness = endingReadiness(profile)
  const money = moneyStats(profile.money)
  const choice = choiceSummary(profile.choices)
  const harshProfileNames = STORY_CHOICES.filter(
    (c) => c.area === 'perfil' && profile.choices[c.id] === 'harsh',
  ).map((c) => c.harsh)
  const storyHarshNames = STORY_CHOICES.filter(
    (c) => c.area === 'historia' && profile.choices[c.id] === 'harsh',
  ).map((c) => c.harsh)
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  // Link direto vindo da busca global: #/final?escolha=<id> (destaca e rola até a decisão).
  useEffect(() => {
    let timer: number | undefined
    const apply = () => {
      const m = /[?&]escolha=([^&]+)/.exec(window.location.hash)
      let id: string | null = null
      if (m) {
        try {
          id = decodeURIComponent(m[1])
        } catch {
          id = m[1]
        }
      }
      window.clearTimeout(timer)
      if (id && isChoiceId(id)) {
        setTarget({ id, tick: Date.now() })
        timer = window.setTimeout(() => {
          document.getElementById(`escolha-${id}`)?.scrollIntoView({ behavior: 'instant', block: 'center' })
        }, 220)
      } else {
        setTarget((cur) => (cur ? null : cur))
      }
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', apply)
    }
  }, [])
  const verdictPill =
    choice.verdict === 'limpo'
      ? { cls: 'pill--ok', label: 'Perfil limpo ✓' }
      : choice.verdict === 'atencao'
        ? { cls: 'pill--danger', label: 'Atenção: escolhas duras' }
        : choice.verdict === 'parcial'
          ? { cls: 'pill--info', label: 'Parcial' }
          : { cls: 'pill--muted', label: 'Sem escolhas registradas' }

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

      <section className="card" id="verificador-escolhas">
        <div className="sec-head">
          <div>
            <p className="kicker">Verificador de escolhas</p>
            <h2 className="h2">Decisões que pesam no Perfil Criminal</h2>
          </div>
          <span className={`pill ${verdictPill.cls}`}>{verdictPill.label}</span>
        </div>
        <p className="small muted">
          Marque o que você fez em cada decisão (dá para responder só o que lembrar e limpar depois). O verificador
          cruza as escolhas com o requisito de <strong>Perfil Professional/Hardened</strong> do melhor final e mostra
          onde o Perfil pode ter ficado sujo. São {choice.profileTotal} decisões de Perfil e {choice.storyTotal} de
          história (a estátua do Halifax).
        </p>
        <div className="chips" style={{ marginTop: 10 }}>
          <span className="chip chip--ok">
            ✓ {choice.profileClean}/{choice.profileTotal} de Perfil limpas
          </span>
          {choice.profileHarsh > 0 ? (
            <span className="chip chip--danger">✕ {choice.profileHarsh} duras</span>
          ) : (
            <span className="chip">✕ 0 duras</span>
          )}
          <span className={`chip ${choice.profileUnmarked > 0 ? 'chip--warn' : ''}`}>
            ◐ {choice.profileUnmarked} não registradas
          </span>
          <span
            className={`chip ${choice.storyHarsh > 0 ? 'chip--danger' : choice.storyClean > 0 ? 'chip--ok' : ''}`}
          >
            🖋 História:{' '}
            {choice.storyHarsh > 0 ? 'estátua com você' : choice.storyClean > 0 ? 'estátua resolvida' : 'sem registro'}
          </span>
        </div>
        <div
          className={`callout ${choice.verdict === 'limpo' ? 'callout--ok' : choice.verdict === 'atencao' ? 'callout--warn' : ''}`}
          style={{ marginTop: 10 }}
          role="status"
        >
          {choice.verdict === 'limpo' && (
            <>
              <strong>Perfil limpo registrado:</strong> todas as {choice.profileTotal} escolhas que pesam no Perfil
              estão do lado limpo. Mantenha os perfis Professional/Hardened e a relação 4/4 até o final.
            </>
          )}
          {choice.verdict === 'atencao' && (
            <>
              <strong>Atenção:</strong> {choice.profileHarsh} de {choice.profileTotal} escolhas que pesam no Perfil
              estão do lado duro ({harshProfileNames.join(' · ')}). Isso pode empurrar o Perfil para Violento/Psycho — se
              ainda estiver antes do capítulo, recarregue um save anterior; senão, compense com as escolhas limpas que
              faltam e revise os perfis em “Perfil Criminal”.
            </>
          )}
          {choice.verdict === 'parcial' && (
            <>
              <strong>Parcial:</strong> {choice.profileClean} de {choice.profileTotal} escolhas de Perfil registradas
              como limpas; faltam {choice.profileUnmarked} para confirmar o caminho do melhor final.
            </>
          )}
          {choice.verdict === 'vazio' && (
            <>
              <strong>Sem escolhas registradas:</strong> nenhuma decisão marcada ainda — responda abaixo conforme for
              jogando.
            </>
          )}
          {storyHarshNames.length > 0 && (
            <p className="small" style={{ margin: '6px 0 0' }}>
              Na escolha de história você ficou com a estátua do Halifax ({storyHarshNames.join(' · ')}). Ligue para o
              Benedict Halifax e devolva antes do fim do Capítulo 3 — depois fica para trás.
            </p>
          )}
        </div>

        <ul className="choice-list">
          {STORY_CHOICES.map((c) => {
            const side = profile.choices[c.id]
            return (
              <li
                className={`choice-item ${side === 'clean' ? 'is-clean' : side === 'harsh' ? 'is-harsh' : ''} ${target?.id === c.id ? 'is-target' : ''}`}
                data-choice={c.id}
                id={`escolha-${c.id}`}
                key={c.id}
              >
                <div className="choice-item__head">
                  <div>
                    <div className="choice-item__title">{c.title}</div>
                    <div className="choice-item__meta">
                      Cap. {c.chapter} · {missionNamePt({ id: c.mission, name: c.missionName })} ·{' '}
                      {c.area === 'perfil' ? 'Perfil Criminal' : 'Escolha de história'}
                    </div>
                  </div>
                  <a className="btn btn--sm" href={`#/missoes?missao=${c.mission}`}>
                    Ver missão
                  </a>
                </div>
                <p className="choice-item__q">{c.question}</p>
                <div className="choice-options" role="group" aria-label={c.question}>
                  <button
                    type="button"
                    className={`choice-btn choice-btn--clean ${side === 'clean' ? 'is-active' : ''}`}
                    aria-pressed={side === 'clean'}
                    onClick={() => setChoice(c.id, side === 'clean' ? null : 'clean')}
                  >
                    {c.clean}
                  </button>
                  <button
                    type="button"
                    className={`choice-btn choice-btn--harsh ${side === 'harsh' ? 'is-active' : ''}`}
                    aria-pressed={side === 'harsh'}
                    onClick={() => setChoice(c.id, side === 'harsh' ? null : 'harsh')}
                  >
                    {c.harsh}
                  </button>
                  <button
                    type="button"
                    className="choice-btn choice-btn--clear"
                    disabled={!side}
                    onClick={() => setChoice(c.id, null)}
                    aria-label={`Limpar escolha de ${c.title}`}
                  >
                    Limpar
                  </button>
                </div>
                <p
                  className={`choice-effect ${side === 'clean' ? 'choice-effect--clean' : side === 'harsh' ? 'choice-effect--harsh' : ''}`}
                >
                  {side === 'clean'
                    ? `✓ ${c.cleanEffect}`
                    : side === 'harsh'
                      ? `✕ ${c.harshEffect}`
                      : 'Escolha ainda não registrada — clique em uma das opções conforme o seu save.'}
                </p>
              </li>
            )
          })}
        </ul>
        <p className="small muted" style={{ marginTop: 10 }}>
          O Perfil Criminal final considera o conjunto das escolhas. Se você ainda não passou do ponto sem volta, um
          save manual anterior permite refazer uma escolha dura; depois, o que vale é o Perfil exibido no jogo. O
          progresso do verificador fica salvo no perfil ativo.
        </p>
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
