import { useEffect, useMemo, useState } from 'react'
import {
  CHALLENGE_ALL_REWARD,
  CHALLENGE_CATEGORIES,
  CHALLENGE_FOR_100,
  CHALLENGE_FOR_TROPHY,
  CHALLENGE_SOURCE_NOTE,
  CHALLENGE_STATS,
  CHALLENGE_TOTAL,
  CHALLENGES,
  challengeCategory,
} from '../data/challenges'
import type { Challenge } from '../data/challenges'
import { CHALLENGE_CATEGORY_IDS } from '../data/challengesMeta'
import type { ChallengeCategoryId } from '../data/challengesMeta'
import { useProfile } from '../state/ProfileContext'

type TierFilter = 'all' | 'easy' | 'hard'

const CATEGORY_SET = new Set<string>(CHALLENGE_CATEGORY_IDS)

function pctOf(value: number, target: number): number {
  return target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0
}

export function Challenges() {
  const { profile, setChallengeDone } = useProfile()
  const doneSet = useMemo(() => new Set(profile.challengesDone ?? []), [profile.challengesDone])
  const doneCount = useMemo(() => CHALLENGES.filter((c) => doneSet.has(c.id)).length, [doneSet])

  const [category, setCategory] = useState<ChallengeCategoryId | 'all'>('all')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [tier, setTier] = useState<TierFilter>('all')
  const [guideOpen, setGuideOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 721px)').matches,
  )
  const [target, setTarget] = useState<{ id: string; tick: number } | null>(null)

  // Links diretos: #/desafios?item=<id> (busca global) e #/desafios?cat=<categoria>.
  useEffect(() => {
    const apply = () => {
      const hash = window.location.hash
      const clearFilters = () => {
        setCategory('all')
        setPendingOnly(false)
        setTier('all')
      }
      const itemM = /[?&]item=([^&]+)/.exec(hash)
      if (itemM) {
        let id = itemM[1]
        try {
          id = decodeURIComponent(id)
        } catch {
          // mantém o valor cru
        }
        const found = CHALLENGES.find((c) => c.id === id)
        if (found) {
          clearFilters()
          setTarget({ id: found.id, tick: Date.now() })
          return
        }
      }
      const catM = /[?&]cat=([^&]+)/.exec(hash)
      if (catM) {
        let id = catM[1]
        try {
          id = decodeURIComponent(id)
        } catch {
          // mantém o valor cru
        }
        if (CATEGORY_SET.has(id)) {
          setCategory(id as ChallengeCategoryId)
          setPendingOnly(false)
          setTier('all')
          setTarget(null)
          return
        }
      }
      setTarget((cur) => (cur ? null : cur))
      // Voltar para a aba sem parâmetros (#/desafios, #/desafio, #/challenges) limpa os filtros.
      clearFilters()
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])

  useEffect(() => {
    if (!target) return
    const t = window.setTimeout(() => {
      document.getElementById(target.id)?.scrollIntoView({ behavior: 'instant', block: 'center' })
    }, 180)
    return () => window.clearTimeout(t)
  }, [target, category, pendingOnly, tier])

  const pendingCount = CHALLENGE_TOTAL - doneCount
  const catDone = useMemo(() => {
    const out: Record<string, number> = {}
    for (const c of CHALLENGE_CATEGORIES) out[c.id] = 0
    for (const c of CHALLENGES) if (doneSet.has(c.id)) out[c.category] = (out[c.category] ?? 0) + 1
    return out
  }, [doneSet])

  const visible = useMemo(
    () =>
      CHALLENGES.filter(
        (c) =>
          (category === 'all' || c.category === category) &&
          (!pendingOnly || !doneSet.has(c.id)) &&
          (tier === 'all' || (tier === 'easy' ? !!c.easy : !!c.hard)),
      ),
    [category, pendingOnly, tier, doneSet],
  )

  const groups = useMemo(
    () =>
      CHALLENGE_CATEGORIES.map((cat) => {
        const all = CHALLENGES.filter((c) => c.category === cat.id)
        return {
          cat,
          items: visible.filter((c) => c.category === cat.id),
          total: all.length,
          done: all.filter((c) => doneSet.has(c.id)).length,
        }
      }).filter((g) => g.items.length > 0),
    [visible, doneSet],
  )

  const anyFilter = category !== 'all' || pendingOnly || tier !== 'all'
  const clearFilters = () => {
    setCategory('all')
    setPendingOnly(false)
    setTier('all')
  }
  const toggleTier = (t: Exclude<TierFilter, 'all'>) => setTier((cur) => (cur === t ? 'all' : t))

  const milestones = [
    {
      id: 'ch-total',
      label: 'Desafios concluídos',
      need: CHALLENGE_TOTAL,
      doneNow: doneCount,
      note: `${pendingCount} ${pendingCount === 1 ? 'pendente' : 'pendentes'}`,
    },
    {
      id: 'ch-trophy',
      label: `🏆 Troféu “One Last Thing” (${CHALLENGE_FOR_TROPHY})`,
      need: CHALLENGE_FOR_TROPHY,
      doneNow: doneCount,
      note: doneCount >= CHALLENGE_FOR_TROPHY ? '✓ troféu liberado' : `faltam ${CHALLENGE_FOR_TROPHY - doneCount}`,
    },
    {
      id: 'ch-cem',
      label: `💯 Exigência do 100% (${CHALLENGE_FOR_100})`,
      need: CHALLENGE_FOR_100,
      doneNow: doneCount,
      note: doneCount >= CHALLENGE_FOR_100 ? '✓ meta do 100%' : `faltam ${CHALLENGE_FOR_100 - doneCount}`,
    },
    {
      id: 'ch-all',
      label: `🎁 Todos (${CHALLENGE_TOTAL}) · cheat ${CHALLENGE_ALL_REWARD}`,
      need: CHALLENGE_TOTAL,
      doneNow: doneCount,
      note: doneCount >= CHALLENGE_TOTAL ? '✓ cheat liberado' : `faltam ${CHALLENGE_TOTAL - doneCount}`,
    },
  ]

  const renderChallenge = (c: Challenge) => {
    const isDone = doneSet.has(c.id)
    const cat = challengeCategory(c.category)
    return (
      <article
        key={c.id}
        id={c.id}
        className={`fauna-card challenge-card ${isDone ? 'is-done' : ''} ${target?.id === c.id ? 'is-target' : ''}`}
        data-challenge-id={c.id}
        data-category={c.category}
        data-easy={c.easy ? 'true' : 'false'}
        data-hard={c.hard ? 'true' : 'false'}
        data-done={isDone ? 'true' : 'false'}
      >
        <div className="fauna-card__head">
          <label className="fauna-check">
            <input
              type="checkbox"
              checked={isDone}
              onChange={(ev) => setChallengeDone(c.id, ev.target.checked)}
              aria-label={`Marcar desafio ${c.name} como concluído`}
            />
            <span className="fauna-card__title">
              <span className="challenge-card__n">#{c.n}</span> {c.name}{' '}
              <em className="fauna-card__en">{c.namePt}</em>
            </span>
          </label>
          <span className={`pill ${isDone ? 'pill--ok' : 'pill--muted'}`}>
            {isDone ? '✓ Concluído' : 'Pendente'}
          </span>
        </div>
        <div className="fauna-badges">
          <span className="pill pill--info">
            {cat.icon} {cat.label} · #{c.n}
          </span>
          {c.easy && <span className="pill pill--ok">★ Fácil · bom para começar</span>}
          {c.hard && <span className="pill pill--warn">☠ Difícil · candidato a pular</span>}
        </div>
        <p className="challenge-card__req">
          <strong>Requisito:</strong> {c.requirement}
        </p>
        <p className="challenge-card__how">
          <strong>Como fazer:</strong> {c.how}
        </p>
      </article>
    )
  }

  return (
    <div className="stack hunt-page challenge-page">
      <section className="card hunt-hero challenge-hero">
        <div className="sec-head">
          <div>
            <p className="kicker">Leonida · Progresso → Desafios</p>
            <h1 className="h1">Desafios</h1>
          </div>
          <span className="pill pill--info">
            {CHALLENGE_STATS.total} desafios · {CHALLENGE_CATEGORIES.length} categorias × 10
          </span>
        </div>
        <p className="small muted">
          O jogo tem <strong>{CHALLENGE_TOTAL} desafios</strong> ({CHALLENGE_CATEGORIES.length} categorias com 10
          cada), todos disponíveis desde o início em <strong>Progresso → Desafios</strong> (passe o cursor sobre um
          desafio para ver o “Completed”). Completar <strong>{CHALLENGE_FOR_TROPHY} desafios</strong> dá o troféu/conquista{' '}
          <strong>One Last Thing</strong>; <strong>{CHALLENGE_FOR_100} de {CHALLENGE_TOTAL}</strong> são exigidos para o{' '}
          <strong>100%</strong> (dá para pular até {CHALLENGE_TOTAL - CHALLENGE_FOR_100}); e os{' '}
          <strong>{CHALLENGE_TOTAL}</strong> liberam o cheat do caça <strong>{CHALLENGE_ALL_REWARD}</strong>.
        </p>
        <div className="hunt-progress challenge-milestones">
          {milestones.map((m) => {
            const shown = Math.min(m.doneNow, m.need)
            const reached = m.doneNow >= m.need
            return (
              <div
                className={`hunt-progress__item ${reached ? 'is-reached' : ''}`}
                data-progress={m.id}
                data-reached={reached ? 'true' : 'false'}
                key={m.id}
              >
                <div className="hunt-progress__top">
                  <span className="small muted">{m.label}</span>
                  <strong>
                    {shown}/{m.need}
                  </strong>
                </div>
                <div className="progress" aria-hidden="true">
                  <div className="progress__fill" style={{ width: `${pctOf(shown, m.need)}%` }} />
                </div>
                <span className="small muted">{m.note}</span>
              </div>
            )
          })}
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm btn--brand" href="#/cem">
            🏆 Ver checklist de 100%
          </a>
          <a className="btn btn--sm" href="#/fauna">
            🦌 Fauna e peixes
          </a>
          <a className="btn btn--sm" href="#/cacas">
            🏹 Caças lendárias
          </a>
          <a className="btn btn--sm" href="#/mapa">
            🗺️ Mapa de Leonida
          </a>
        </div>
      </section>

      <details
        className="card hunt-guide challenge-guide"
        open={guideOpen}
        onToggle={(ev) => setGuideOpen(ev.currentTarget.open)}
      >
        <summary>
          <span className="hunt-guide__title">Como funcionam os desafios e as recompensas</span>
          <span className="small muted">
            50 = troféu · 70 = 100% · 80 = cheat · 5 e 10 por categoria = cheats de veículo
          </span>
        </summary>
        <ol className="hunt-steps">
          <li>
            <strong>Onde ficam:</strong> menu de pausa → <em>Progresso → Desafios</em>. São 8 categorias (Combate,
            Criminal, Exploração, Condicionamento, Compras, Esportes, Sobrevivência e Veículos) com 10 desafios cada; o
            menu mostra a marca “Completed” ao passar sobre cada um. Todos ficam disponíveis desde o começo da história.
          </li>
          <li>
            <strong>Metas gerais:</strong> {CHALLENGE_FOR_TROPHY} desafios (qualquer categoria) = troféu/conquista{' '}
            <strong>One Last Thing</strong>; {CHALLENGE_FOR_100} de {CHALLENGE_TOTAL} = requisito do <strong>100%</strong>{' '}
            (A Long Road). Por isso os 10 mais difíceis podem ficar de fora se você só quer fechar o 100%.
          </li>
          <li>
            <strong>Recompensas por categoria:</strong> a cada 5 desafios concluídos numa categoria o jogo libera um{' '}
            <strong>cheat de veículo</strong> (recompensa “5”); os 10 da categoria liberam outro (recompensa “10”). Com
            os {CHALLENGE_TOTAL} desafios feitos sai o cheat do caça <strong>{CHALLENGE_ALL_REWARD}</strong>.
          </li>
          <li>
            <strong>Por onde começar:</strong> os {CHALLENGE_STATS.easy} marcados como <strong>★ Fácil</strong> saem quase
            sozinhos (WAiNK, coleta, zoólogo, caça/pesca, basquete, jacaré, viaturas…). Muitos outros vêm de graça
            enquanto você avança história, mapas, fauna e caçadas.
          </li>
          <li>
            <strong>O que deixar para o fim:</strong> os {CHALLENGE_STATS.hard} marcados como <strong>☠ Difícil</strong>{' '}
            (Road Trip, Helipad Flyovers, rotinas de força/cardio, Nest Egg, 100 tabelas de basquete, dois hole-in-one,
            Pro Angler, pousar/saltar em trem) dependem de sorte, dinheiro ou muita prática — são os candidatos naturais
            a pular.
          </li>
        </ol>
        <div className="hunt-weapons challenge-reward-grid">
          {CHALLENGE_CATEGORIES.map((c) => (
            <div className="hunt-weapon" key={c.id}>
              <span className="challenge-reward-grid__icon" aria-hidden="true">
                {c.icon}
              </span>
              <div>
                <strong>
                  {c.label} <span className="muted">({catDone[c.id] ?? 0}/10)</span>
                </strong>
                <span>🎁 5 desafios: {c.reward5}</span>
                <span>🏅 10 desafios: {c.reward10}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ margin: '10px 0 0' }}>
          As recompensas de 5 e 10 desafios por categoria são cheats de veículo (não contam para troféus). Requisitos em
          PT-BR são tradução livre do menu em inglês.
        </p>
      </details>

      <section className="card hunt-filters challenge-filters">
        <div className="chips" role="group" aria-label="Filtrar desafios por categoria">
          <button
            type="button"
            className={`chip chip--btn ${category === 'all' ? 'is-active' : ''}`}
            onClick={() => setCategory('all')}
            aria-pressed={category === 'all'}
          >
            Todas ({CHALLENGE_TOTAL})
          </button>
          {CHALLENGE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip chip--btn ${category === c.id ? 'is-active' : ''}`}
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
            >
              {c.icon} {c.label} ({catDone[c.id] ?? 0}/10)
            </button>
          ))}
        </div>
        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Filtrar desafios por prioridade">
          <button
            type="button"
            className={`chip chip--btn ${pendingOnly ? 'is-active' : ''}`}
            onClick={() => setPendingOnly((v) => !v)}
            aria-pressed={pendingOnly}
          >
            ◌ Só pendentes ({pendingCount})
          </button>
          <button
            type="button"
            className={`chip chip--btn ${tier === 'easy' ? 'is-active' : ''}`}
            onClick={() => toggleTier('easy')}
            aria-pressed={tier === 'easy'}
          >
            ★ Fáceis ({CHALLENGE_STATS.easy})
          </button>
          <button
            type="button"
            className={`chip chip--btn ${tier === 'hard' ? 'is-active' : ''}`}
            onClick={() => toggleTier('hard')}
            aria-pressed={tier === 'hard'}
          >
            ☠ Difíceis ({CHALLENGE_STATS.hard})
          </button>
        </div>
        {anyFilter && (
          <div className="row wrap" style={{ marginTop: 8, alignItems: 'center' }}>
            <button type="button" className="linkbtn" onClick={clearFilters}>
              Limpar filtros
            </button>
            <span className="small muted">
              Mostrando {visible.length} de {CHALLENGE_TOTAL} desafios
            </span>
          </div>
        )}
        <p className="small muted" style={{ margin: '8px 0 0' }}>
          Marcar um desafio aqui é só o seu registro pessoal (fica salvo no perfil e viaja no backup): o jogo não é
          alterado. As categorias e os números seguem o menu Progresso → Desafios; ★ e ☠ são sugestões de prioridade.
        </p>
      </section>

      {visible.length === 0 && (
        <section className="card">
          <p className="muted" style={{ margin: 0 }}>
            {pendingOnly && pendingCount === 0
              ? 'Todos os desafios já foram concluídos. ✓'
              : 'Nenhum desafio combina com esses filtros.'}
          </p>
          {anyFilter && (
            <button type="button" className="linkbtn" style={{ marginTop: 6 }} onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
        </section>
      )}

      {groups.map(({ cat, items, total, done }) => (
        <section
          className="challenge-section"
          key={cat.id}
          aria-labelledby={`challenge-cat-${cat.id}`}
          data-category={cat.id}
        >
          <div className="sec-head">
            <div>
              <p className="kicker">
                {cat.icon} {cat.en} · {items.length} {items.length === 1 ? 'desafio exibido' : 'desafios exibidos'}
              </p>
              <h2 className="h2" id={`challenge-cat-${cat.id}`}>
                {cat.label}
              </h2>
            </div>
            <span className={`pill ${done === total ? 'pill--ok' : 'pill--muted'}`}>
              {done}/{total} concluídos
            </span>
          </div>
          <p className="small muted challenge-blurb">{cat.blurb}</p>
          <div className="fauna-badges challenge-cat__rewards">
            <span className="pill pill--muted" title="Cheat de veículo liberado ao completar 5 desafios da categoria">
              🎁 5 desafios: {cat.reward5}
            </span>
            <span className="pill pill--muted" title="Cheat de veículo liberado ao completar os 10 desafios da categoria">
              🏅 10 desafios: {cat.reward10}
            </span>
            {done >= 5 && <span className="pill pill--ok">✓ cheat de 5 liberado</span>}
            {done >= total && <span className="pill pill--ok">✓ cheat de 10 liberado</span>}
          </div>
          <div className="fauna-list challenge-list">{items.map(renderChallenge)}</div>
        </section>
      ))}

      <p className="small muted hunt-source">{CHALLENGE_SOURCE_NOTE}</p>
    </div>
  )
}
