import { useState } from 'react'
import { ChangelogCard } from '../components/ChangelogCard'
import { Rich } from '../components/Rich'
import { resolveMyCars } from '../data/allCars'
import { allMissables } from '../data/missables'
import { missionNamePt } from '../data/missionNames'
import { allMissions } from '../data/missions'
import {
  countRoadmapSteps,
  firstOpenRoadmapStep,
  roadmapChapters,
  roadmapSteps,
  stepsOfChapter,
} from '../data/roadmap'
import {
  endingReadiness,
  fmtUSD,
  garageTotals,
  missionCounts,
  moneyStats,
} from '../lib/logic'
import { missedLabel, resolveMissed, resolveMission } from '../lib/view'
import { useProfile } from '../state/ProfileContext'

const links: { tab: string; icon: string; title: string; desc: string }[] = [
  { tab: 'roteiro', icon: '🧭', title: 'Roteiro', desc: 'Capítulos 1 a 5: o caminho completo, do início ao final.' },
  { tab: 'missoes', icon: '🎯', title: 'Missões', desc: 'Capítulos 1 a 5: principais, extras, opcionais e strands, com dicas.' },
  { tab: 'perdiveis', icon: '⚠️', title: 'Perdíveis', desc: 'Prazos de todos os capítulos: onde fica e até quando dá tempo.' },
  { tab: 'cem', icon: '🏆', title: '100%', desc: 'Checklist interativo: WAiNK, animais, meditações, garagens, cofres e pós-jogo.' },
  { tab: 'desafios', icon: '🎖️', title: 'Desafios', desc: 'Os 80 desafios do jogo (8 categorias): requisitos, dicas, recompensas e checklist.' },
  { tab: 'randy', icon: '🏁', title: 'Carros do Randy', desc: 'Os 22 carros da Wish List: mapa, pagamento e dicas de roubo.' },
  { tab: 'cacas', icon: '🏹', title: 'Caças lendárias', desc: 'Target Decks e animais lendários do Bret: mapa, arma certa e dicas para carcaça Pristine.' },
  { tab: 'fauna', icon: '🦌', title: 'Fauna e peixes', desc: '61 animais de caça + 35 peixes: onde achar, isca ou arma, estudo com binóculos e checklist.' },
  { tab: 'mapa', icon: '🗺️', title: 'Mapa', desc: 'Leonida interativo: 981 lugares com filtros de serviço + pinos do Randy.' },
  { tab: 'garagem', icon: '🚗', title: 'Garagem', desc: 'Adicione carros do catálogo, veja porta-malas e bolsas.' },
  { tab: 'loot', icon: '💰', title: 'Loot & receptadores', desc: 'Onde estão as bolsas e para quem vender cada tipo.' },
  { tab: 'dinheiro', icon: '🏦', title: 'Dinheiro & BuckMe', desc: 'Carteira, conta e a corrida até os US$ 2 milhões.' },
  { tab: 'final', icon: '♥', title: 'Final', desc: 'Relação, Perfil Criminal e checklist do melhor final.' },
  { tab: 'saves', icon: '💾', title: 'Saves', desc: 'Os 5 saves manuais recomendados e o diário dos seus.' },
  { tab: 'extras', icon: '🧰', title: 'Extras', desc: 'Cofres e senhas, perdíveis por capítulo e dicas.' },
  { tab: 'backup', icon: '⚙️', title: 'Configurações', desc: 'Ajuste de tela, conta e perfis, backup do save, instalação e fontes.' },
]

const emptyMissablesNote: Record<number, string> = {
  2: 'O Capítulo 2 não tem perdíveis de troféu ou 100%: as cartas do Starlet Motel e os cofres Kolt (6823, 6969 e 0300) são oportunidades recomendadas antes de ir para Vice City.',
  5: 'Nada no Capítulo 5 é perdível: depois dos créditos o jogo volta para antes do ponto sem volta. Só não esqueça os saves manuais antes de Protective Custody e The End of the Road.',
}

