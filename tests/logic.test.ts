import { describe, expect, it } from 'vitest'
import { cars } from '../src/data/cars'
import { missions } from '../src/data/missions'
import { makeAuthorProfile, makeCleanProfile, seedGarage } from '../src/data/seed'
import { steps, totalSteps } from '../src/data/steps'
import {
  SAVINGS_TARGET,
  countSteps,
  cycleMissed,
  cycleMission,
  endingReadiness,
  firstOpenStep,
  fmtUSD,
  garageTotals,
  missionCounts,
  moneyStats,
  parseDigits,
  parseProfileJson,
  planTransport,
  validateProfile,
} from '../src/lib/logic'

describe('números', () => {
  it('formata dólares em pt-BR', () => {
    expect(fmtUSD(0)).toBe('US$ 0')
    expect(fmtUSD(758000)).toBe('US$ 758.000')
    expect(fmtUSD(3793200)).toBe('US$ 3.793.200')
    expect(fmtUSD(-500)).toBe('-US$ 500')
  })

  it('extrai só dígitos e limita', () => {
    expect(parseDigits('US$ 12.345')).toBe(12345)
    expect(parseDigits('')).toBe(0)
    expect(parseDigits('abc')).toBe(0)
    expect(parseDigits('999999999999')).toBe(999999999)
  })
})

describe('garagem', () => {
  it('soma as bolsas e valores recuperados do save do autor', () => {
    const t = garageTotals(cars, seedGarage)
    expect(t.bags).toBe(20)
    expect(t.value).toBe(3_793_200)
    expect(t.carsWithBags).toBe(4)
    expect(t.carsWithTrunk).toBe(13)
    expect(t.spaces).toBe(46)
    expect(t.totalCars).toBe(16)
  })

  it('limita pela capacidade e ignora carros sem porta-malas', () => {
    const t = garageTotals(cars, {
      speedo: { q: 99, v: 1_000 },
      emerus: { q: 2, v: 50 },
      'dominator-buggy-1967': { q: 2, v: 10 },
    })
    expect(t.bags).toBe(10)
    expect(t.value).toBe(1_000)
    expect(t.carsWithBags).toBe(1)
  })

  it('ignora valores quando a quantidade é zero', () => {
    const t = garageTotals(cars, { contender: { q: 0, v: 500_000 } })
    expect(t.bags).toBe(0)
    expect(t.value).toBe(0)
    expect(t.carsWithBags).toBe(0)
  })

  it('planeja o transporte com o maior porta-malas + 4 na mão', () => {
    const p14 = planTransport(cars, 14)
    expect(p14.car?.id).toBe('speedo')
    expect(p14.perTrip).toBe(14)
    expect(p14.trips).toBe(1)
    expect(p14.fitsOneTrip).toBe(true)

    const p15 = planTransport(cars, 15)
    expect(p15.trips).toBe(2)
    expect(p15.fitsOneTrip).toBe(false)

    const p0 = planTransport(cars, 0)
    expect(p0.trips).toBe(0)
  })
})

describe('roteiro', () => {
  it('tem 43 passos em 6 fases', () => {
    expect(steps).toHaveLength(43)
    expect(totalSteps).toBe(43)
    expect(new Set(steps.map((s) => s.n)).size).toBe(43)
    expect(new Set(steps.map((s) => s.phase))).toEqual(new Set([1, 2, 3, 4, 5, 6]))
  })

  it('conta passos e acha o próximo pendente', () => {
    expect(countSteps(totalSteps, {})).toEqual({ done: 0, total: 43, pct: 0 })
    expect(firstOpenStep(totalSteps, {})).toBe(1)
    expect(firstOpenStep(totalSteps, { 1: true, 2: true })).toBe(3)
    expect(countSteps(totalSteps, { 1: true, 2: true, 3: true }).done).toBe(3)
  })
})

