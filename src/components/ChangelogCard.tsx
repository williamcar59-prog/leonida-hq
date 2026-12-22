import { CHANGELOG, CURRENT_RELEASE } from '../data/changelog'
import { useProfile } from '../state/ProfileContext'

/**
 * “Novidades desta versão”: aparece aberto no Início enquanto a pessoa não marca a
 * versão atual como vista (campo seenVersion do perfil). Depois vira um bloco recolhido
 * com o histórico de versões.
 */
export function ChangelogCard() {
  const { profile, setSeenVersion } = useProfile()
  const unseen = profile.seenVersion !== CURRENT_RELEASE.version
  const older = CHANGELOG.slice(1)

  if (!unseen) {
    return (
      <section className="card changelog" id="novidades" aria-label="Novidades desta versão">
        <details className="changelog__details">
          <summary>
            <span className="kicker">Novidades</span>{' '}
            <strong>
              v{CURRENT_RELEASE.version} — {CURRENT_RELEASE.title}
            </strong>{' '}
            <span className="pill pill--muted">visto ✓</span>
          </summary>
          <div className="changelog__body">
            <ReleaseBody version={CURRENT_RELEASE.version} date={CURRENT_RELEASE.date} items={CURRENT_RELEASE.items} />
            {older.length > 0 && (
              <details className="changelog__old">
                <summary>Versões anteriores ({older.length})</summary>
                <div className="changelog__body">
                  {older.map((r) => (
                    <ReleaseBody key={r.version} version={r.version} date={r.date} title={r.title} items={r.items} />
                  ))}
                </div>
              </details>
            )}
          </div>
        </details>
      </section>
    )
  }

  return (
    <section className="card card--ok changelog changelog--new" id="novidades" aria-label="Novidades desta versão">
      <div className="sec-head">
        <div>
          <p className="kicker">Novidades desta versão</p>
          <h2 className="h2">
            v{CURRENT_RELEASE.version} · {CURRENT_RELEASE.title}
          </h2>
        </div>
        <span className="pill pill--ok">Novo</span>
      </div>
      <ReleaseBody version={CURRENT_RELEASE.version} date={CURRENT_RELEASE.date} items={CURRENT_RELEASE.items} />
      {older.length > 0 && (
        <details className="changelog__old">
          <summary>Versões anteriores ({older.length})</summary>
          <div className="changelog__body">
            {older.map((r) => (
              <ReleaseBody key={r.version} version={r.version} date={r.date} title={r.title} items={r.items} />
            ))}
          </div>
        </details>
      )}
      <div className="row wrap" style={{ marginTop: 10 }}>
        <button
          type="button"
          className="btn btn--sm btn--brand"
          onClick={() => setSeenVersion(CURRENT_RELEASE.version)}
        >
          Entendi — marcar como visto ✓
        </button>
      </div>
    </section>
  )
}

function ReleaseBody({
  version,
  date,
  title,
  items,
}: {
  version: string
  date: string
  title?: string
  items: string[]
}) {
  return (
    <div className="changelog__release">
      <p className="small muted">
        <strong>v{version}</strong> · {date}
        {title ? ` — ${title}` : ''}
      </p>
      <ul className="tips">
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  )
}