export function Dashboard({
  onOpenSetup,
  onOpenSearch,
  canInstall = false,
  onInstall,
}: {
  onOpenSetup: () => void
  onOpenSearch: () => void
  canInstall?: boolean
  onInstall?: () => void
}) {
  const { profile, activeProfileName } = useProfile()
  const [installDismissed, setInstallDismissed] = useState(() => {
    try {
      return window.localStorage.getItem('leonida-hq:instalar-dica:v1') === '1'
    } catch {
      return false
    }
  })
  const standalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
  const showInstallBanner = !standalone && !installDismissed && (canInstall || ios)
  const dismissInstall = () => {
    setInstallDismissed(true)
    try {
      window.localStorage.setItem('leonida-hq:instalar-dica:v1', '1')
    } catch {
      // sem localStorage: a dica só volta a aparecer no próximo carregamento
    }
  }
  const myCars = resolveMyCars(profile.myCars)
  const overall = countRoadmapSteps(roadmapSteps, profile.steps)
  const garage = garageTotals(myCars, profile.garage)
  const money = moneyStats(profile.money)
  const allStatuses = Object.fromEntries(allMissions.map((m) => [m.id, resolveMission(profile, m)]))
  const mCounts = missionCounts(
    Object.fromEntries(allMissions.filter((m) => m.kind === 'main').map((m) => [m.id, allStatuses[m.id]])),
  )
  const readiness = endingReadiness(profile)

  const nextStep = firstOpenRoadmapStep(profile.steps)
  const nextChapter = nextStep
    ? (roadmapChapters.find((c) => c.n === nextStep.chapter) ?? null)
    : null
  const activeChapterN = nextStep?.chapter ?? 5

  const missables = allMissables.map((m) => ({ m, status: resolveMissed(profile, m) }))
  const pendingAll = missables.filter((x) => x.status === 'pending')
  const pendingActive = pendingAll.filter((x) => (x.m.chapter ?? 4) === activeChapterN)
  const missedDone = missables.filter((x) => x.status === 'done').length
  const emptyActiveChapter = emptyMissablesNote[activeChapterN] !== undefined

  const doneHighlights = allMissions
    .filter((m) => (m.chapter ?? 4) === 4 && allStatuses[m.id] === 'done')
    .map((m) => missionNamePt(m))

  return (
    <div className="stack">
      <section className="hero">
        <p className="hero__kicker">GTA 6 Companion · Capítulos 1 a 5</p>
        <h1 className="hero__title">Seu QG do GTA 6, em um só lugar.</h1>
        <p className="hero__lead">
          Roteiro completo do início ao final, mapa interativo de Leonida, missões e perdíveis de todos os capítulos,
          checklist de 100%, garagem com catálogo de carros e bolsas, dinheiro e preparação para o final. O app começa
          zerado — o save é só seu e fica salvo neste navegador.
        </p>
        <div className="row wrap" style={{ marginTop: 12 }}>
          <span className="pill pill--info">Meu save</span>
          <a
            className="pill pill--muted pill--profile"
            href="#/backup?secao=perfis"
            title={`Perfil ativo: ${activeProfileName}. Trocar ou gerenciar perfis.`}
          >
            👤 {activeProfileName} · trocar
          </a>
          <button type="button" className="btn btn--sm" onClick={onOpenSetup}>
            ⚙ Configurar meu save
          </button>
          <button type="button" className="btn btn--sm btn--brand" onClick={onOpenSearch}>
            🔎 Buscar no guia
          </button>
        </div>
      </section>

      {showInstallBanner && (
        <section className="card install-banner" aria-label="Instalar o aplicativo">
          <div className="install-banner__txt">
            <strong>📲 Instale o Leonida HQ</strong>
            <span className="small muted">
              {canInstall
                ? 'Funciona offline e abre direto da tela inicial, como um app.'
                : 'No iPhone/iPad: toque em Compartilhar e depois em “Adicionar à Tela de Início”.'}
            </span>
          </div>
          <div className="row wrap">
            {canInstall && onInstall && (
              <button type="button" className="btn btn--sm btn--brand" onClick={onInstall}>
                Instalar app
              </button>
            )}
            <button type="button" className="linkbtn" onClick={dismissInstall}>
              Agora não
            </button>
          </div>
        </section>
      )}

      <ChangelogCard />

      <section className="stats" aria-label="Resumo do progresso">
        <div className="stat stat--teal">
          <span className="stat__num">
            {overall.done}/{overall.total}
          </span>
          <span className="stat__lbl">passos do roteiro concluídos</span>
        </div>
        <div className="stat stat--brand">
          <span className="stat__num">
            {garage.bags} {garage.bags === 1 ? 'bolsa' : 'bolsas'}
          </span>
          <span className="stat__lbl">
            {fmtUSD(garage.value)} em {garage.carsWithBags} de {garage.totalCars} carros na garagem
          </span>
        </div>
        <div className="stat stat--purple">
          <span className="stat__num">{money.pct}%</span>
          <span className="stat__lbl">rumo aos US$ 2 milhões do BuckMe</span>
        </div>
        <div className="stat stat--warn">
          <span className="stat__num">{mCounts.done}</span>
          <span className="stat__lbl">missões principais feitas (Capítulos 1 a 5)</span>
        </div>
      </section>

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Sua jornada</p>
            <h2 className="h2">Progresso por capítulo</h2>
          </div>
          <span className="pill pill--info">{overall.pct}% do jogo</span>
        </div>
        <ul className="rows">
          {roadmapChapters.map((c) => {
            const ct = countRoadmapSteps(stepsOfChapter(c.n), profile.steps)
            const complete = ct.total > 0 && ct.done === ct.total
            const started = ct.done > 0
            return (
              <li key={c.n}>
                <a className="row row--link" href={`#/roteiro?cap=${c.n}`}>
                  <span className={`chapnum ${complete ? 'is-done' : started ? 'is-progress' : ''}`} aria-hidden="true">
                    {complete ? '✓' : c.n}
                  </span>
                  <div>
                    <div className="row__title">
                      Cap. {c.n} · {c.title}
                    </div>
                    <div className="row__desc">{c.region}</div>
                    <div className="minibar" aria-hidden="true">
                      <span style={{ width: `${ct.pct}%` }} />
                    </div>
                  </div>
                  <span className={`pill ${complete ? 'pill--ok' : started ? 'pill--info' : 'pill--muted'}`}>
                    {complete ? 'Concluído' : `${ct.done}/${ct.total}`}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>

      {nextStep && nextChapter ? (
        <section className="card card--next">
          <div className="sec-head">
            <div>
              <p className="kicker">
                Próximo passo · Capítulo {nextChapter.n} — {nextChapter.title}
              </p>
              <h2>
                {nextStep.n}. {nextStep.title}
              </h2>
            </div>
            <a className="btn btn--brand" href={`#/roteiro?cap=${nextChapter.n}`}>
              Abrir roteiro →
            </a>
          </div>
          <p className="step-detail">
            <Rich text={nextStep.detail} />
          </p>
          <div className="row wrap" style={{ marginTop: 10 }}>
            <a className="btn btn--sm" href={`#/missoes?cap=${nextStep.chapter}`}>
              🎯 Missões do Cap. {nextStep.chapter}
            </a>
            <a className="btn btn--sm" href={`#/perdiveis?cap=${nextStep.chapter}`}>
              ⚠️ Perdíveis do Cap. {nextStep.chapter}
            </a>
          </div>
        </section>
      ) : (
        <section className="card card--ok">
          <h2>Roteiro completo! 🎉</h2>
          <p className="muted">Você marcou todos os passos dos cinco capítulos. Aproveite o pós-jogo para fechar 100%.</p>
        </section>
      )}

      {nextChapter && (
        <section className="card card--warn">
          <h2>⚠️ {nextChapter.warning.title}</h2>
          <p className="small">{nextChapter.warning.text}</p>
          <div className="row wrap" style={{ marginTop: 8 }}>
            <a className="btn btn--sm" href={`#/roteiro?cap=${nextChapter.n}`}>
              Ver passos do Cap. {nextChapter.n}
            </a>
            <a className="btn btn--sm" href="#/extras">
              Cofres e dicas
            </a>
            <a className="btn btn--sm" href="#/backup">
              Exportar backup
            </a>
          </div>
        </section>
      )}

      <section className={`card ${pendingActive.length === 0 ? 'card--ok' : ''}`}>
        <div className="sec-head">
          <div>
            <p className="kicker">Capítulo {activeChapterN} · prazos</p>
            <h2 className="h2">Perdíveis do Cap. {activeChapterN}</h2>
          </div>
          <span className={`pill ${pendingActive.length === 0 ? 'pill--ok' : 'pill--warn'}`}>
            {emptyActiveChapter
              ? 'Nada é perdível'
              : pendingActive.length === 0
                ? 'Nada pendente'
                : `${pendingActive.length} pendentes`}
          </span>
        </div>
        {emptyActiveChapter ? (
          <p className="small muted">{emptyMissablesNote[activeChapterN]}</p>
        ) : pendingActive.length === 0 ? (
          <p className="small muted">Nenhum perdível pendente deste capítulo. 👏</p>
        ) : (
          <ul className="rows">
            {pendingActive.slice(0, 6).map(({ m }) => (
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
        {pendingActive.length > 6 && (
          <p className="small muted" style={{ marginTop: 8 }}>
            + {pendingActive.length - 6} outros — <a href="#/perdiveis">ver todos os perdíveis</a>
          </p>
        )}
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm" href="#/perdiveis">
            Perdíveis de todos os capítulos
          </a>
          <a className="btn btn--sm" href={`#/roteiro?cap=${activeChapterN}`}>
            Abrir roteiro do Cap. {activeChapterN}
          </a>
        </div>
      </section>

      {doneHighlights.length > 0 && (
        <section className="card">
          <div className="sec-head">
            <div>
              <p className="kicker">Capítulo 4</p>
              <h2 className="h2">Missões já feitas</h2>
            </div>
            <span className="pill pill--ok">{doneHighlights.length} itens</span>
          </div>
          <ul className="chips">
            {doneHighlights.map((name) => (
              <li className="chip chip--ok" key={name}>
                ✓ {name}
              </li>
            ))}
          </ul>
          <p className="small muted" style={{ marginTop: 10 }}>
            {missedDone} perdíveis resolvidos no total · {pendingAll.length} {missedLabel.pending.toLowerCase()}s nos
            Capítulos 1 a 5.
          </p>
        </section>
      )}

      <section className="card card--ok">
        <div className="sec-head">
          <div>
            <p className="kicker">Capítulo 5 · melhor final</p>
            <h2 className="h2">Preparação para o final</h2>
          </div>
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
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm" href="#/final">
            Abrir checklist do final
          </a>
          <a className="btn btn--sm" href="#/mapa">
            Explorar o mapa
          </a>
        </div>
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