describe('missões e perdíveis', () => {
  it('conta status e cicla missões', () => {
    const counts = missionCounts({ a: 'done', b: 'open', c: 'comprado' as never })
    expect(counts.done).toBe(1)
    expect(counts.open).toBe(1)
    expect(cycleMission('locked')).toBe('open')
    expect(cycleMission('open')).toBe('done')
    expect(cycleMission('done')).toBe('locked')
    expect(cycleMission('lost')).toBe('open')
  })

  it('cicla perdíveis', () => {
    expect(cycleMissed('pending')).toBe('done')
    expect(cycleMissed('done')).toBe('lost')
    expect(cycleMissed('lost')).toBe('pending')
  })

  it('perfil do autor marca o que já foi feito', () => {
    const p = makeAuthorProfile()
    expect(p.missions['party-hard']).toBe('open')
    expect(p.missions['shayna']).toBe('done')
    expect(p.missions['collect-felipes-gift']).toBe('lost')
    expect(p.missed['shayna']).toBe('done')
    expect(p.missed['lmg-6']).toBe('pending')
    expect(missions.find((m) => m.id === 'shayna')?.kind).toBe('optional')
  })

  it('perfil limpo começa zerado', () => {
    const p = makeCleanProfile()
    expect(p.origin).toBe('proprio')
    expect(Object.keys(p.garage)).toHaveLength(0)
    expect(p.missions['ocean-beach']).toBe('open')
    expect(p.missions['party-hard']).toBe('locked')
  })
})

describe('dinheiro e final', () => {
  it('calcula progresso dos US$ 2 milhões', () => {
    const s = moneyStats({ cash: 50_000, checking: 100_000, savings: 500_000, fee75Paid: true, reserve150: false })
    expect(s.total).toBe(650_000)
    expect(s.pct).toBe(25)
    expect(s.missing).toBe(SAVINGS_TARGET - 500_000)
    expect(s.savingsOk).toBe(false)
    expect(s.reserveOk).toBe(false)
  })

  it('exige savings, relação 4 e perfis aprovados para o melhor final', () => {
    const p = makeCleanProfile()
    expect(endingReadiness(p).ready).toBe(false)

    p.money.savings = 2_000_000
    expect(endingReadiness(p).savingsOk).toBe(true)
    expect(endingReadiness(p).ready).toBe(false)

    p.relationship.level = 4
    p.relationship.jasonProfile = 'Hardened'
    p.relationship.luciaProfile = 'Professional'
    const r = endingReadiness(p)
    expect(r.relationshipOk).toBe(true)
    expect(r.profilesOk).toBe(true)
    expect(r.ready).toBe(true)

    p.relationship.jasonProfile = 'Psycho'
    expect(endingReadiness(p).ready).toBe(false)
  })
})

describe('backup / validação', () => {
  it('rejeita lixo e aceita o perfil do autor', () => {
    expect(validateProfile(null)).toBeNull()
    expect(validateProfile({ version: 2 })).toBeNull()
    expect(parseProfileJson('não é json')).toBeNull()
    const p = makeAuthorProfile()
    const round = parseProfileJson(JSON.stringify(p))
    expect(round).not.toBeNull()
    expect(round?.garage).toEqual(p.garage)
    expect(round?.missions).toEqual(p.missions)
  })

  it('saneia campos inválidos no import', () => {
    const dirty = validateProfile({
      version: 1,
      origin: 'hacker',
      steps: { 1: true, 2: 'sim', 3: false },
      garage: { speedo: { q: 999, v: 'abc' }, contender: { q: -3, v: 10 } },
      missions: { 'party-hard': 'done', x: 'voando' },
      money: { cash: -50, checking: '10', savings: 2_000_000, fee75Paid: 'yes' },
      relationship: { level: 99, jasonProfile: 'Professional', luciaProfile: 'Psicopata' },
      saves: [{ slot: 'Slot 1', note: 'ok' }, { slot: '' }],
    })
    expect(dirty).not.toBeNull()
    expect(dirty?.origin).toBe('proprio')
    expect(dirty?.steps).toEqual({ 1: true })
    expect(dirty?.garage.speedo).toEqual({ q: 10, v: 0 })
    expect(dirty?.garage.contender).toBeUndefined()
    expect(dirty?.money.fee75Paid).toBe(false)
    expect(dirty?.relationship.level).toBe(4)
    expect(dirty?.relationship.luciaProfile).toBe('Professional')
    expect(dirty?.saves).toHaveLength(1)
  })
})
