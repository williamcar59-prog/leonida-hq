import { useEffect, useState } from 'react'
import {
  completionFacts,
  goldenRules,
  keyUnlocks,
  missablesByChapter,
  postGameSummary,
  postGameUnlocks,
  safeCodeGroups,
  safeCodeSheetNote,
  safeCodes,
} from '../data/extras'
import type { SafeCode } from '../data/extras'

const SECTION_IDS: Record<string, string> = {
  cofres: 'ex-cofres',
  perdiveis: 'ex-perdiveis',
  perdíveis: 'ex-perdiveis',
  regras: 'ex-regras',
  unlocks: 'ex-unlocks',
  '100': 'ex-100',
  pos: 'ex-pos',
  'pós': 'ex-pos',
}

function hashParam(name: string): string | null {
  const m = new RegExp(`[?&]${name}=([^&]+)`).exec(window.location.hash)
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function CopyText({ text, label, ariaLabel }: { text: string; label: string; ariaLabel: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      window.prompt('Copie o texto:', text)
    }
  }
  return (
    <button type="button" className="code-copy" onClick={copy} aria-label={ariaLabel}>
      {copied ? '✓ Copiado' : label}
    </button>
  )
}

function CodeRow({ code, label }: { code: string; label: string }) {
  return <CopyText text={code} label="Copiar" ariaLabel={`Copiar código ${code} de ${label}`} />
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
}

