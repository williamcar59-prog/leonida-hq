import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { allCars, allCarsById, pickerCars, presetIds, resolveMyCars } from '../src/data/allCars'
import { catalogCars } from '../src/data/catalog'
import { cars } from '../src/data/cars'
import { safeCodes, keyUnlocks, missablesByChapter } from '../src/data/extras'
import { MAP_CAT_META, MAP_CAT_ORDER, MAP_QUICK_PICKS } from '../src/data/mapMeta'
import { missions } from '../src/data/missions'
import { MAP_ATLAS, PLACES, PLACE_CATEGORIES, placeToAtlas } from '../src/data/places'
import {
  countRoadmapSteps,
  firstOpenRoadmapStep,
  phasesOfChapter,
  roadmapChapters,
  roadmapPhases,
  roadmapSteps,
  stepsOfChapter,
  totalRoadmapSteps,
} from '../src/data/roadmap'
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

const publicDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public')

describe('roteiro completo (Capítulos 1 a 5)', () => {
  it('tem os 5 capítulos com passos e fases próprias', () => {
    expect(roadmapChapters.map((c) => c.n)).toEqual([1, 2, 3, 4, 5])
    expect(totalRoadmapSteps).toBeGreaterThan(130)
    expect(roadmapPhases.length).toBeGreaterThan(15)
    for (const ch of roadmapChapters) {
      const list = stepsOfChapter(ch.n)
      const ph = phasesOfChapter(ch.n)
      expect(list.length, `cap ${ch.n} sem passos`).toBeGreaterThan(10)
      expect(ph.length, `cap ${ch.n} sem fases`).toBeGreaterThan(1)
      expect(ch.title.length).toBeGreaterThan(3)
      expect(ch.warning.text.length).toBeGreaterThan(20)
      expect(ch.mustKnow.length).toBeGreaterThanOrEqual(4)
    }
  })

  it('mantém chaves únicas e a compatibilidade do Capítulo 4 (1..43)', () => {
    const keys = roadmapSteps.map((s) => s.key)
    expect(new Set(keys).size).toBe(keys.length)
    const ch4 = stepsOfChapter(4)
    expect(ch4).toHaveLength(43)
    expect(ch4.map((s) => s.key)).toEqual(Array.from({ length: 43 }, (_, i) => String(i + 1)))
    expect(roadmapSteps.filter((s) => s.chapter !== 4).every((s) => /^c[1235]-\d+$/.test(s.key))).toBe(true)
  })

  it('cada passo referencia uma fase existente do mesmo capítulo e numera 1..N', () => {
    for (const ch of roadmapChapters) {
      const list = stepsOfChapter(ch.n)
      const phaseIds = new Set(phasesOfChapter(ch.n).map((p) => p.id))
      expect(list.map((s) => s.n)).toEqual(list.map((_, i) => i + 1))
      for (const s of list) {
        expect(phaseIds.has(s.phase), `fase ${s.phase} de ${s.key}`).toBe(true)
        expect(s.title.length).toBeGreaterThan(2)
        expect(s.detail.length).toBeGreaterThan(5)
      }
    }
    const allPhaseIds = new Set(roadmapPhases.map((p) => p.id))
    expect(roadmapSteps.every((s) => allPhaseIds.has(s.phase))).toBe(true)
  })

  it('inclui as missões principais dos outros capítulos', () => {
    const titles = roadmapSteps.map((s) => s.title)
    for (const name of [
      'Gone Fishing',
      'Tourist Trap',
      'Discharge Time',
      'Moses',
      'Daily Driver',
      'Coffee Break',
      'Checking Out',
      'Welcome to Vice City',
      'Meet the Heders',
      "Clonin' Keys, Makin' GS",
      'The Missing Link',
      'The Cartel Heist',
      'Bird in the Hand',
      'Taking Liberties',
      'Honest Abe',
      'The End of the Road',
    ]) {
      expect(titles, name).toContain(name)
    }
  })

  it('perfil do autor já fechou 1–3 e está no passo 1 do Cap. 4; perfil limpo começa no Cap. 1', () => {
    const author = makeAuthorProfile()
    for (const n of [1, 2, 3]) {
      const ct = countRoadmapSteps(stepsOfChapter(n), author.steps)
      expect(ct.done).toBe(ct.total)
    }
    expect(countRoadmapSteps(stepsOfChapter(4), author.steps).done).toBe(0)
    const nextAuthor = firstOpenRoadmapStep(author.steps)
    expect(nextAuthor?.chapter).toBe(4)
    expect(nextAuthor?.n).toBe(1)

    const clean = makeCleanProfile()
    expect(clean.steps).toEqual({})
    const nextClean = firstOpenRoadmapStep(clean.steps)
    expect(nextClean?.chapter).toBe(1)
    expect(nextClean?.key).toBe('c1-1')
    expect(nextClean?.title).toBe('Gone Fishing')
  })

  it('conta passos do roteiro e retorna null quando tudo está feito', () => {
    const none = countRoadmapSteps(roadmapSteps, {})
    expect(none).toEqual({ done: 0, total: totalRoadmapSteps, pct: 0 })
    const all = Object.fromEntries(roadmapSteps.map((s) => [s.key, true]))
    expect(countRoadmapSteps(roadmapSteps, all).pct).toBe(100)
    expect(firstOpenRoadmapStep(all)).toBeNull()
  })
})

