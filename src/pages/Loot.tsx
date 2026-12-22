import { cars, carsById } from '../data/cars'
import { fences, lootTips } from '../data/fences'
import { fmtUSD, garageTotals } from '../lib/logic'
import { useProfile } from '../state/ProfileContext'

export function Loot() {
  const { profile } = useProfile()
  const totals = garageTotals(cars, profile.garage)
  const withBags = cars
    .map((c) => ({ car: c, entry: profile.garage[c.id] }))
    .filter((x) => x.entry && x.entry.q > 0 && (carsById[x.car.id]?.capacity ?? 0) > 0)

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Bolsas de saque</p>
            <h1 className="h1">Loot &amp; receptadores</h1>
          </div>
          <a className="btn btn--sm" href="#/garagem">
            Abrir garagem →
          </a>
        </div>
        <p className="small muted">
          A bolsa de saque (droga, joia e nota marcada) só vira dinheiro quando o receptador compra. Veja onde
          está cada bolsa e para quem vender cada tipo.
        </p>
        <div className="stats stats--3" style={{ marginTop: 12 }}>
          <div className="stat stat--warn">
            <span className="stat__num">{totals.bags}</span>
            <span className="stat__lbl">bolsas nos porta-malas</span>
          </div>
          <div className="stat stat--teal">
            <span className="stat__num stat__num--money">{fmtUSD(totals.value)}</span>
            <span className="stat__lbl">valor total marcado</span>
          </div>
          <div className="stat stat--brand">
            <span className="stat__num">{totals.carsWithBags}</span>
            <span className="stat__lbl">carros com bolsa</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Onde estão as bolsas agora</h2>
        {withBags.length === 0 ? (
          <p className="muted small">
            Nenhuma bolsa marcada. Vá até a <a href="#/garagem">Garagem</a> e use o + nos carros que estão com bolsa.
          </p>
        ) : (
          <ul className="rows">
            {withBags.map(({ car, entry }) => (
              <li className="row" key={car.id}>
                <span className="dot dot--bags" aria-hidden="true" />
                <div>
                  <div className="row__title">
                    {car.name}{' '}
                    <span className="small muted">
                      ({car.capacity > 0 ? `${entry!.q}/${car.capacity} bolsas` : 'sem porta-malas'})
                    </span>
                  </div>
                  <div className="row__desc">
                    {entry!.v > 0 ? (
                      <>
                        Valor: <strong>{fmtUSD(entry!.v)}</strong>
                      </>
                    ) : (
                      'Valor ainda não informado — edite na Garagem.'
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="small muted" style={{ marginTop: 10 }}>
          Lembrete: cada personagem carrega até 2 bolsas (4 com Jason e Lucia juntos). Bolsas em carro registrado
          ficam seguras na garagem, mas podem se perder se o carro for apreendido ou destruído.
        </p>
      </section>

      <section className="card">
        <h2 className="h2">Para quem vender</h2>
        <div className="fence-grid">
          {fences.map((f) => (
            <div className={`fence fence--${f.tone}`} key={f.name}>
              <div className="fence__head">
                <strong>{f.name}</strong>
                <span className="pill pill--muted">{f.where}</span>
              </div>
              <div className="fence__best">{f.bestFor}</div>
              <p className="small muted" style={{ margin: 0 }}>
                {f.note}
              </p>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          <strong>Bolsa mista?</strong> Não dá para separar droga, joia e nota dentro da mesma bolsa — a bolsa é
          vendida inteira. Compare a oferta de cada receptador (passe o cursor no ícone verde no mapa ou veja na
          caixa de receptador da garagem) e venda para quem pagar mais no total.
        </p>
      </section>

      <section className="card">
        <h2 className="h2">Dicas de loot</h2>
        <ul className="tips">
          {lootTips.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
