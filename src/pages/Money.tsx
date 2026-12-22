import { MoneyInput } from '../components/MoneyInput'
import { RESERVE_TARGET, SAVINGS_TARGET, fmtUSD, moneyStats } from '../lib/logic'
import { useProfile } from '../state/ProfileContext'

export function Money() {
  const { profile, setMoney } = useProfile()
  const { money } = profile
  const stats = moneyStats(money)

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">BuckMe · Family Savings</p>
            <h1 className="h1">Dinheiro &amp; rumo ao melhor final</h1>
          </div>
          <span className={`pill ${stats.savingsOk ? 'pill--ok' : 'pill--warn'}`}>
            {stats.savingsOk ? 'Meta batida ✓' : `${stats.pct}%`}
          </span>
        </div>
        <p className="small muted">
          O melhor final pede <strong>{fmtUSD(SAVINGS_TARGET)}</strong> depositados na poupança da família. Dinheiro
          na carteira ou na conta corrente não conta — e a conta corrente congela quando o Capítulo 5 começa.
        </p>

        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={SAVINGS_TARGET} aria-valuenow={Math.min(money.savings, SAVINGS_TARGET)}>
          <div className="progress__fill" style={{ width: `${stats.pct}%` }} />
        </div>
        <div className="row wrap" style={{ marginTop: 8, justifyContent: 'space-between' }}>
          <span className="small">
            <strong>{fmtUSD(money.savings)}</strong> de {fmtUSD(SAVINGS_TARGET)}
          </span>
          <span className="small muted">
            {stats.savingsOk ? 'Falta nada 🎉' : `Faltam ${fmtUSD(stats.missing)}`}
          </span>
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Meu dinheiro</h2>
        <div className="money-grid">
          <label className="field">
            <span>Em espécie (na carteira)</span>
            <MoneyInput
              value={money.cash}
              onCommit={(v) => setMoney({ cash: v })}
              ariaLabel="Dinheiro em espécie"
              prefix
            />
            <em className="hint">Cuidado ao morrer ou ser preso carregando.</em>
          </label>
          <label className="field">
            <span>Conta corrente (BuckMe)</span>
            <MoneyInput
              value={money.checking}
              onCommit={(v) => setMoney({ checking: v })}
              ariaLabel="Saldo da conta corrente"
              prefix
            />
            <em className="hint">Congela no início do Capítulo 5 — deposite na poupança antes de Sunset.</em>
          </label>
          <label className="field">
            <span>Family Savings (poupança) ⭐</span>
            <MoneyInput
              value={money.savings}
              onCommit={(v) => setMoney({ savings: v })}
              ariaLabel="Saldo do Family Savings"
              prefix
            />
            <em className="hint">É este número que precisa chegar a {fmtUSD(SAVINGS_TARGET)}.</em>
          </label>
        </div>

        <div className="stats stats--3" style={{ marginTop: 14 }}>
          <div className="stat stat--teal">
            <span className="stat__num stat__num--money">{fmtUSD(stats.total)}</span>
            <span className="stat__lbl">patrimônio total (espécie + conta + poupança)</span>
          </div>
          <div className="stat stat--purple">
            <span className="stat__num stat__num--money">{fmtUSD(money.savings)}</span>
            <span className="stat__lbl">na Family Savings</span>
          </div>
          <div className="stat stat--brand">
            <span className="stat__num stat__num--money">{fmtUSD(Math.max(0, money.savings - SAVINGS_TARGET))}</span>
            <span className="stat__lbl">acima da meta (se houver)</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Taxas e reservas</h2>
        <ul className="checklist">
          <li>
            <label className="check-row">
              <input
                type="checkbox"
                checked={money.fee75Paid}
                onChange={(e) => setMoney({ fee75Paid: e.target.checked })}
              />
              <span>
                <strong>Taxa do Abe no Cap. 4 paga — US$ 75.000</strong>
                <em>Pay Abe\'s Fee, pelo BuckMe, após Party Hard. Não conta para os US$ 2 milhões.</em>
              </span>
            </label>
          </li>
          <li>
            <label className="check-row">
              <input
                type="checkbox"
                checked={money.reserve150}
                onChange={(e) => setMoney({ reserve150: e.target.checked })}
              />
              <span>
                <strong>Reserva de {fmtUSD(RESERVE_TARGET)} separada para o Cap. 5</strong>
                <em>Taxa jurídica do Abe no Capítulo 5 — também não conta para os US$ 2 milhões.</em>
              </span>
            </label>
          </li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h2">Como encher a poupança</h2>
        <ul className="tips">
          <li>
            <strong>Cofres de banco:</strong> após VCIA Takedown, comece <em>That\'s Where the Money Is…</em> no
            Café Orquídea (Ocean Beach). São 8 cofres pagando ≈ US$ 65 mil a 205 mil cada — a forma mais rápida de
            chegar aos US$ 2 milhões.
          </li>
          <li>
            <strong>Bolsa de saque:</strong> drogas → Tyrone (La Perle); joias e notas marcadas → Yasmani (Little
            Cuba). Veja a aba Loot.
          </li>
          <li>
            <strong>Carros da Wish List (Randy):</strong> uma das melhores fontes de renda do capítulo (Furia ≈ US$
            20 mil, Thrax ≈ US$ 31,5 mil, etc.).
          </li>
          <li>
            <strong>Regra de ouro:</strong> deposite na Family Savings antes de Sunset — a conta corrente congela
            no início do Capítulo 5 e dinheiro em espécie pode ser perdido.
          </li>
        </ul>
      </section>
    </div>
  )
}
