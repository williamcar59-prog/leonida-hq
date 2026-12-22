import { useMemo, useState } from 'react'
import { CarPicker } from '../components/CarPicker'
import { MoneyInput } from '../components/MoneyInput'
import { resolveMyCars } from '../data/allCars'
import type { Car } from '../data/cars'
import { fmtUSD, garageTotals, parseDigits, planTransport } from '../lib/logic'
import { useProfile } from '../state/ProfileContext'

type SortMode = 'ordem' | 'combolsa' | 'capacidade' | 'ano' | 'nome'

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function BagIcon({ on }: { on: boolean }) {
  return (
    <span className={`bag ${on ? 'is-on' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="8" width="16" height="12" rx="2.4" />
        <path d="M9 8V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2V8M9.5 11.5v5M14.5 11.5v5" />
      </svg>
    </span>
  )
}

function CarCard({ car }: { car: Car }) {
  const { profile, setBag, setBagValue, clearBag, removeCar } = useProfile()
  const entry = profile.garage[car.id]
  const qty = Math.max(0, Math.min(car.capacity, entry?.q ?? 0))
  const value = qty > 0 ? (entry?.v ?? 0) : 0
  const has = qty > 0
  const slots = Math.max(6, car.capacity)
  const imgSrc = `${import.meta.env.BASE_URL}${car.image}`

  const handleRemove = () => {
    const msg = has
      ? `Remover ${car.name} da garagem? As ${qty} bolsa${qty > 1 ? 's' : ''} marcada${qty > 1 ? 's' : ''} nele também serão removidas.`
      : `Remover ${car.name} da sua garagem?`
    if (window.confirm(msg)) removeCar(car.id)
  }

  return (
    <article className={`car ${has ? 'has-bags' : ''}`} data-bags={car.capacity}>
      <div className="car__media">
        {!car.catalog && (
          <span className="car__idx" aria-hidden="true">
            {String(car.order).padStart(2, '0')}
          </span>
        )}
        <img src={imgSrc} alt={`${car.official}: ${car.identify}`} loading="lazy" decoding="async" />
        <span className={`badge badge--${car.capacity}`}>
          <svg className="bag-svg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <rect x="4" y="8" width="16" height="12" rx="2.4" />
            <path d="M9 8V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2V8" />
          </svg>
          {car.capacity > 0 ? `${car.capacity} malas` : 'sem porta-malas'}
        </span>
        {has && (
          <span className="haveBadge">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="8" width="16" height="12" rx="2.4" />
              <path d="M9 8V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2V8" />
            </svg>
            <span>
              Com bolsa{qty > 1 ? `s (${qty})` : ''}
              {value > 0 ? ` · ${fmtUSD(value)}` : ''}
            </span>
          </span>
        )}
      </div>
      <div className="car__body">
        <div className="car__head">
          <div>
            <h3 className="car__name">{car.name}</h3>
            <p className="car__official">{car.official}</p>
          </div>
          <span className="car__year">{car.year > 0 ? car.year : '—'}</span>
        </div>
        <ul className="tags">
          {car.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
          {car.special && !car.tags.includes('Edição especial') && <li className="tag-special">Edição especial</li>}
        </ul>
        {!car.catalog && (
          <p className="car__id">
            <strong>Como identificar:</strong> {car.identify}
          </p>
        )}
        <p className="car__real">
          <strong>{car.catalog ? 'Baseado em:' : 'Inspiração real:'}</strong> {car.real}
        </p>
        <div className="storage">
          <div className="storage__top">
            <span className="storage__label">Porta-malas</span>
            <span className={`storage__val storage__val--${car.capacity}`}>
              {car.capacity > 0 ? `${car.capacity} malas` : '0 malas'}
            </span>
          </div>
          <div className="bagrow" aria-hidden="true">
            {Array.from({ length: slots }).map((_, i) => (
              <BagIcon key={i} on={i < car.capacity} />
            ))}
          </div>
          <p className="storage__note">{car.note}</p>

          {car.capacity > 0 && (
            <div className="bagctl">
              <div className="bagctl__row">
                <span className="bagctl__lbl" id={`lbl-${car.id}`}>
                  Bolsas no porta-malas agora
                </span>
                <div className="stepper" role="group" aria-labelledby={`lbl-${car.id}`}>
                  <button
                    type="button"
                    className="stepbtn"
                    disabled={qty <= 0}
                    onClick={() => setBag(car.id, qty - 1)}
                    aria-label={`Tirar uma bolsa de ${car.name}`}
                  >
                    −
                  </button>
                  <output className="stepval" aria-live="polite">
                    {qty}
                  </output>
                  <button
                    type="button"
                    className="stepbtn"
                    disabled={qty >= car.capacity}
                    onClick={() => setBag(car.id, qty + 1)}
                    aria-label={`Adicionar uma bolsa em ${car.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
              <label className="bagctl__money">
                <span>Valor das bolsas (US$)</span>
                <MoneyInput
                  value={value}
                  disabled={!has}
                  placeholder="0"
                  ariaLabel={`Valor das bolsas em ${car.name} em dólares`}
                  onCommit={(v) => setBagValue(car.id, v)}
                />
              </label>
              <div className="bagctl__foot">
                <span>
                  Cabem <strong>{car.capacity}</strong> bolsas
                </span>
                <button
                  type="button"
                  className="linkbtn"
                  onClick={() => clearBag(car.id)}
                  disabled={!has}
                  aria-label={`Limpar as bolsas de ${car.name}`}
                >
                  Limpar
                </button>
              </div>
            </div>
          )}
          <div className="car__foot">
            <button
              type="button"
              className="linkbtn linkbtn--danger"
              onClick={handleRemove}
              aria-label={`Remover ${car.name} da garagem`}
            >
              Remover carro
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export function Garage() {
  const { profile, clearAllBags } = useProfile()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortMode>('ordem')
  const [amount, setAmount] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)

  const myCars = useMemo(() => resolveMyCars(profile.myCars), [profile.myCars])
  const totals = garageTotals(myCars, profile.garage)
  const bagsInTrunk = totals.bags
  const amountNum = parseDigits(amount, 999)
  const plan = planTransport(myCars, amountNum)

  const sorted = useMemo(() => {
    const q = normalize(query.trim())
    const list = myCars.filter((c) => {
      if (!q) return true
      return normalize([c.name, c.official, c.tags.join(' '), c.identify, c.real, c.cls ?? ''].join(' ')).includes(q)
    })
    const qtyOf = (id: string) => profile.garage[id]?.q ?? 0
    const rank = (c: Car) => (c.catalog ? 1000 : c.order)
    const byName = (a: Car, b: Car) => a.name.localeCompare(b.name, 'pt-BR')
    const copy = [...list]
    switch (sort) {
      case 'combolsa':
        copy.sort((a, b) => Number(qtyOf(b.id) > 0) - Number(qtyOf(a.id) > 0) || rank(a) - rank(b) || byName(a, b))
        break
      case 'capacidade':
        copy.sort((a, b) => b.capacity - a.capacity || rank(a) - rank(b) || byName(a, b))
        break
      case 'ano':
        copy.sort((a, b) => (a.year || 9999) - (b.year || 9999) || byName(a, b))
        break
      case 'nome':
        copy.sort(byName)
        break
      default:
        copy.sort((a, b) => rank(a) - rank(b) || byName(a, b))
    }
    return copy
  }, [myCars, profile.garage, query, sort])

  const addBtn = (
    <button type="button" className="btn btn--sm btn--brand" onClick={() => setPickerOpen(true)}>
      ＋ Adicionar carro
    </button>
  )

  return (
    <div className="stack">
      <section className={`card ${bagsInTrunk > 0 ? 'card--warn' : ''}`}>
        <div className="sec-head">
          <div>
            <p className="kicker">Minha garagem · bolsas de saque</p>
            <h1 className="h1">Painel de bolsas</h1>
          </div>
          <div className="row wrap" style={{ justifyContent: 'flex-end' }}>
            {addBtn}
            {bagsInTrunk > 0 && (
              <button
                type="button"
                className="btn btn--sm btn--danger"
                onClick={() => {
                  if (window.confirm('Limpar todas as marcações de bolsas? Isso zera quantidades e valores de todos os carros.')) {
                    clearAllBags()
                  }
                }}
              >
                Limpar bolsas
              </button>
            )}
          </div>
        </div>
        <div className="stats stats--3">
          <div className="stat stat--warn">
            <span className="stat__num">{totals.bags}</span>
            <span className="stat__lbl">bolsas guardadas nos carros (de {totals.spaces} espaços)</span>
          </div>
          <div className="stat stat--teal">
            <span className="stat__num stat__num--money">{fmtUSD(totals.value)}</span>
            <span className="stat__lbl">valor total das bolsas marcadas</span>
          </div>
          <div className="stat stat--brand">
            <span className="stat__num">{totals.carsWithBags}</span>
            <span className="stat__lbl">
              carros com bolsa agora (de {totals.carsWithTrunk} com porta-malas)
            </span>
          </div>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          Sua garagem tem <strong>{totals.totalCars}</strong> carro{totals.totalCars === 1 ? '' : 's'} — cada um com foto,
          porta-malas e controle de bolsas. Use <strong>Adicionar carro</strong> para incluir qualquer veículo do
          catálogo (os 16 originais e mais de 110 carros com capacidade de porta-malas do GTABase). O progresso fica
          salvo neste navegador.
        </p>
      </section>

      {myCars.length === 0 ? (
        <section className="card garage-empty">
          <div className="garage-empty__icon" aria-hidden="true">
            🚗
          </div>
          <h2 className="h2">Sua garagem está vazia</h2>
          <p className="small muted">
            Adicione os carros que você tem no jogo. Cada carro entra com <strong>foto</strong>, classe, ano e a{' '}
            <strong>capacidade de porta-malas</strong> já preenchida — depois é só marcar quantas bolsas de saque estão
            nele e quanto valem.
          </p>
          <div className="row wrap" style={{ marginTop: 10, justifyContent: 'center' }}>
            <button type="button" className="btn btn--brand" onClick={() => setPickerOpen(true)}>
              ＋ Adicionar meu primeiro carro
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="card">
            <h2 className="h2">Calculadora de transporte</h2>
            <p className="small muted">
              Quantas bolsas você precisa levar? O app escolhe o carro com maior porta-malas da sua garagem e soma as{' '}
              <strong>4 bolsas</strong> que Jason e Lucia carregam juntos.
            </p>
            <div className="row wrap" style={{ marginTop: 10 }}>
              <label className="field-inline">
                <span>Bolsas para transportar</span>
                <input
                  className="search"
                  style={{ maxWidth: 120 }}
                  type="text"
                  inputMode="numeric"
                  placeholder="ex.: 12"
                  aria-label="Quantidade de bolsas para transportar"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/\D+/g, '').slice(0, 3))}
                />
              </label>
            </div>
            {amountNum > 0 && plan.car && (
              <div className="callout callout--ok" style={{ marginTop: 10 }}>
                <strong>{plan.car.name}</strong> ({plan.capacity} no porta-malas + {plan.carried} na mão = {plan.perTrip}{' '}
                por viagem):{' '}
                {plan.trips === 1 ? (
                  <>
                    cabe em <strong>1 viagem</strong>. ✓
                  </>
                ) : (
                  <>
                    são <strong>{plan.trips} viagens</strong>.
                  </>
                )}
                {bagsInTrunk > 0 && (
                  <span className="small muted">
                    {' '}
                    Você já tem {bagsInTrunk} bolsa{bagsInTrunk > 1 ? 's' : ''} marcada{bagsInTrunk > 1 ? 's' : ''} no
                    porta-malas.
                  </span>
                )}
              </div>
            )}
            {amountNum > 0 && !plan.car && (
              <p className="small muted" style={{ marginTop: 10 }}>
                Nenhum carro da sua garagem tem porta-malas — adicione um carro com capacidade (ou moto) para transportar
                bolsas.
              </p>
            )}
          </section>

          <div className="toolbar">
            <input
              className="search"
              type="search"
              placeholder="Buscar na minha garagem (nome, marca, categoria)…"
              aria-label="Buscar carro"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <label className="field-inline">
              <span>Ordenar</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)} aria-label="Ordenar carros">
                <option value="ordem">Ordem da lista</option>
                <option value="combolsa">Com bolsa primeiro</option>
                <option value="capacidade">Mais porta-malas</option>
                <option value="ano">Mais antigo primeiro</option>
                <option value="nome">Nome (A–Z)</option>
              </select>
            </label>
          </div>

          {sorted.length === 0 ? (
            <section className="card">
              <p className="muted">Nenhum carro da sua garagem encontrado para “{query}”.</p>
              <div className="row wrap" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn--sm" onClick={() => setQuery('')}>
                  Limpar busca
                </button>
                {addBtn}
              </div>
            </section>
          ) : (
            <div className="garage-grid">
              {sorted.map((car) => (
                <CarCard car={car} key={car.id} />
              ))}
            </div>
          )}
        </>
      )}

      <section className="card">
        <h2 className="h2">Legenda</h2>
        <p className="small muted">
          <strong>Com bolsa</strong> = o carro está com bolsas no porta-malas (cartão em destaque e selo na foto).{' '}
          <strong>Sem porta-malas</strong> = motos, hypercarros sem compartimento e o Dominator Buggy. Para guardar loot,
          priorize <strong>carros com 10 malas</strong> (Speedo, Burrito, Boxville, Rumpo, Journey…), depois os de{' '}
          <strong>6</strong> (Contender, Kamacho, Hellion…) e os de <strong>4</strong>. O número de “malas” é o campo{' '}
          <strong>Storage</strong> do veículo. Fotos © Rockstar Games (via GTABase, GTA Wiki e gta6-life); capacidades do
          catálogo extra conforme o GTABase.
        </p>
      </section>

      {pickerOpen && <CarPicker onClose={() => setPickerOpen(false)} />}
    </div>
  )
}