export function Extras() {
  const [query, setQuery] = useState('')

  // Links diretos da busca global: #/extras?secao=cofres&q=0104 (rola até o código/sessão).
  useEffect(() => {
    let timer: number | undefined
    const apply = () => {
      const secao = hashParam('secao')
      const q = hashParam('q') ?? ''
      setQuery(q)
      const targetId = secao ? (SECTION_IDS[normalize(secao)] ?? SECTION_IDS[secao]) : null
      window.clearTimeout(timer)
      if (!secao && !q) return
      timer = window.setTimeout(() => {
        const row = q ? document.querySelector('.code-row.is-target') : null
        if (row) row.scrollIntoView({ behavior: 'instant', block: 'center' })
        else if (targetId) document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant', block: 'start' })
      }, 260)
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', apply)
    }
  }, [])

  const qNorm = normalize(query)
  const matchesCode = (s: SafeCode) => {
    if (!qNorm) return false
    const hay = [
      s.code,
      s.where,
      s.note ?? '',
      s.badge,
      s.group,
      ...(s.altCodes?.flatMap((a) => [a.label, a.code]) ?? []),
    ].join(' ')
    return normalize(hay).includes(qNorm)
  }
  const matchedCodes = qNorm ? safeCodes.filter(matchesCode).length : 0

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Guia rápido para todos os capítulos</p>
            <h1 className="h1">Extras: cofres, prazos e dicas</h1>
          </div>
          <span className="pill pill--info">{safeCodes.length} códigos</span>
        </div>
        <p className="small muted">
          Um resumo prático para não perder dinheiro nem recompensas: códigos de cofres e senhas, perdíveis de cada
          capítulo, regras que mudam entre capítulos e os desbloqueios que valem a pena correr atrás.
        </p>
        <div className="chips" style={{ marginTop: 10 }}>
          <button type="button" className="chip chip--btn" onClick={() => scrollToId('ex-cofres')}>
            Cofres e senhas
          </button>
          <button type="button" className="chip chip--btn" onClick={() => scrollToId('ex-perdiveis')}>
            Perdíveis por capítulo
          </button>
          <button type="button" className="chip chip--btn" onClick={() => scrollToId('ex-regras')}>
            Regras de ouro
          </button>
          <button type="button" className="chip chip--btn" onClick={() => scrollToId('ex-unlocks')}>
            Desbloqueios
          </button>
          <button type="button" className="chip chip--btn" onClick={() => scrollToId('ex-100')}>
            100% e pós-jogo
          </button>
          <button type="button" className="chip chip--btn" onClick={() => scrollToId('ex-pos')}>
            Pós-jogo
          </button>
        </div>
      </section>

      <section className="card" id="ex-cofres">
        <div className="sec-head">
          <div>
            <p className="kicker">Dinheiro fácil</p>
            <h2 className="h2">Cofres, keypads e senhas</h2>
          </div>
          <span className="pill pill--info">{safeCodes.length} códigos e pistas</span>
        </div>
        <p className="small muted">
          Toque em <strong>Copiar</strong> para levar o código. Lista em {safeCodeGroups.length} grupos: a folha de
          senhas do GTA 6 (45 combinações por local + o enigma de Treasure Island) e os códigos dos guias dos Capítulos 1
          a 4. <strong>†</strong> marca códigos reportados pela comunidade que podem variar — confira a dica no jogo se o
          seu for diferente. Zeros à esquerda importam; códigos de lojas e cofres de banco variam. Cofres de banco do
          Cap. 4 (That’s Where the Money Is…) têm recompensas variáveis e não entram nesta lista.
        </p>
        {qNorm && matchedCodes === 0 && (
          <p className="callout callout--warn small" style={{ marginTop: 8 }}>
            Nenhum cofre ou senha corresponde a <strong>“{query}”</strong>.
          </p>
        )}
        <div className="code-groups" style={{ marginTop: 10 }}>
          {safeCodeGroups.map((g) => {
            const items = safeCodes.filter((s) => s.group === g.id)
            if (items.length === 0) return null
            return (
              <div className="code-group" key={g.id} data-code-group={g.id}>
                <h3 className="code-group__title">
                  <span aria-hidden="true">{g.icon}</span> {g.label}{' '}
                  <span className="pill pill--muted">{items.length}</span>
                </h3>
                {g.note && <p className="small muted code-group__note">{g.note}</p>}
                <ul className="rows">
                  {items.map((s) => (
                    <li
                      className={`row code-row ${matchesCode(s) ? 'is-target' : ''}`}
                      key={`${s.group}-${s.where}-${s.code}`}
                    >
                      <span className="pill pill--muted">{s.badge}</span>
                      <div>
                        <div className="row__title">
                          {s.where}
                          {s.reported && (
                            <span
                              className="code-flag"
                              title="Código reportado pela comunidade; pode variar — confira a dica no jogo."
                            >
                              {' '}
                              †
                            </span>
                          )}
                        </div>
                        {s.note && <div className="row__desc">{s.note}</div>}
                        {s.altCodes && s.altCodes.length > 0 && (
                          <div className="code-alts">
                            {s.altCodes.map((a) => (
                              <span className="code-alt" key={a.label}>
                                <span className="small muted">{a.label}:</span>{' '}
                                <code className="code-pill code-pill--alt">{a.code}</code>{' '}
                                <CodeRow code={a.code} label={`${s.where} — ${a.label}`} />
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="code-row__side">
                        {s.kind === 'action' ? (
                          <span className="pill pill--info">{s.code}</span>
                        ) : s.kind === 'clue' ? (
                          <span className="pill pill--warn">{s.code}</span>
                        ) : (
                          <>
                            <code className="code-pill">{s.code}</code>
                            <CodeRow code={s.code} label={s.where} />
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
        <p className="small muted" style={{ margin: '12px 0 0' }}>
          {safeCodeSheetNote}
        </p>
      </section>

      <section className="card" id="ex-perdiveis">
        <div className="sec-head">
          <div>
            <p className="kicker">Prazos</p>
            <h2 className="h2">Perdíveis por capítulo</h2>
          </div>
          <span className="pill pill--warn">5 capítulos</span>
        </div>
        <div className="stack">
          {missablesByChapter.map((g) => (
            <div className="miss-block" key={g.chapter}>
              <h3 className="miss-block__title">
                <span className="pill pill--muted">{g.chapter}</span> {g.title}
              </h3>
              <ul className="rows">
                {g.items.map((it) => (
                  <li className="row" key={it.name}>
                    <span className="dot dot--bags" aria-hidden="true" />
                    <div>
                      <div className="row__title">{it.name}</div>
                      <div className="row__desc">
                        <strong>{it.deadline}</strong> — {it.action}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              {g.link && (
                <div className="row wrap" style={{ marginTop: 8 }}>
                  <a className="btn btn--sm btn--brand" href={g.link.href}>
                    {g.link.label}
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="card" id="ex-regras">
        <div className="sec-head">
          <div>
            <p className="kicker">Antes de avançar</p>
            <h2 className="h2">Regras de ouro</h2>
          </div>
        </div>
        <ul className="rows">
          {goldenRules.map((r) => (
            <li className="row" key={r.title}>
              <span className="dot dot--save" aria-hidden="true" />
              <div>
                <div className="row__title">{r.title}</div>
                <div className="row__desc">{r.text}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" id="ex-unlocks">
        <div className="sec-head">
          <div>
            <p className="kicker">Ferramentas e sistemas</p>
            <h2 className="h2">Desbloqueios que valem ouro</h2>
          </div>
          <span className="pill pill--info">{keyUnlocks.length} itens</span>
        </div>
        <ul className="rows">
          {keyUnlocks.map((u) => (
            <li className="row" key={`${u.chapter}-${u.mission}-${u.unlock}`}>
              <span className="pill pill--muted">{u.chapter}</span>
              <div>
                <div className="row__title">
                  {u.unlock} <span className="muted">· {u.mission}</span>
                </div>
                <div className="row__desc">{u.why}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" id="ex-100">
        <div className="sec-head">
          <div>
            <p className="kicker">Longo prazo</p>
            <h2 className="h2">100% e pós-jogo</h2>
          </div>
        </div>
        <ul className="tips">
          {completionFacts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="callout" style={{ marginTop: 10 }}>
          <strong>Dica:</strong> use a aba <a href="#/mapa">Mapa</a> para marcar os lugares que já visitou, a aba{' '}
          <a href="#/garagem">Garagem</a> para controlar bolsas e valores e <a href="#/backup">Configurações</a> para
          ajustar a tela, os perfis e exportar seu progresso em JSON.
        </div>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <a className="btn btn--sm btn--brand" href="#/cem">
            Abrir checklist de 100% →
          </a>
        </div>
      </section>

      <section className="card" id="ex-pos">
        <div className="sec-head">
          <div>
            <p className="kicker">Depois dos créditos</p>
            <h2 className="h2">Pós-jogo: 61 cheats e 100%</h2>
          </div>
          <span className="pill pill--ok">Cap. 5</span>
        </div>
        <p className="small muted">
          Zere <strong>The End of the Road</strong>, o final do Capítulo 5. Os 61 cheats ficam no próprio jogo (menu
          Progresso → Cheats); use o resumo abaixo para lembrar o que abre e o que fazer antes.
        </p>
        <ul className="rows" style={{ marginTop: 10 }}>
          {postGameUnlocks.map((p) => (
            <li className="row" key={p.title}>
              <span className="dot dot--save" aria-hidden="true" />
              <div>
                <div className="row__title">{p.title}</div>
                <div className="row__desc">{p.text}</div>
              </div>
            </li>
          ))}
        </ul>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <CopyText
            text={postGameSummary}
            label="Copiar resumo do pós-jogo"
            ariaLabel="Copiar resumo do pós-jogo (61 cheats, checklist de 100% e saves)"
          />
          <a className="btn btn--sm" href="#/cem">
            Abrir checklist de 100%
          </a>
        </div>
      </section>
    </div>
  )
}