describe('catálogo de carros e minha garagem', () => {
  it('preserva os 16 originais e adiciona mais de 100 carros do catálogo', () => {
    expect(cars).toHaveLength(16)
    expect(presetIds).toHaveLength(16)
    expect(catalogCars.length).toBeGreaterThanOrEqual(110)
    expect(allCars).toHaveLength(16 + catalogCars.length)
    expect(pickerCars).toHaveLength(allCars.length)
    expect(new Set(allCars.map((c) => c.id)).size).toBe(allCars.length)
    expect(Object.keys(allCarsById)).toHaveLength(allCars.length)
  })

  it('todo carro do catálogo tem foto local, capacidade válida e dados preenchidos', () => {
    let withTrunk = 0
    for (const c of catalogCars) {
      expect(c.id.startsWith('cat-'), c.id).toBe(true)
      expect(c.catalog).toBe(true)
      expect([0, 2, 4, 6, 10], `${c.id} cap ${c.capacity}`).toContain(c.capacity)
      if (c.capacity > 0) withTrunk++
      expect(c.name.length, c.id).toBeGreaterThan(1)
      expect(c.official.length, c.id).toBeGreaterThan(1)
      expect(c.real.length, c.id).toBeGreaterThan(3)
      expect(c.tags.length, c.id).toBeGreaterThanOrEqual(2)
      expect(c.note.length, c.id).toBeGreaterThan(10)
      expect(existsSync(resolve(publicDir, c.image)), c.image).toBe(true)
      expect(c.id).not.toBe('cat-furia')
      expect(c.id).not.toBe('cat-contender')
    }
    expect(withTrunk).toBeGreaterThan(80)
  })

  it('resolve os carros da garagem ignorando ids desconhecidos e duplicados', () => {
    const resolved = resolveMyCars(['cat-hellion', 'speedo', 'nao-existe', 'cat-hellion', 'cat-burrito'])
    expect(resolved.map((c) => c.id)).toEqual(['cat-hellion', 'speedo', 'cat-burrito'])
    expect(resolveMyCars([])).toEqual([])
  })

  it('soma bolsas e transporte usando os carros escolhidos', () => {
    const my = resolveMyCars(['speedo', 'cat-burrito', 'cat-hellion', 'cat-buccaneer'])
    const t = garageTotals(my, {
      speedo: { q: 10, v: 500_000 },
      'cat-burrito': { q: 10, v: 100_000 },
      'cat-hellion': { q: 3, v: 60_000 },
    })
    expect(t.totalCars).toBe(4)
    expect(t.carsWithTrunk).toBe(4)
    expect(t.spaces).toBe(10 + 10 + 6 + 2)
    expect(t.bags).toBe(23)
    expect(t.value).toBe(660_000)
    expect(planTransport(my, 14).perTrip).toBe(14)
    expect(planTransport(my, 15).trips).toBe(2)
  })

  it('perfil do autor tem os 16 carros; perfil limpo começa com a garagem vazia', () => {
    const author = makeAuthorProfile()
    expect(author.myCars).toEqual(presetIds)
    expect(garageTotals(resolveMyCars(author.myCars), author.garage).bags).toBe(20)

    const clean = makeCleanProfile()
    expect(clean.myCars).toEqual([])
    expect(clean.garage).toEqual({})
    expect(clean.mapFound).toEqual([])
  })

  it('valida myCars e mapFound no import/backup e mantém compatibilidade com perfis antigos', () => {
    const legacy = validateProfile({ version: 1, origin: 'proprio', garage: {}, missions: {} })
    expect(legacy?.myCars).toEqual(presetIds)
    expect(legacy?.mapFound).toEqual([])

    const custom = validateProfile({
      version: 1,
      origin: 'proprio',
      myCars: ['cat-hellion', 'cat-hellion', 'nao-existe', 42, 'speedo'],
      mapFound: ['L16', 'L16', '', 7, 'x'.repeat(40), 'L524'],
    })
    expect(custom?.myCars).toEqual(['cat-hellion', 'speedo'])
    expect(custom?.mapFound).toEqual(['L16', 'L524'])

    const author = makeAuthorProfile()
    author.myCars = ['speedo', 'cat-buccaneer']
    author.mapFound = ['L16', 'L304']
    const round = parseProfileJson(JSON.stringify(author))
    expect(round?.myCars).toEqual(['speedo', 'cat-buccaneer'])
    expect(round?.mapFound).toEqual(['L16', 'L304'])
    expect(round?.steps).toEqual(author.steps)
  })
})

