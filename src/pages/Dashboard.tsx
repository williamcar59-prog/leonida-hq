import { Rich } from '../components/Rich'
import { cars } from '../data/cars'
import { missables } from '../data/missables'
import { missions } from '../data/missions'
import { phases, steps, totalSteps } from '../data/steps'
import {
  countSteps,
  endingReadiness,
  firstOpenStep,
  fmtUSD,
  garageTotals,
  missionCounts,
  moneyStats,
} from '../lib/logic'
import { missedLabel, missionLabel, resolveMissed, resolveMission } from '../lib/view'
import { useProfile } from '../state/ProfileContext'

const links: { tab: string; icon: string; title: string; desc: string }[] = [
  { tab: 'roteiro', icon: '🧭', title: 'Roteiro', desc: 'Os 43 passos do Cap. 4, na ordem, com prazos e saves.' },
  { tab: 'missoes', icon: '🎯', title: 'Missões', desc: 'Principais, extras, opcionais e strands — com status.' },
  { tab: 'perdiveis', icon: '⚠️', title: 'Perdíveis', desc: 'O que some, onde fica e até quando dá tempo.' },
  { tab: 'garagem', icon: '🚗', title: 'Garagem', desc: '16 carros com foto, porta-malas, bolsas e valores.' },
  { tab: 'loot', icon: '💰', title: 'Loot & receptadores', desc: 'Onde estão as bolsas e para quem vender cada tipo.' },
  { tab: 'dinheiro', icon: '🏦', title: 'Dinheiro & BuckMe', desc: 'Carteira, conta e a corrida até os US$ 2 milhões.' },
  { tab: 'final', icon: '♥', title: 'Final', desc: 'Relação, Perfil Criminal e checklist do melhor final.' },
  { tab: 'saves', icon: '💾', title: 'Saves', desc: 'Os 5 saves manuais recomendados e o diário dos seus.' },
  { tab: 'backup', icon: '📦', title: 'Backup', desc: 'Exportar, importar, instalar o app e fontes.' },
]

export function Dashboard() {
  const { profile } = useProfile()
  const stepCount = countSteps(totalSteps, profile.steps)
  const garage = garageTotals(cars, profile.garage)
  const money = moneyStats(profile.money)
  const mCounts = missionCounts(
    Object.fromEntries(missions.map((m) => [m.id, resolveMission(profile, m)])),
  )
  const readiness = endingReadiness(profile)

  const nextN = firstOpenStep(totalSteps, profile.steps)
  const nextStep = steps.find((s) => s.n === nextN)
  const nextPhase = nextStep ? phases.find((p) => p.id === nextStep.phase) : null

  const pending = missables
    .map((m) => ({ m, status: resolveMissed(profile, m) }))
    .filter((x) => x.status === 'pending')

  const doneHighlights = missions
    .filter((m) => resolveMission(profile, m) === 'done')
    .map((m) => m.name)

  const isAuthor = profile.origin === 'autor'

  return (
    <div className="stack">
      <section className="hero">
        <p className="hero__kicker">Capítulo 4 · Vice City, Baby</p>
        <h1 className="hero__title">Seu QG do GTA 6, em um só lugar.</h1>
        <p className="hero__lead">
          Roteiro, missões, perdíveis, garagem com bolsas, dinheiro e preparação para o final — tudo salvo
          no seu navegador.
        </p>
        <div className="row wrap" style={{ marginTop: 12 }}>
          <span className={`pill ${isAuthor ? 'pill--warn' : 'pill--info'}`}>
            {isAuthor ? 'Perfil de exemplo (save do autor)' : 'Meu save'}
          </span>
          <span className="pill pill--muted">Salvo neste navegador</span>
          {!isAuthor && <span className="pill pill--ok">Perfil próprio</span>}
        </div>
      </section>

      <section className="stats" aria-label="Resumo do progresso">
        <div className="stat stat--teal">
          <span className="stat__num">
            {stepCount.done}/{stepCount.total}
          </span>
          <span className="stat__lbl">passos do roteiro concluídos</span>
        </div>
        <div className="stat stat--brand">
          <span className="stat__num">
            {garage.bags} {garage.bags === 1 ? 'bolsa' : 'bolsas'}
          </span>
          <span className="stat__lbl">{fmtUSD(garage.value)} guardados em {garage.carsWithBags} carros</span>
        </div>
        <div className="stat stat--purple">
          <span className="stat__num">{money.pct}%</span>
          <span className="stat__lbl">rumo aos US$ 2 milhões do BuckMe</span>
        </div>
        <div className="stat stat--warn">
          <span className="stat__num">{mCounts.done}</span>
          <span className="stat__lbl">missões marcadas como feitas</span>
        </div>
      </section>

      {nextStep ? (
        <section className="card card--next">
          <div className="sec-head">
            <div>
              <p className="kicker">Próximo passo do roteiro</p>
              <h2>
                {nextStep.n}. {nextStep.title}
              </h2>
            </div>
            <a className="btn btn--brand" href="#/roteiro">
              Abrir roteiro →
            </a>
          </div>
          {nextPhase && <p className="small muted">{nextPhase.title}</p>}
          <p className="step-detail">
            <Rich text={nextStep.detail} />
          </p>
        </section>
      ) : (
        <section className="card card--ok">
          <h2>Roteiro completo! 🎉</h2>
          <p className="muted">Você marcou todos os 43 passos. Boa sorte no Capítulo 5.</p>
        </section>
      )}

      <section className="card card--warn">
        <h2>⚠️ Regra de ouro antes de Sunset</h2>
        <p className="small">
          <strong>Não pegue a carta da recepção do Y Hotel</strong> antes de fechar as pendências e salvar
          manualmente. A carta inicia Sunset → 6–7 missões emendadas até o Capítulo 5, sem free roam.
        </p>
        <div className="row wrap" style={{ marginTop: 8 }}>
          <a className="btn btn--sm" href="#/roteiro">
            Ver passos finais
          </a>
          <a className="btn btn--sm" href="#/backup">
            Exportar backup
          </a>
        </div>
      </section>

      <section className="card">
        <div className="sec-head">
          <h2>Prazos abertos</h2>
          <span className="pill pill--warn">{pending.length} pendentes</span>
        </div>
        {pending.length === 0 ? (
          <p className="muted small">Nenhum perdível pendente. 👏</p>
        ) : (
          <ul className="rows">
            {pending.slice(0, 6).map(({ m }) => (
              <li className="row" key={m.id}>
                <span className={`dot dot--${m.seedStatus}`} aria-hidden="true" />
                <div>
                  <div className="row__title">{m.name}</div>
                  <div className="row__desc">
                    {m.where} · <strong>{m.deadline}</strong>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {pending.length > 6 && (
          <p className="small muted" style={{ marginTop: 8 }}>
            + {pending.length - 6} outros —{' '}
            <a href="#/perdiveis">ver todos os perdíveis</a>
          </p>
        )}
      </section>

      <section className="card">
        <div className="sec-head">
          <h2>Concluído</h2>
          <span className="pill pill--ok">{doneHighlights.length} itens</span>
        </div>
        {doneHighlights.length === 0 ? (
          <p className="muted small">Nada marcado como feito ainda.</p>
        ) : (
          <ul className="chips">
            {doneHighlights.map((name) => (
              <li className="chip chip--ok" key={name}>
                ✓ {name}
              </li>
            ))}
          </ul>
        )}
        <p className="small muted" style={{ marginTop: 10 }}>
          Feito até aqui no exemplo: {missionLabel.done.toLowerCase()} ·{' '}
          {missables.filter((m) => resolveMissed(profile, m) === 'done').length} perdíveis resolvidos ·{' '}
          {missedLabel.pending.toLowerCase()} {pending.length}
        </p>
      </section>

      <section className="card card--ok">
        <div className="sec-head">
          <h2>Preparação para o melhor final</h2>
          <span className={`pill ${readiness.ready ? 'pill--ok' : 'pill--warn'}`}>
            {readiness.ready ? 'Pronto ✓' : 'Faltam itens'}
          </span>
        </div>
        <ul className="rows">
          <li className={`row ${readiness.savingsOk ? 'row--ok' : ''}`}>
            <span className="dot" aria-hidden="true" />
            <div>
              <div className="row__title">US$ 2.000.000 no BuckMe Family Savings</div>
              <div className="row__desc">
                {readiness.savingsOk ? 'Meta batida.' : `Faltam ${fmtUSD(money.missing)}.`}
              </div>
            </div>
          </li>
          <li className={`row ${readiness.relationshipOk ? 'row--ok' : ''}`}>
            <span className="dot" aria-hidden="true" />
            <div>
              <div className="row__title">Relação 4/4 “Hot Together”</div>
              <div className="row__desc">Nível atual: {profile.relationship.level}/4.</div>
            </div>
          </li>
          <li className={`row ${readiness.profilesOk ? 'row--ok' : ''}`}>
            <span className="dot" aria-hidden="true" />
            <div>
              <div className="row__title">Perfis Professional ou Hardened</div>
              <div className="row__desc">
                Jason: {profile.relationship.jasonProfile} · Lucia: {profile.relationship.luciaProfile}.
              </div>
            </div>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="section-title">Explorar</h2>
        <div className="link-grid">
          {links.map((l) => (
            <a className="link-card" href={`#/${l.tab}`} key={l.tab}>
              <span className="link-card__icon" aria-hidden="true">
                {l.icon}
              </span>
              <span className="link-card__txt">
                <strong>{l.title}</strong>
                <span>{l.desc}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