describe('mapa interativo', () => {
  it('tem os 981 lugares com categorias válidas e ids únicos', () => {
    expect(PLACES).toHaveLength(981)
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(981)
    for (const c of PLACE_CATEGORIES) {
      expect(MAP_CAT_META[c]).toBeDefined()
      expect(MAP_CAT_ORDER).toContain(c)
    }
    expect(MAP_CAT_ORDER).toHaveLength(PLACE_CATEGORIES.length)
    expect(PLACES.every((p) => MAP_CAT_ORDER.includes(p.c))).toBe(true)
    expect(PLACES.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.n.length > 0)).toBe(true)
  })

  it('converte coordenadas do jogo para o atlas e tem a imagem do mapa', () => {
    expect(placeToAtlas(MAP_ATLAS.minX, MAP_ATLAS.maxY)).toEqual({ u: 0, v: 0 })
    expect(placeToAtlas(MAP_ATLAS.maxX, MAP_ATLAS.minY)).toEqual({ u: MAP_ATLAS.width, v: MAP_ATLAS.height })
    const y = placeToAtlas(1958.1, 1590.8) // Y Vice City (Ocean Beach)
    expect(y.u).toBeGreaterThan(940)
    expect(y.u).toBeLessThan(1050)
    expect(y.v).toBeGreaterThan(570)
    expect(y.v).toBeLessThan(670)
    expect(existsSync(resolve(publicDir, 'mapa', 'leonida-atlas.webp'))).toBe(true)
  })

  it('atalhos do guia existem no mapa', () => {
    const ids = new Set(PLACES.map((p) => p.id))
    expect(MAP_QUICK_PICKS.length).toBeGreaterThanOrEqual(5)
    for (const q of MAP_QUICK_PICKS) expect(ids.has(q.id), q.label).toBe(true)
  })
})

describe('extras (cofres, perdíveis e desbloqueios)', () => {
  it('lista códigos de cofre e senhas dos capítulos 1 a 4', () => {
    expect(safeCodes.length).toBeGreaterThanOrEqual(12)
    const codes = safeCodes.map((s) => s.code)
    for (const c of ['0420', '7700', '6823', '6969', '0300', '3718', '92665', 'Muffins – Queen – 15']) {
      expect(codes, c).toContain(c)
    }
    expect(codes.filter((c) => c === '3718')).toHaveLength(1)
  })

  it('cobre os 5 capítulos nos perdíveis e tem desbloqueios-chave', () => {
    expect(missablesByChapter.map((g) => g.chapter)).toEqual(['Cap. 1', 'Cap. 2', 'Cap. 3', 'Cap. 4', 'Cap. 5'])
    expect(missablesByChapter.every((g) => g.items.length > 0)).toBe(true)
    const unlocks = keyUnlocks.map((u) => `${u.mission} ${u.unlock}`).join(' | ')
    for (const k of ['Slim Jim', 'Coffee Break', '8 garagens', 'Cut-Off Tool', 'Snap Gun', 'Car Key Cloner']) {
      expect(unlocks, k).toContain(k)
    }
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
