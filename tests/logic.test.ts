import { existsSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { allCars, allCarsById, pickerCars, presetIds, resolveMyCars } from '../src/data/allCars'
import { catalogCars } from '../src/data/catalog'
import { cars } from '../src/data/cars'
import {
  CHALLENGE_ALL_REWARD,
  CHALLENGE_BY_ID,
  CHALLENGE_CATEGORIES,
  CHALLENGE_FOR_100,
  CHALLENGE_FOR_TROPHY,
  CHALLENGE_MILESTONES,
  CHALLENGE_SOURCE_NOTE,
  CHALLENGE_STATS,
  CHALLENGE_TOTAL,
  CHALLENGES,
  challengeCategory,
} from '../src/data/challenges'
import { CHALLENGE_CATEGORY_IDS, CHALLENGE_IDS, isChallengeId } from '../src/data/challengesMeta'
import { CHANGELOG, CURRENT_RELEASE } from '../src/data/changelog'
import { tabFromHash, TABS } from '../src/tabs'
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
} from '../src/data/extras'
import { choiceSummary, isChoiceId, isChoiceSide, STORY_CHOICES } from '../src/data/choices'
import {
  MAP_ALL_ICON,
  MAP_CAR_ICON,
  MAP_CAT_ICONS,
  MAP_CAT_META,
  MAP_CAT_ORDER,
  MAP_HIDE_ICON,
  MAP_QUICK_PICKS,
  MAP_SERVICE_COLORS,
  MAP_SERVICE_FILTERS,
  MAP_SERVICE_ICONS,
  placeService,
  placeVisual,
} from '../src/data/mapMeta'
import { allMissables } from '../src/data/missables'
import { MISSION_NAMES_PT, missionNamePt, missionPt } from '../src/data/missionNames'
import { allMissions, missions } from '../src/data/missions'
import {
  checks100,
  checklistProgress,
  clampCounter,
  counterTarget,
  counters100,
  isCheckId,
  isCounterId,
} from '../src/data/progress100'
import { RANDY_CARS, isRandyCarId, randyAfter, randyById, randyRules } from '../src/data/randy'
import { missionTips } from '../src/data/missionTips'
import { normalizarEscala, ESCALA_MAX, ESCALA_MIN, ESCALA_PADRAO } from '../src/lib/escala'
import {
  HUNT_ANIMALS,
  HUNT_MAP_SPOTS,
  HUNT_ROUTE,
  HUNT_ROUTE_POS,
  HUNT_ROUTE_STOP,
  HUNT_SPOT_BY_ID,
  HUNT_ZONE_RADIUS,
  LEGENDARY_ANIMALS,
  MAP_HUNT_ICON,
  TARGET_DECKS,
  isHuntDone,
  isHuntId,
  linkedHuntIds,
} from '../src/data/hunts'
import {
  HUNT_ANIMAL_DECK,
  HUNT_ANIMAL_IDS,
  HUNT_DECK_ANIMALS,
  LEGENDARY_BY_DECK,
  isHuntAnimalId,
} from '../src/data/huntsMeta'
import {
  FAUNA,
  FAUNA_ANIMALS,
  FAUNA_BY_ID,
  FAUNA_CATEGORIES,
  FAUNA_COUNTS,
  FAUNA_FISH,
  FAUNA_SPOTS,
  FAUNA_SPOT_BY_ID,
  faunaAtSpot,
  lureLabel,
} from '../src/data/fauna'
import {
  FAUNA_ANIMAL_NAMES,
  FAUNA_FISH_NAMES,
  FAUNA_IDS,
  FAUNA_SPOT_IDS,
  FAUNA_TOTAL,
  faunaAnimalId,
  faunaFishId,
  isFaunaAnimalId,
  isFaunaFishId,
  isFaunaId,
  isFaunaSpotId,
} from '../src/data/faunaMeta'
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
import {
  MISSION_ROADMAP_STEPS,
  ROADMAP_STEP_MISSIONS,
  missionsForStep,
  stepsForMission,
} from '../src/data/roadmapMissions'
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
  isMapEntityId,
  missionCounts,
  moneyStats,
  parseDigits,
  parseProfileJson,
  planTransport,
  validateProfile,
} from '../src/lib/logic'
import { buildSetupProfile, initialSetupFromProfile, stepsUpTo } from '../src/lib/setup'
import {
  MAX_PROFILES,
  activeEntry,
  addProfile,
  createStore,
  duplicateProfile,
  importProfileAsNew,
  newProfileId,
  nextProfileName,
  normalizeStore,
  removeProfile,
  renameProfile,
  sanitizeProfileName,
  switchActive,
  uniqueProfileName,
} from '../src/lib/profiles'
import { PROFILES_KEY, PROFILE_KEY, loadProfile, loadStore, saveStore } from '../src/lib/storage'
import { getSearchIndex, normalizeSearch, searchAll } from '../src/lib/search'
import {
  b64UrlToBytes,
  bytesToB64Url,
  packProfile,
  transferCodeFromHash,
  transferUrl,
  unpackProfile,
} from '../src/lib/transfer'
import { filterSafeCodes, matchesSafeCode } from '../src/lib/codes'
import { applyMissionStatus, applyStepToggle, FIRST_MAIN_BY_CHAPTER } from '../src/lib/missionSync'
import { resolveMissed, resolveMission } from '../src/lib/view'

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
    expect(p.missions['c1-gone-fishing']).toBe('open')
    expect(p.missions['ocean-beach']).toBe('locked')
    expect(p.missions['party-hard']).toBe('locked')
    expect(p.checklist).toEqual({ counters: {}, checks: [] })
    expect(p.seenVersion).toBeUndefined()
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

  it('perfil limpo começa zerado; o do autor (legado/testes) tem os 16 carros', () => {
    const author = makeAuthorProfile()
    expect(author.setupDone).toBe(true)
    expect(author.myCars).toEqual(presetIds)
    expect(garageTotals(resolveMyCars(author.myCars), author.garage).bags).toBe(20)

    const clean = makeCleanProfile()
    expect(clean.setupDone).toBe(false)
    expect(clean.origin).toBe('proprio')
    expect(clean.steps).toEqual({})
    expect(clean.myCars).toEqual([])
    expect(clean.garage).toEqual({})
    expect(clean.mapFound).toEqual([])
  })

  it('valida myCars e mapFound no import/backup e mantém compatibilidade com perfis antigos', () => {
    const legacy = validateProfile({ version: 1, origin: 'proprio', garage: {}, missions: {} })
    expect(legacy?.myCars).toEqual(presetIds)
    expect(legacy?.mapFound).toEqual([])
    expect(legacy?.setupDone).toBe(true) // perfil antigo já estava em uso: não abre o assistente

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

  it('converte coordenadas do jogo para o mapa em alta resolução (master limpo)', () => {
    expect(MAP_ATLAS.width).toBe(5374)
    expect(MAP_ATLAS.height).toBe(7498)
    // Y Vice City (Ocean Beach) e Starlet Motel (Kelly County) caem onde aparecem no mapa
    const y = placeToAtlas(1958.1, 1590.8)
    expect(y.u).toBeGreaterThan(4750)
    expect(y.u).toBeLessThan(4805)
    expect(y.v).toBeGreaterThan(3425)
    expect(y.v).toBeLessThan(3480)
    const s = placeToAtlas(-5365.9, 3476.4)
    expect(s.u).toBeGreaterThan(2000)
    expect(s.u).toBeLessThan(2060)
    expect(s.v).toBeGreaterThan(2715)
    expect(s.v).toBeLessThan(2775)
    // calibração atual (tiles georreferenciados do gta6-game.org → master): Thrax em Dalton Island
    const thrax = placeToAtlas(1635, -1502)
    expect(thrax.u).toBeGreaterThan(4625)
    expect(thrax.u).toBeLessThan(4685)
    expect(thrax.v).toBeGreaterThan(4585)
    expect(thrax.v).toBeLessThan(4645)
    // x cresce para a direita; y (norte) cresce para cima
    const o = placeToAtlas(0, 0)
    const e = placeToAtlas(1000, 0)
    const n = placeToAtlas(0, 1000)
    expect(e.u).toBeGreaterThan(o.u)
    expect(n.v).toBeLessThan(o.v)
    // todos os 981 lugares caem dentro da imagem (inclusive os do extremo, limitados à borda)
    for (const p of PLACES) {
      const q = placeToAtlas(p.x, p.y)
      expect(q.u, p.id).toBeGreaterThan(0)
      expect(q.u, p.id).toBeLessThan(MAP_ATLAS.width)
      expect(q.v, p.id).toBeGreaterThan(0)
      expect(q.v, p.id).toBeLessThan(MAP_ATLAS.height)
    }
    expect(existsSync(resolve(publicDir, 'mapa', 'leonida-mapa.webp'))).toBe(true)
    expect(existsSync(resolve(publicDir, 'mapa', 'leonida-poster.webp'))).toBe(false)
    expect(existsSync(resolve(publicDir, 'mapa', 'leonida-atlas.webp'))).toBe(false)
    // a imagem de base está na resolução nativa do master (5374×7498)
    const head = readFileSync(resolve(publicDir, 'mapa', 'leonida-mapa.webp')).subarray(0, 30)
    expect(head.subarray(0, 4).toString('ascii')).toBe('RIFF')
    expect(head.subarray(8, 12).toString('ascii')).toBe('WEBP')
    // dimensões do WebP: chunk VP8X (24 bits LE) ou VP8 lossy simples (14 bits LE após o start code 9d 01 2a)
    const chunk = head.subarray(12, 16).toString('ascii')
    let dims: { w: number; h: number } | null = null
    if (chunk === 'VP8X') {
      dims = {
        w: 1 + (head[24] | (head[25] << 8) | (head[26] << 16)),
        h: 1 + (head[27] | (head[28] << 8) | (head[29] << 16)),
      }
    } else if (chunk === 'VP8 ') {
      expect(head.subarray(23, 26).toString('hex')).toBe('9d012a')
      dims = {
        w: head[26] | ((head[27] & 0x3f) << 8),
        h: head[28] | ((head[29] & 0x3f) << 8),
      }
    }
    expect(dims, 'cabeçalho WebP reconhecido').not.toBeNull()
    expect(dims?.w, 'largura do webp').toBe(5374)
    expect(dims?.h, 'altura do webp').toBe(7498)
  })

  it('atalhos do guia existem no mapa', () => {
    const ids = new Set(PLACES.map((p) => p.id))
    expect(MAP_QUICK_PICKS.length).toBeGreaterThanOrEqual(5)
    for (const q of MAP_QUICK_PICKS) expect(ids.has(q.id), q.label).toBe(true)
  })

  it('tem ícone SVG para cada categoria e para os carros do Randy', () => {
    for (const c of PLACE_CATEGORIES) {
      expect(MAP_CAT_ICONS[c], c).toBeDefined()
      expect(MAP_CAT_ICONS[c].length, c).toBeGreaterThan(15)
      expect(MAP_CAT_ICONS[c].startsWith('M'), c).toBe(true)
    }
    expect(Object.keys(MAP_CAT_ICONS).sort()).toEqual([...PLACE_CATEGORIES].sort())
    expect(MAP_CAR_ICON.length).toBeGreaterThan(50)
    expect(MAP_CAR_ICON.startsWith('M')).toBe(true)
    // filtros de serviço, "Todos" e o chip do Randy também têm ícone SVG
    expect(MAP_ALL_ICON.startsWith('M')).toBe(true)
    expect(MAP_ALL_ICON.length).toBeGreaterThan(20)
    expect(MAP_HIDE_ICON.startsWith('M')).toBe(true)
    expect(MAP_HIDE_ICON.length).toBeGreaterThan(60)
    expect(Object.keys(MAP_SERVICE_ICONS).sort()).toEqual([...MAP_SERVICE_FILTERS.map((f) => f.id)].sort())
    for (const f of MAP_SERVICE_FILTERS) {
      expect(f.icon, f.id).toBe(MAP_SERVICE_ICONS[f.id])
      expect(f.icon.startsWith('M'), f.id).toBe(true)
      expect(f.icon.length, f.id).toBeGreaterThan(20)
    }
  })
})

describe('dicas “como fazer” das missões', () => {
  it('toda missão do Cap. 4 tem dicas e não sobram chaves órfãs', () => {
    const ids = missions.map((m) => m.id)
    for (const id of ids) {
      const tips = missionTips[id]
      expect(Array.isArray(tips), id).toBe(true)
      expect(tips.length, id).toBeGreaterThanOrEqual(2)
      for (const t of tips) expect(t.length, id).toBeGreaterThan(15)
    }
    expect(Object.keys(missionTips).filter((k) => !ids.includes(k))).toEqual([])
    expect(missionTips['vcia-takedown'].join(' ')).toMatch(/LMG-6/)
    expect(missionTips['shayna'].join(' ')).toMatch(/ampulheta|cronômetro/i)
    expect(missionTips['headliners'].join(' ')).toMatch(/K17/)
  })
})

describe('carros do Randy (Wish List + chamadas especiais)', () => {
  it('lista os 22 carros com id único, ordem 1..22, localização e dicas', () => {
    expect(RANDY_CARS).toHaveLength(22)
    expect(RANDY_CARS.map((c) => c.n)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1))
    expect(new Set(RANDY_CARS.map((c) => c.id)).size).toBe(22)
    for (const c of RANDY_CARS) {
      expect(c.id.startsWith('randy-'), c.id).toBe(true)
      expect(isRandyCarId(c.id), c.id).toBe(true)
      expect(randyById[c.id].name, c.id).toBe(c.name)
      expect(c.name.length, c.id).toBeGreaterThan(3)
      expect(c.official.length, c.id).toBeGreaterThan(3)
      expect(c.where.length, c.id).toBeGreaterThan(25)
      expect(c.reward.length, c.id).toBeGreaterThan(5)
      expect(c.tips.length, `${c.id} dicas`).toBeGreaterThanOrEqual(2)
      for (const t of c.tips) expect(t.length, c.id).toBeGreaterThan(15)
      // todos os 22 carros têm foto local (carros-randy/ ou carros-catalogo/ / carros/)
      expect(typeof c.image, `${c.id} sem imagem`).toBe('string')
      expect(existsSync(resolve(publicDir, c.image!)), c.image).toBe(true)
      // o pino cai dentro do pôster
      const pos = placeToAtlas(c.x, c.y)
      expect(pos.u, c.id).toBeGreaterThan(0)
      expect(pos.u, c.id).toBeLessThan(MAP_ATLAS.width)
      expect(pos.v, c.id).toBeGreaterThan(0)
      expect(pos.v, c.id).toBeLessThan(MAP_ATLAS.height)
    }
    expect(isRandyCarId('randy-nao-existe')).toBe(false)
    expect(isRandyCarId('randy-thrax')).toBe(true)
  })

  it('inclui os carros-chave da cadeia e as regras/recompensas', () => {
    const ids = RANDY_CARS.map((c) => c.id)
    for (const id of [
      'randy-zorrusso',
      'randy-vitello',
      'randy-infernus',
      'randy-coquette-d10',
      'randy-mamba-gt',
      'randy-thrax',
      'randy-banshee',
      'randy-furia',
      'randy-hellfire',
      'randy-neon',
      'randy-carbonizzare',
      'randy-cypher',
    ]) {
      expect(ids, id).toContain(id)
    }
    const byId = Object.fromEntries(RANDY_CARS.map((c) => [c.id, c]))
    expect(byId['randy-zorrusso'].tips.join(' ')).toMatch(/Key Cloner/)
    expect(byId['randy-infernus'].where).toMatch(/Crosstown/i)
    expect(byId['randy-mamba-gt'].tips.join(' ')).toMatch(/Pay ’n’ Spray/)
    expect(byId['randy-thrax'].tips.join(' ')).toMatch(/balsa/i)
    // pinos aproximados ficam sinalizados
    expect(RANDY_CARS.filter((c) => c.approx).length).toBeLessThanOrEqual(6)
    expect(byId['randy-vitello'].approx).toBeUndefined()
    expect(byId['randy-neon'].approx).toBe(true)
    expect(randyRules.length).toBeGreaterThanOrEqual(5)
    expect(randyAfter.length).toBeGreaterThanOrEqual(3)
    expect(randyAfter.map((r) => `${r.title} ${r.text}`).join(' ')).toMatch(/Supply & Demand|Domestic Timbers/)
  })

  it('randyDone é validado no perfil e preservado no backup e no assistente', () => {
    const clean = makeCleanProfile()
    expect(clean.randyDone).toEqual([])
    const base = makeAuthorProfile()
    base.randyDone = ['randy-zorrusso', 'randy-vitello']
    const round = parseProfileJson(JSON.stringify(base))
    expect(round?.randyDone).toEqual(['randy-zorrusso', 'randy-vitello'])

    const dirty = validateProfile({
      version: 1,
      randyDone: ['randy-thrax', 'randy-thrax', 'randy-invalido', 42, 'randy-neon'],
    })
    expect(dirty?.randyDone).toEqual(['randy-thrax', 'randy-neon'])
    expect(validateProfile({ version: 1 })?.randyDone).toEqual([])

    const kept = buildSetupProfile(base, { ...initialSetupFromProfile(base), myCars: [] })
    expect(kept.randyDone).toEqual(['randy-zorrusso', 'randy-vitello'])
  })
})

describe('extras (cofres, perdíveis e desbloqueios)', () => {
  it('lista os 53 códigos/pistas em 6 grupos (folha de senhas + guias dos Caps. 1 a 4)', () => {
    expect(safeCodes).toHaveLength(53)
    expect(safeCodeGroups.map((g) => g.id)).toEqual([
      'port-gellhorn',
      'vice-city',
      'story',
      'inland',
      'yasmani',
      'treasure',
    ])
    const groupIds = new Set(safeCodeGroups.map((g) => g.id))
    const counts: Record<string, number> = {}
    for (const s of safeCodes) {
      expect(groupIds.has(s.group), s.where).toBe(true)
      counts[s.group] = (counts[s.group] ?? 0) + 1
      expect(s.where.length, s.code).toBeGreaterThan(3)
      expect(s.code.length, s.where).toBeGreaterThan(0)
      expect(s.badge.length, s.code).toBeGreaterThan(0)
      for (const a of s.altCodes ?? []) {
        expect(a.code.length, `${s.where} ${a.label}`).toBeGreaterThan(0)
        expect(a.label.length, a.code).toBeGreaterThan(1)
      }
    }
    expect(counts).toEqual({ 'port-gellhorn': 4, 'vice-city': 14, story: 7, inland: 15, yasmani: 9, treasure: 4 })

    const codes = safeCodes.map((s) => s.code)
    for (const c of [
      '0420',
      '7700',
      '6823',
      '6969',
      '0300',
      '3718',
      '92665',
      '0104',
      'Muffins – Queen – 15',
      '23554',
      '4444',
      '4124',
      '9790',
      '1965',
      '8046',
      '1122',
      '9256',
      '031462',
      '5800',
      '955214',
      '7869',
      '1739',
      '02605',
      '9010',
      '2008',
      '4207',
      '7777',
      '6769',
      '44017',
      '1982',
      '2121',
      '62412',
      '4242',
      '1818',
      '1819',
      '0135',
      '1886',
      '2975',
      '80085',
      '0521',
      '1680',
      '6815',
      '5853',
      '2532',
      '1632',
      '0502',
      '7256',
      '9283',
      'CLEAVES',
      '0072',
      '0212',
    ]) {
      expect(codes, c).toContain(c)
    }
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes.filter((c) => c === '3718')).toHaveLength(1)
    expect(codes.filter((c) => c === '0104')).toHaveLength(1)
    const donovan = safeCodes.find((s) => s.code === '0104')
    expect(donovan?.where).toMatch(/Donovan Banks/)
    expect(donovan?.note).toMatch(/zero à esquerda/)
    expect(donovan?.group).toBe('yasmani')

    // Destaques da folha de senhas: † (reportados), códigos alternativos, pista sem código e ação
    expect(safeCodes.filter((s) => s.reported)).toHaveLength(9)
    const deserted = safeCodes.find((s) => s.code === '23554')
    expect(deserted?.reported).toBe(true)
    expect(deserted?.where).toMatch(/Deserted Home/)
    const eagle = safeCodes.find((s) => s.code === '031462')
    expect(eagle?.altCodes).toEqual([{ label: 'Porta do escritório', code: '789987' }])
    const bunker = safeCodes.find((s) => s.code === '2975')
    expect(bunker?.altCodes).toEqual([{ label: 'Entrada do bunker', code: '010317' }])
    const clue = safeCodes.find((s) => s.kind === 'clue')
    expect(clue?.where).toMatch(/Belpoint Shipwreck/)
    expect(clue?.code).toBe('LER DICA NO JOGO')
    const action = safeCodes.find((s) => s.kind === 'action')
    expect(action?.code).toBe('Ligar a energia')
    expect(action?.group).toBe('treasure')
    expect(safeCodeSheetNote).toMatch(/45 combinações/)
    expect(safeCodeSheetNote).toMatch(/Zeros à esquerda/)

    // Busca global acha os códigos novos (inclusive alternativos) filtrando por Cofre
    expect(searchAll('23554', 24, 'cofre').some((r) => /Deserted Home/.test(r.title))).toBe(true)
    expect(searchAll('CLEAVES', 24, 'cofre').some((r) => /CLEAVES/.test(r.title))).toBe(true)
    expect(searchAll('010317', 24, 'cofre').some((r) => /Presidential Bunker/.test(r.title))).toBe(true)
    expect(searchAll('789987', 24, 'cofre').some((r) => /Black Eagle/.test(r.title))).toBe(true)
  })

  it('filtra códigos para o menu rápido por código, local, grupo, dica e alternativos', () => {
    expect(safeCodeGroups.every((g) => g.short.length > 1 && g.label.length > 1)).toBe(true)
    expect(filterSafeCodes('')).toHaveLength(53)
    expect(filterSafeCodes('', 'treasure').map((s) => s.code)).toEqual(['Ligar a energia', 'CLEAVES', '0072', '0212'])
    for (const [gid, n] of [
      ['port-gellhorn', 4],
      ['vice-city', 14],
      ['story', 7],
      ['inland', 15],
      ['yasmani', 9],
      ['treasure', 4],
    ] as const) {
      expect(filterSafeCodes('', gid), gid).toHaveLength(n)
    }
    expect(filterSafeCodes('23554').map((s) => s.code)).toEqual(['23554'])
    expect(filterSafeCodes('deserted home').some((s) => s.code === '23554')).toBe(true)
    expect(filterSafeCodes('porta do escritório').some((s) => s.code === '031462')).toBe(true)
    expect(filterSafeCodes('porta do escritorio', 'vice-city').some((s) => s.code === '031462')).toBe(true)
    expect(filterSafeCodes('789987').map((s) => s.code)).toEqual(['031462'])
    expect(filterSafeCodes('010317').map((s) => s.code)).toEqual(['2975'])
    expect(filterSafeCodes('cleaves', 'treasure').map((s) => s.code)).toEqual(['CLEAVES'])
    expect(filterSafeCodes('interior').every((s) => s.group === 'inland')).toBe(true)
    expect(filterSafeCodes('cofre', 'inland').every((s) => s.group === 'inland')).toBe(true)
    expect(filterSafeCodes('yasmani', 'treasure')).toEqual([])
    expect(filterSafeCodes('zzzzzz')).toEqual([])
    const donovan = safeCodes.find((s) => s.code === '0104')!
    expect(matchesSafeCode(donovan, 'zero à esquerda')).toBe(true)
    expect(matchesSafeCode(donovan, 'Yasmani')).toBe(true)
    expect(matchesSafeCode(donovan, '')).toBe(false)
  })

  it('cobre os 5 capítulos nos perdíveis e tem desbloqueios-chave', () => {
    expect(missablesByChapter.map((g) => g.chapter)).toEqual(['Cap. 1', 'Cap. 2', 'Cap. 3', 'Cap. 4', 'Cap. 5'])
    expect(missablesByChapter.every((g) => g.items.length > 0)).toBe(true)
    const unlocks = keyUnlocks.map((u) => `${u.mission} ${u.unlock}`).join(' | ')
    for (const k of ['Slim Jim', 'Coffee Break', '8 garagens', 'Cut-Off Tool', 'Snap Gun', 'Car Key Cloner']) {
      expect(unlocks, k).toContain(k)
    }
    expect(goldenRules.length).toBeGreaterThanOrEqual(5)
    expect(completionFacts.join(' ')).toMatch(/61 cheats/)
  })

  it('lista o que abre no pós-jogo e permite copiar o resumo', () => {
    expect(postGameUnlocks).toHaveLength(4)
    expect(postGameUnlocks.map((p) => p.title).join(' | ')).toMatch(/61 cheats/)
    expect(postGameSummary).toMatch(/61 cheats/)
    expect(postGameSummary).toMatch(/A Long Road/)
  })
})

describe('missões e perdíveis dos Capítulos 1 a 5', () => {
  it('reúne missões dos 5 capítulos com ids únicos e principais em todos', () => {
    expect(allMissions.length).toBeGreaterThanOrEqual(100)
    expect(new Set(allMissions.map((m) => m.id)).size).toBe(allMissions.length)
    const chapters = [1, 2, 3, 4, 5]
    for (const ch of chapters) {
      const list = allMissions.filter((m) => (m.chapter ?? 4) === ch)
      expect(list.length, `cap ${ch}`).toBeGreaterThanOrEqual(10)
      expect(list.filter((m) => m.kind === 'main').length, `cap ${ch} principais`).toBeGreaterThanOrEqual(7)
      for (const m of list) {
        expect(['main', 'extra', 'optional', 'strand'], m.id).toContain(m.kind)
        expect(m.name.length, m.id).toBeGreaterThan(0)
        expect(m.detail.length, m.id).toBeGreaterThan(8)
      }
    }
    // Capítulo 4 mantém as entradas originais (ids e chaves preservados)
    expect(missions).toHaveLength(51)
    expect(missions.filter((m) => m.kind === 'main')).toHaveLength(26)
    expect(allMissions.filter((m) => m.chapter === 4)).toHaveLength(51)
    expect(allMissions.filter((m) => m.chapter === 4).every((m) => missions.some((o) => o.id === m.id))).toBe(true)
  })

  it('tem dicas “Como fazer” nas missões-chave de todos os capítulos', () => {
    const byId = Object.fromEntries(allMissions.map((m) => [m.id, m]))
    const tipsOf = (id: string) => (byId[id]?.tips ?? missionTips[id] ?? []).join(' ')
    for (const id of [
      'c1-hey-arnold',
      'c1-tourist-trap',
      'c1-recalibration',
      'c2-moses',
      'c2-daily-driver',
      'c2-coffee-break',
      'c2-coffee-break',
      'c3-welcome-to-vice-city',
      'c3-car-service',
      'c3-clonin-keys-makin-gs',
      'c3-the-missing-link',
      'c3-the-cartel-heist',
      'c5-pay-abes-fee',
      'c5-the-end-of-the-road',
    ]) {
      expect(byId[id], id).toBeDefined()
      expect(tipsOf(id).length, id).toBeGreaterThan(20)
    }
    expect(tipsOf('c1-hey-arnold')).toMatch(/10\.000/)
    expect(tipsOf('c2-moses')).toMatch(/Slim Jim/)
    expect(tipsOf('c2-daily-driver')).toMatch(/8 garagens/)
    expect(tipsOf('c3-car-service')).toMatch(/Randy/)
    expect(tipsOf('c5-the-end-of-the-road')).toMatch(/61 cheats/)
  })

  it('perfil limpo mantém missões dos outros capítulos bloqueadas e o autor concluiu 1–3', () => {
    const clean = makeCleanProfile()
    const nextClean = resolveMission(clean, allMissions.find((m) => m.id === 'c1-gone-fishing')!)
    expect(nextClean).toBe('open')
    expect(clean.missions['c2-whats-in-the-bag']).toBe('locked')
    const author = makeAuthorProfile()
    expect(resolveMission(author, allMissions.find((m) => m.id === 'c1-gone-fishing')!)).toBe('done')
    expect(resolveMission(author, allMissions.find((m) => m.id === 'c5-bird-in-the-hand')!)).toBe('locked')
  })

  it('perfis antigos sem as chaves novas derivam o status pelo capítulo do roteiro', () => {
    const legacy = validateProfile({
      version: 1,
      origin: 'proprio',
      steps: {},
      missions: { 'ocean-beach': 'open' },
    })!
    expect(legacy.missions['c1-gone-fishing']).toBeUndefined()
    expect(resolveMission(legacy, allMissions.find((m) => m.id === 'c1-gone-fishing')!)).toBe('open')
    expect(resolveMission(legacy, allMissions.find((m) => m.id === 'c1-hey-arnold')!)).toBe('locked')
    expect(resolveMission(legacy, allMissions.find((m) => m.id === 'c2-moses')!)).toBe('locked')
    expect(resolveMission(legacy, allMissions.find((m) => m.id === 'c5-bird-in-the-hand')!)).toBe('locked')

    const atChapter3 = validateProfile({
      version: 1,
      origin: 'proprio',
      steps: stepsUpTo(3, null),
      missions: {},
    })!
    for (const id of ['c1-gone-fishing', 'c2-moses']) {
      expect(resolveMission(atChapter3, allMissions.find((m) => m.id === id)!), id).toBe('done')
    }
    expect(resolveMission(atChapter3, allMissions.find((m) => m.id === 'c3-welcome-to-vice-city')!)).toBe('open')
    expect(resolveMission(atChapter3, allMissions.find((m) => m.id === 'c3-dubious-provenance')!)).toBe('locked')
    expect(resolveMission(atChapter3, allMissions.find((m) => m.id === 'ocean-beach')!)).toBe('locked')
    expect(resolveMission(atChapter3, allMissions.find((m) => m.id === 'c5-bird-in-the-hand')!)).toBe('locked')
  })

  it('reúne os perdíveis de todos os capítulos (Cap. 1, 3 e 4 têm itens; 2 e 5 não)', () => {
    expect(allMissables.length).toBeGreaterThanOrEqual(20)
    expect(new Set(allMissables.map((m) => m.id)).size).toBe(allMissables.length)
    const byCh: Record<number, number> = {}
    for (const m of allMissables) byCh[m.chapter ?? 4] = (byCh[m.chapter ?? 4] ?? 0) + 1
    expect(byCh[1]).toBeGreaterThanOrEqual(5)
    expect(byCh[3]).toBeGreaterThanOrEqual(4)
    expect(byCh[4]).toBeGreaterThanOrEqual(10)
    expect(byCh[2] ?? 0).toBe(0)
    expect(byCh[5] ?? 0).toBe(0)
    const clean = makeCleanProfile()
    const c1 = allMissables.find((m) => m.id === 'c1-get-shirleys-rum')!
    expect(resolveMissed(clean, c1)).toBe('pending')
    expect(allMissables.find((m) => m.id === 'c3-montys-pistol')?.kind).toBe('arma')
  })
})

describe('checklist de 100%', () => {
  it('tem contadores com alvos conhecidos e itens manuais', () => {
    expect(counters100.map((c) => c.id)).toEqual([
      'waink',
      'wildlife',
      'meditations',
      'readables',
      'garages',
      'bret-hunts',
      'strands',
      'bank-vaults',
    ])
    expect(counterTarget('waink')).toBe(200)
    expect(counterTarget('wildlife')).toBe(100)
    expect(counterTarget('meditations')).toBe(18)
    expect(counterTarget('readables')).toBe(30)
    expect(counterTarget('garages')).toBe(8)
    expect(counterTarget('strands')).toBe(8)
    expect(checks100.map((c) => c.id)).toEqual(['postgame', 'cheats', 'long-road', 'platinum'])
    expect(isCounterId('waink')).toBe(true)
    expect(isCounterId('postgame')).toBe(false)
    expect(isCounterId('nao-existe')).toBe(false)
    expect(isCheckId('postgame')).toBe(true)
    expect(isCheckId('nao-existe')).toBe(false)
  })

  it('limita contadores entre 0 e o alvo', () => {
    expect(clampCounter('waink', 999)).toBe(200)
    expect(clampCounter('waink', -5)).toBe(0)
    expect(clampCounter('waink', Number.NaN)).toBe(0)
    expect(clampCounter('waink', 12.9)).toBe(12)
    expect(clampCounter('garages', 8)).toBe(8)
    expect(clampCounter('desconhecido', 10)).toBe(0)
  })

  it('calcula o percentual proporcional aos alvos', () => {
    expect(checklistProgress({}, [])).toEqual({ doneItems: 0, totalItems: 12, countersDone: 0, checksDone: 0, pct: 0 })
    const half = checklistProgress({ waink: 200, wildlife: 50, garages: 8 }, ['postgame', 'cheats'])
    // 1 (waink) + 0.5 (wildlife) + 1 (garages) + 2 checks = 4.5 de 12 → 38%
    expect(half.countersDone).toBe(2)
    expect(half.checksDone).toBe(2)
    expect(half.doneItems).toBe(4)
    expect(half.pct).toBe(38)

    const fullCounters = Object.fromEntries(counters100.map((c) => [c.id, c.target]))
    const all = checklistProgress(fullCounters, checks100.map((c) => c.id))
    expect(all.pct).toBe(100)
    expect(all.doneItems).toBe(12)

    const dirty = checklistProgress({ waink: 9999, fake: 5 }, ['postgame', 'postgame', 'fake'])
    // só waink (1) + postgame (1) = 2 de 12 → 17%
    expect(dirty.pct).toBe(17)
    expect(dirty.doneItems).toBe(2)
  })

  it('valida checklist e seenVersion no perfil e preserva no backup', () => {
    const base = makeAuthorProfile()
    base.checklist = { counters: { waink: 120, garages: 8 }, checks: ['postgame'] }
    base.seenVersion = '0.6.0'
    const round = parseProfileJson(JSON.stringify(base))
    expect(round?.checklist).toEqual({ counters: { waink: 120, garages: 8 }, checks: ['postgame'] })
    expect(round?.seenVersion).toBe('0.6.0')

    const dirty = validateProfile({
      version: 1,
      seenVersion: 'x'.repeat(30),
      checklist: {
        counters: { waink: 9999, wildlife: -4, garages: '4', fake: 10, strands: 3 },
        checks: ['postgame', 'postgame', 'fake', 42, 'cheats'],
      },
    })
    expect(dirty?.checklist).toEqual({ counters: { waink: 200, garages: 4, strands: 3 }, checks: ['postgame', 'cheats'] })
    expect(dirty?.seenVersion).toBeUndefined()

    const legacy = validateProfile({ version: 1 })
    expect(legacy?.checklist).toEqual({ counters: {}, checks: [] })
    expect(legacy?.seenVersion).toBeUndefined()
  })
})

describe('changelog e filtros de serviço do mapa', () => {
  it('mantém o changelog alinhado à versão do package.json', () => {
    const pkg = JSON.parse(readFileSync(resolve(publicDir, '..', 'package.json'), 'utf8')) as { version: string }
    expect(CURRENT_RELEASE.version).toBe(pkg.version)
    expect(CHANGELOG[0].version).toBe(pkg.version)
    expect(new Set(CHANGELOG.map((r) => r.version)).size).toBe(CHANGELOG.length)
    for (const r of CHANGELOG) {
      expect(r.title.length, r.version).toBeGreaterThan(5)
      expect(r.items.length, r.version).toBeGreaterThanOrEqual(2)
    }
    expect(CHANGELOG[CHANGELOG.length - 1].version).toBe('0.1.0')
  })

  it('filtros de serviço têm correspondência real nos 981 lugares', () => {
    expect(MAP_SERVICE_FILTERS.length).toBeGreaterThanOrEqual(8)
    expect(new Set(MAP_SERVICE_FILTERS.map((f) => f.id)).size).toBe(MAP_SERVICE_FILTERS.length)
    const counts: Record<string, number> = {}
    for (const f of MAP_SERVICE_FILTERS) {
      counts[f.id] = PLACES.filter(f.match).length
      expect(counts[f.id], f.id).toBeGreaterThanOrEqual(1)
      expect(counts[f.id], f.id).toBeLessThan(PLACES.length)
    }
    const ammu = PLACES.filter(MAP_SERVICE_FILTERS.find((f) => f.id === 'armas')!.match).map((p) => p.n)
    expect(ammu.join(' ')).toMatch(/Ammu-Nation/i)
    const bancos = PLACES.filter(MAP_SERVICE_FILTERS.find((f) => f.id === 'bancos')!.match).map((p) => p.n)
    expect(bancos.join(' ')).toMatch(/Buckme/)
    expect(bancos.join(' ')).not.toMatch(/Sewage/)
    const donovan = PLACES.find((p) => /Donovan Banks/i.test(p.n))
    expect(donovan).toBeDefined()
    // Atalho por lugar: ids usados nos links #/mapa?place=... existem
    expect(PLACES.some((p) => p.id === donovan!.id)).toBe(true)
  })
})

describe('configuração do save (primeiro acesso e assistente)', () => {
  it('stepsUpTo marca capítulos anteriores e o trecho do capítulo atual', () => {
    expect(stepsUpTo(1, null)).toEqual({})
    expect(Object.keys(stepsUpTo(1, 'c1-1'))).toEqual(['c1-1'])
    const ch2 = stepsUpTo(2, null)
    expect(Object.keys(ch2)).toHaveLength(37)
    expect(ch2['c1-37']).toBe(true)
    expect(ch2['c2-1']).toBeUndefined()
    const ch3 = stepsUpTo(3, 'c3-33')
    expect(Object.keys(ch3)).toHaveLength(88)
    expect(ch3['c3-33']).toBe(true)
    expect(ch3['c4-1']).toBeUndefined()
    expect(Object.keys(stepsUpTo(5, null))).toHaveLength(131)
    expect(Object.keys(stepsUpTo(5, 'c5-16'))).toHaveLength(totalRoadmapSteps)
    // último passo inválido (de outro capítulo) é ignorado
    expect(Object.keys(stepsUpTo(3, 'c1-1'))).toHaveLength(55)
  })

  it('monta o perfil a partir das respostas do assistente', () => {
    const clean = makeCleanProfile()
    const configured = buildSetupProfile(clean, {
      chapter: 3,
      lastStepKey: 'c3-10',
      myCars: ['speedo', 'cat-hellion', 'speedo', 'nao-existe'],
      money: { cash: 1000, checking: 2500, savings: 50000, fee75Paid: true, reserve150: false },
      relationship: {
        level: 3,
        itADateDone: true,
        datesDone: false,
        jasonProfile: 'Hardened',
        luciaProfile: 'Professional',
      },
    })
    expect(configured.setupDone).toBe(true)
    expect(configured.origin).toBe('proprio')
    expect(Object.keys(configured.steps)).toHaveLength(37 + 18 + 10)
    expect(configured.steps['c3-10']).toBe(true)
    expect(configured.steps['c3-11']).toBeUndefined()
    expect(configured.myCars).toEqual(['speedo', 'cat-hellion'])
    expect(configured.garage).toEqual({})
    expect(configured.money).toEqual({
      cash: 1000,
      checking: 2500,
      savings: 50000,
      fee75Paid: true,
      reserve150: false,
    })
    expect(configured.relationship.level).toBe(3)
    expect(configured.relationship.jasonProfile).toBe('Hardened')
    // Capítulos anteriores concluídos; a primeira missão principal do Cap. 3 fica disponível.
    expect(configured.missions['c1-gone-fishing']).toBe('done')
    expect(configured.missions['c2-whats-in-the-bag']).toBe('done')
    expect(configured.missions['c3-welcome-to-vice-city']).toBe('open')
    expect(configured.missions['ocean-beach']).toBe('locked')
  })

  it('preserva missões, saves e mapa ao reconfigurar e mantém bolsas dos carros que ficaram', () => {
    const author = makeAuthorProfile()
    const cfg = initialSetupFromProfile(author)
    expect(cfg.chapter).toBe(3)
    expect(cfg.lastStepKey).toBe('c3-33')
    const same = buildSetupProfile(author, cfg)
    expect(same.steps).toEqual(author.steps)
    expect(same.myCars).toEqual(author.myCars)
    expect(same.garage).toEqual(author.garage)
    expect(same.missions).toEqual(author.missions)

    const base = {
      ...author,
      mapFound: ['L16'],
      saves: [{ id: 's1', slot: 'Slot 1', note: '', createdAt: '2026-01-01' }],
    }
    const fewer = buildSetupProfile(base, { ...cfg, myCars: ['speedo', 'cat-hellion'] })
    expect(fewer.myCars).toEqual(['speedo', 'cat-hellion'])
    expect(fewer.garage).toEqual({ speedo: author.garage.speedo })
    expect(fewer.mapFound).toEqual(['L16'])
    expect(fewer.saves).toHaveLength(1)
    expect(fewer.missions).toEqual(author.missions)
  })

  it('normaliza valores inválidos e o perfil limpo começa sem carros e no Cap. 1', () => {
    const clean = makeCleanProfile()
    const cfg = initialSetupFromProfile(clean)
    expect(cfg).toMatchObject({ chapter: 1, lastStepKey: null, myCars: [] })
    const built = buildSetupProfile(clean, {
      ...cfg,
      chapter: 0,
      money: { cash: -5, checking: Number.NaN, savings: 12.9, fee75Paid: false, reserve150: true },
      relationship: { ...cfg.relationship, level: 9 as never, jasonProfile: 'Invalido' as never },
    })
    expect(built.steps).toEqual({})
    // capítulo acima de 5 é limitado a 5 (capítulos 1–4 concluídos, Cap. 5 por começar)
    expect(Object.keys(buildSetupProfile(clean, { ...cfg, chapter: 99 }).steps)).toHaveLength(131)
    expect(built.myCars).toEqual([])
    expect(built.money).toEqual({ cash: 0, checking: 0, savings: 12, fee75Paid: false, reserve150: true })
    expect(built.relationship.level).toBe(1)
    expect(built.relationship.jasonProfile).toBe('Professional')
    expect(built.setupDone).toBe(true)
  })

  it('validateProfile respeita setupDone=false (novo perfil) e o padrão true (perfil antigo)', () => {
    const fresh = validateProfile({ ...makeCleanProfile() })
    expect(fresh?.setupDone).toBe(false)
    expect(validateProfile({ version: 1 })?.setupDone).toBe(true)
    expect(parseProfileJson(JSON.stringify({ ...makeCleanProfile(), setupDone: false }))?.setupDone).toBe(false)
  })
})

describe('busca global', () => {
  it('indexa lugares, Randy, missões, perdíveis, roteiro e cofres com ids únicos', () => {
    const idx = getSearchIndex()
    expect(idx.length).toBeGreaterThan(981 + 22 + 162 + 28 + 147)
    expect(new Set(idx.map((d) => d.id)).size).toBe(idx.length)
    for (const d of idx) {
      expect(d.title.length, d.id).toBeGreaterThan(0)
      expect(d.href, d.id).toMatch(/^#\//)
      expect(d.subtitle.length, d.id).toBeGreaterThan(0)
      expect(d.kindLabel.length).toBeGreaterThan(1)
    }
    expect([...new Set(idx.map((d) => d.kind))].sort()).toEqual([
      'caca',
      'cofre',
      'desafio',
      'escolha',
      'fauna',
      'lugar',
      'missao',
      'passo',
      'perdivel',
      'randy',
    ])
    expect(idx).toHaveLength(1484 + 80 + 38)
  })

  it('exige pelo menos 2 caracteres e respeita o limite', () => {
    expect(searchAll('')).toEqual([])
    expect(searchAll(' a ')).toEqual([])
    expect(searchAll('a', 5)).toEqual([])
    expect(searchAll('an', 5).length).toBeLessThanOrEqual(5)
    expect(searchAll('an', 0).length).toBeLessThanOrEqual(24)
  })

  it('prioriza título e acha lugar, missão, perdível, passo, Randy e cofre', () => {
    const yv = searchAll('Y Vice')
    expect(yv[0].id).toBe('lugar:L16')
    expect(yv[0].href).toBe('#/mapa?place=L16')
    expect(yv[0].kindLabel).toBe('Lugar')

    const vcia = searchAll('VCIA Takedown')
    expect(vcia[0].id).toBe('missao:vcia-takedown')
    expect(vcia[0].href).toBe('#/missoes?missao=vcia-takedown')

    const thrax = searchAll('Thrax')
    const randy = thrax.find((r) => r.id === 'randy:randy-thrax')
    expect(randy?.href).toBe('#/randy?car=randy-thrax')
    expect(randy?.kindLabel).toBe('Randy')

    const monty = searchAll('Monty')
    expect(
      monty.some((r) => r.id === 'perdivel:c3-montys-pistol' && r.href === '#/perdiveis?item=c3-montys-pistol'),
    ).toBe(true)

    const cofre = searchAll('0104')
    expect(cofre[0].id).toContain('cofre:')
    expect(cofre[0].href).toBe('#/extras?secao=cofres&q=0104')
    expect(cofre[0].title).toMatch(/Donovan Banks/)

    expect(searchAll('Muffins').some((r) => r.kind === 'cofre' && r.title.includes('Muffins'))).toBe(true)

    const tourist = searchAll('Tourist Trap')
    expect(tourist.some((r) => r.kind === 'missao')).toBe(true)
    expect(tourist.some((r) => r.kind === 'passo')).toBe(true)
    const step = tourist.find((r) => r.kind === 'passo')!
    expect(step.href).toMatch(/^#\/roteiro\?cap=1&passo=c1-/)

    // verificador de escolhas/finais na busca global
    const arnold = searchAll('Arnold')
    const choiceArnold = arnold.find((r) => r.id === 'escolha:hey-arnold')
    expect(choiceArnold?.href).toBe('#/final?escolha=hey-arnold')
    expect(choiceArnold?.kindLabel).toBe('Escolha')
    expect(searchAll('devolva antes').some((r) => r.id === 'escolha:dubious-provenance')).toBe(true)
  })

  it('ignora acentos e busca no conteúdo (dicas/detalhes)', () => {
    expect(normalizeSearch('Estátua do Benedict Halifax')).toBe('estatua do benedict halifax')
    expect(searchAll('estatua').some((r) => r.id === 'perdivel:c3-halifax-statue')).toBe(true)
    expect(searchAll('helicoptero').length).toBeGreaterThan(0)
    expect(searchAll('zzzzzz')).toEqual([])
  })

  it('filtra por tipo e acha missão pelo nome em português entre parênteses', () => {
    const lugares = searchAll('Y Vice', 24, 'lugar')
    expect(lugares.length).toBeGreaterThan(0)
    expect(lugares.every((r) => r.kind === 'lugar')).toBe(true)
    expect(lugares[0].id).toBe('lugar:L16')
    expect(searchAll('Arnold', 24, 'escolha').every((r) => r.kind === 'escolha')).toBe(true)
    expect(searchAll('Thrax', 24, 'randy').every((r) => r.kind === 'randy')).toBe(true)
    expect(searchAll('Tourist Trap', 24, 'passo').every((r) => r.kind === 'passo')).toBe(true)
    expect(searchAll('0104', 24, 'cofre').every((r) => r.kind === 'cofre')).toBe(true)

    const pt = searchAll('Fui Pescar')
    expect(pt[0].id).toBe('missao:c1-gone-fishing')
    expect(pt[0].title).toBe('Gone Fishing (Fui Pescar)')
    expect(searchAll('Proveniência Duvidosa').some((r) => r.id === 'missao:c3-dubious-provenance')).toBe(true)
    expect(searchAll('Queda da VCIA').some((r) => r.id === 'missao:vcia-takedown')).toBe(true)
    expect(searchAll('Proveniência Duvidosa', 24, 'escolha').some((r) => r.id === 'escolha:dubious-provenance')).toBe(true)
  })
})

describe('ajuste de tela (escala da interface)', () => {
  it('normaliza a escala para 80–150%, passo 5, padrão 100%', () => {
    expect(ESCALA_MIN).toBe(80)
    expect(ESCALA_MAX).toBe(150)
    expect(ESCALA_PADRAO).toBe(100)
    expect(normalizarEscala(100)).toBe(100)
    expect(normalizarEscala('130')).toBe(130)
    expect(normalizarEscala(80)).toBe(80)
    expect(normalizarEscala(150)).toBe(150)
    expect(normalizarEscala(103)).toBe(105)
    expect(normalizarEscala(82)).toBe(80)
    // fora da faixa ou lixo cai no padrão (não trava o app em 0% nem estoura)
    expect(normalizarEscala(79)).toBe(100)
    expect(normalizarEscala(151)).toBe(100)
    expect(normalizarEscala('lixo')).toBe(100)
    expect(normalizarEscala(NaN)).toBe(100)
    expect(normalizarEscala(Infinity)).toBe(100)
    expect(normalizarEscala(null)).toBe(100)
  })
})

describe('nomes das missões em PT-BR', () => {
  it('mostra “Original (Tradução)” e só deixa de fora nomes próprios ou já em português', () => {
    const ids = new Set(allMissions.map((m) => m.id))
    for (const k of Object.keys(MISSION_NAMES_PT)) expect(ids.has(k), k).toBe(true)
    const semTraducao = allMissions.filter((m) => !MISSION_NAMES_PT[m.id]).map((m) => m.id)
    expect(semTraducao.sort()).toEqual(['billy', 'c1-feng-shui', 'c2-j', 'furia-dragon-gate'])
    for (const m of allMissions) {
      const pt = MISSION_NAMES_PT[m.id]
      expect(missionPt(m.id), m.id).toBe(pt ?? '')
      const shown = missionNamePt(m)
      if (pt && pt !== m.name) {
        const flat = pt.replace(/\s*\(/g, ' — ').replace(/\)/g, '').replace(/\s+/g, ' ').trim()
        expect(shown, m.id).toBe(`${m.name} (${flat})`)
        expect(shown.endsWith(')'), m.id).toBe(true)
      } else expect(shown, m.id).toBe(m.name)
    }
    expect(missionNamePt({ id: 'c1-gone-fishing', name: 'Gone Fishing' })).toBe('Gone Fishing (Fui Pescar)')
    expect(missionNamePt({ id: 'billy', name: 'Junte-se ao Billy em serviço' })).toBe('Junte-se ao Billy em serviço')
    expect(missionNamePt({ id: 'c5-vc-baby', name: 'VC Baby' })).toBe('VC Baby (Vice City, Bebê)')
    expect(missionNamePt({ id: 'bad-driver', name: 'Bad Driver! (Find Felipe)' })).toBe(
      'Bad Driver! (Find Felipe) (Motorista Ruim! — Encontrar Felipe)',
    )
  })
})

describe('caças lendárias (Bret Vogel)', () => {
  it('tem 15 Target Decks com 38 animais, 11 lendários e 23 pontos no mapa', () => {
    expect(TARGET_DECKS.map((d) => d.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
    expect(TARGET_DECKS).toHaveLength(15)
    expect(TARGET_DECKS.reduce((n, d) => n + d.animals.length, 0)).toBe(38)
    expect(LEGENDARY_ANIMALS).toHaveLength(11)
    expect(LEGENDARY_ANIMALS.filter((l) => l.deckId).map((l) => l.deckId)).toEqual(['deck-13', 'deck-14', 'deck-15'])
    expect(LEGENDARY_ANIMALS.filter((l) => l.secret).map((l) => l.id).sort()).toEqual(['leg-gang-panther', 'leg-karkinos'])
    expect(HUNT_MAP_SPOTS).toHaveLength(23) // 15 decks + 8 lendários extras (os decks 13–15 são as lendárias)
    expect(HUNT_MAP_SPOTS.filter((s) => s.kind === 'deck')).toHaveLength(15)
    expect(HUNT_MAP_SPOTS.filter((s) => s.kind === 'legendary')).toHaveLength(8)
    expect(new Set(HUNT_MAP_SPOTS.map((s) => s.id)).size).toBe(23)
    expect(HUNT_SPOT_BY_ID.size).toBe(23)
    expect(MAP_HUNT_ICON.startsWith('M')).toBe(true)
    expect(MAP_HUNT_ICON.length).toBeGreaterThan(100)
    for (const d of TARGET_DECKS) {
      expect(isHuntId(d.id), d.id).toBe(true)
      expect(d.namePt.length, d.id).toBeGreaterThan(4)
      expect(d.animals.length, d.id).toBeGreaterThanOrEqual(1)
      expect(d.tips.length, d.id).toBeGreaterThan(0)
      expect(d.where.length, d.id).toBeGreaterThan(10)
      const pos = placeToAtlas(d.x, d.y)
      expect(pos.u, d.id).toBeGreaterThan(0)
      expect(pos.u, d.id).toBeLessThan(MAP_ATLAS.width)
      expect(pos.v, d.id).toBeGreaterThan(0)
      expect(pos.v, d.id).toBeLessThan(MAP_ATLAS.height)
    }
    for (const l of LEGENDARY_ANIMALS) {
      expect(isHuntId(l.id), l.id).toBe(true)
      expect(l.tips.length, l.id).toBeGreaterThan(0)
      expect(l.pay.length, l.id).toBeGreaterThan(3)
      const pos = placeToAtlas(l.x, l.y)
      expect(pos.u, l.id).toBeGreaterThan(0)
      expect(pos.v, l.id).toBeGreaterThan(0)
    }
  })

  it('liga decks 13–15 ao animal lendário correspondente e valida huntsDone no perfil', () => {
    expect(linkedHuntIds('deck-13').sort()).toEqual(['deck-13', 'leg-panther'])
    expect(linkedHuntIds('leg-panther').sort()).toEqual(['deck-13', 'leg-panther'])
    expect(linkedHuntIds('deck-1')).toEqual(['deck-1'])
    expect(linkedHuntIds('leg-karkinos')).toEqual(['leg-karkinos'])
    expect(isHuntDone(['leg-panther'], 'deck-13')).toBe(true)
    expect(isHuntDone(['deck-14'], 'leg-coyote')).toBe(true)
    expect(isHuntDone([], 'deck-1')).toBe(false)
    expect(isHuntId('deck-99')).toBe(false)
    expect(isHuntId('leg-fake')).toBe(false)

    const p = validateProfile({
      ...makeCleanProfile(),
      huntsDone: ['deck-1', 'deck-1', 'leg-karkinos', 'deck-99', 'leg-fake', 42, 'deck-13'],
    })
    expect(p?.huntsDone).toEqual(['deck-1', 'leg-karkinos', 'deck-13'])
    // Perfis antigos sem huntsDone ganham lista vazia.
    expect(validateProfile({ ...makeCleanProfile(), huntsDone: undefined })?.huntsDone).toEqual([])
  })

  it('checklist dos 38 animais: ids únicos, estáveis e ligados ao deck', () => {
    expect(HUNT_ANIMALS).toHaveLength(38)
    expect(HUNT_ANIMAL_IDS).toHaveLength(38)
    expect(new Set(HUNT_ANIMAL_IDS).size).toBe(38)
    for (const a of HUNT_ANIMALS) {
      expect(a.id, a.en).toMatch(/^animal-[a-z0-9-]+$/)
      expect(isHuntAnimalId(a.id), a.id).toBe(true)
      expect(HUNT_DECK_ANIMALS[a.deckId], a.id).toContain(a.id)
      expect(HUNT_ANIMAL_DECK[a.id], a.id).toBe(a.deckId)
    }
    expect(HUNT_DECK_ANIMALS['deck-1']).toEqual(['animal-whitetail-buck', 'animal-whitetail-doe'])
    expect(HUNT_DECK_ANIMALS['deck-13']).toEqual(['animal-unique-panther'])
    expect(HUNT_DECK_ANIMALS['deck-14']).toEqual(['animal-unique-coyote'])
    expect(HUNT_DECK_ANIMALS['deck-15']).toEqual(['animal-unique-white-fox'])
    expect(Object.keys(HUNT_DECK_ANIMALS)).toHaveLength(15)
    expect(isHuntAnimalId('animal-fake')).toBe(false)
    expect(isHuntAnimalId('deck-1')).toBe(false)
    // Todo deck tem pelo menos um animal e todo animal tem arma/valor coerentes.
    for (const d of TARGET_DECKS) {
      const ids = HUNT_DECK_ANIMALS[d.id]
      expect(ids, d.id).toHaveLength(d.animals.length)
      expect(ids.every((id) => isHuntAnimalId(id)), d.id).toBe(true)
    }
    // Círculos das zonas aproximadas no mapa (raios em pixels do atlas).
    expect(HUNT_ZONE_RADIUS.deck).toBeGreaterThan(HUNT_ZONE_RADIUS.legendary)
    expect(HUNT_ZONE_RADIUS.legendary).toBeGreaterThan(30)
    expect(HUNT_ZONE_RADIUS.deck).toBeLessThan(140)
    // Vínculo deck 13–15 ↔ lendário correspondente.
    expect(LEGENDARY_BY_DECK['deck-13']).toBe('leg-panther')
    expect(LEGENDARY_BY_DECK['deck-14']).toBe('leg-coyote')
    expect(LEGENDARY_BY_DECK['deck-15']).toBe('leg-white-fox')
  })

  it('valida huntedAnimals no perfil, migra decks concluídos e aceita lista vazia', () => {
    const p = validateProfile({
      ...makeCleanProfile(),
      huntedAnimals: [
        'animal-whitetail-buck',
        'animal-whitetail-buck',
        'animal-unique-white-fox',
        'animal-fake',
        42,
        'deck-1',
      ],
    })
    expect(p?.huntedAnimals).toEqual(['animal-whitetail-buck', 'animal-unique-white-fox'])
    // Lista vazia explícita é respeitada (mesmo com deck concluído).
    const empty = validateProfile({
      ...makeCleanProfile(),
      huntsDone: ['deck-1'],
      huntedAnimals: [],
    })
    expect(empty?.huntedAnimals).toEqual([])
    // Perfil da v0.16.0 (sem o campo): animais dos decks concluídos entram marcados.
    const old = validateProfile({
      ...makeCleanProfile(),
      huntsDone: ['deck-1', 'leg-karkinos', 'deck-15'],
      huntedAnimals: undefined,
    })
    expect(old?.huntedAnimals.sort()).toEqual(
      ['animal-whitetail-buck', 'animal-whitetail-doe', 'animal-unique-white-fox'].sort(),
    )
  })

  it('contadores de 100% “Caçadas do Bret” e “Espécies estudadas” são automáticos na tela de progresso', () => {
    const bret = counters100.find((c) => c.id === 'bret-hunts')
    const life = counters100.find((c) => c.id === 'wildlife')
    expect(bret?.target).toBe(15)
    expect(bret?.auto).toBe(true)
    expect(life?.target).toBe(100)
    expect(life?.auto).toBe(true)
    expect(life?.link?.href).toBe('#/fauna')
    expect(counters100.filter((c) => c.auto).map((c) => c.id)).toEqual(['wildlife', 'bret-hunts'])
  })

  it('busca global acha deck e animal lendário e filtra pelo tipo caça', () => {
    const pantera = searchAll('Pantera Única', 24, 'caca')
    expect(pantera.some((r) => r.id === 'caca:leg-panther' && r.href === '#/cacas?hunt=leg-panther')).toBe(true)
    expect(pantera.every((r) => r.kind === 'caca')).toBe(true)
    const deck15 = searchAll('Snapmatic White Fox').filter((r) => r.kind === 'caca')
    expect(deck15.some((r) => r.id === 'caca:deck-15' && r.href === '#/cacas?deck=15')).toBe(true)
    expect(deck15.some((r) => r.id === 'caca:leg-white-fox' && r.href === '#/cacas?hunt=leg-white-fox')).toBe(true)
    expect(searchAll('Karkinos', 24, 'caca').some((r) => r.id === 'caca:leg-karkinos')).toBe(true)
    expect(searchAll('Whitetail Buck', 24, 'caca').some((r) => r.id === 'caca:deck-1')).toBe(true)
  })
})

describe('fauna e peixes (v0.18.0)', () => {
  it('catálogo tem 61 animais de caça + 35 peixes, ids estáveis e bandeiras coerentes', () => {
    expect(FAUNA_ANIMAL_NAMES).toHaveLength(61)
    expect(FAUNA_FISH_NAMES).toHaveLength(35)
    expect(FAUNA_TOTAL).toBe(96)
    expect(FAUNA_IDS).toHaveLength(96)
    expect(new Set(FAUNA_IDS).size).toBe(96)
    expect(FAUNA_ANIMALS).toHaveLength(61)
    expect(FAUNA_FISH).toHaveLength(35)
    expect(FAUNA).toHaveLength(96)
    expect(FAUNA_BY_ID.size).toBe(96)
    expect(FAUNA_COUNTS).toMatchObject({
      animals: 61,
      fish: 35,
      total: 96,
      rare: 17,
      unique: 8,
      fresh: 10,
      salt: 25,
      small: 12,
      medium: 13,
      large: 9,
      candy: 1,
    })
    for (const a of FAUNA_ANIMALS) {
      expect(a.id, a.en).toBe(faunaAnimalId(a.en))
      expect(isFaunaAnimalId(a.id), a.id).toBe(true)
      expect(isFaunaFishId(a.id), a.id).toBe(false)
      expect(isFaunaId(a.id), a.id).toBe(true)
      expect(a.kind).toBe('animal')
      expect(a.name.length, a.en).toBeGreaterThan(2)
      expect(a.where.length, a.en).toBeGreaterThan(8)
      expect(a.tips.length, a.en).toBeGreaterThan(0)
      expect(a.weapon, a.en).toBeTruthy()
      expect(FAUNA_CATEGORIES.some((c) => c.id === a.category), a.en).toBe(true)
      expect(a.spotId ? FAUNA_SPOT_BY_ID.has(a.spotId) : true, a.en).toBe(true)
    }
    for (const f of FAUNA_FISH) {
      expect(f.id, f.en).toBe(faunaFishId(f.en))
      expect(isFaunaFishId(f.id), f.id).toBe(true)
      expect(isFaunaAnimalId(f.id), f.id).toBe(false)
      expect(f.kind).toBe('fish')
      expect(['fresh', 'salt']).toContain(f.water)
      expect(['small', 'medium', 'large', 'candy']).toContain(f.lure)
      expect(f.where.length, f.en).toBeGreaterThan(4)
      expect(f.tips.length, f.en).toBeGreaterThan(1)
      expect(f.spotId && FAUNA_SPOT_BY_ID.has(f.spotId), f.en).toBe(true)
    }
    expect(FAUNA_ANIMAL_NAMES).toContain('Albino American Alligator')
    expect(FAUNA_ANIMALS[0].en).toBe('Whitetail Deer')
    expect(FAUNA_ANIMALS[60].en).toBe('Unique Panther')
    expect(FAUNA_FISH[0].en).toBe('American Eel')
    expect(FAUNA_FISH[34].en).toBe('Yellowtail Snapper')
    expect(
      FAUNA_ANIMALS.filter((a) => a.category === 'unique').every(
        (a) => a.unique && a.huntHref && a.legendMapHref,
      ),
    ).toBe(true)
    expect(isFaunaId('fauna-fish-fake')).toBe(false)
    expect(isFaunaId('deck-1')).toBe(false)
    expect(lureLabel('small', 'fresh')).toBe('Isca pequena de água doce')
    expect(lureLabel('medium', 'salt')).toBe('Isca média de água salgada')
    expect(lureLabel('candy', 'fresh')).toBe('Isca Candy Cane')
  })

  it('herda fichas das caças (42 animais) e pontos do mapa cobrem as 96 espécies', () => {
    expect(FAUNA_ANIMALS.filter((a) => a.pay)).toHaveLength(42) // 34 dos decks 1–12 + 8 únicos
    expect(FAUNA_ANIMALS.filter((a) => a.huntHref)).toHaveLength(42)
    const whitetail = FAUNA_ANIMALS.find((a) => a.en === 'Whitetail Deer')
    expect(whitetail?.name).toContain('Cariacu')
    expect(whitetail?.pay).toContain('380')
    expect(whitetail?.huntHref).toBe('#/cacas?deck=1')
    const otter = FAUNA_ANIMALS.find((a) => a.en === 'White River Otter')
    expect(otter?.rare).toBe(true)
    expect(otter?.pay).toBeTruthy()
    const panther = FAUNA_ANIMALS.find((a) => a.en === 'Unique Panther')
    expect(panther?.weapon).toBe('SM-69')
    expect(panther?.huntHref).toBe('#/cacas?hunt=leg-panther')
    expect(panther?.legendMapHref).toBe('#/mapa?hunt=leg-panther')
    expect(
      FAUNA_CATEGORIES.reduce((n, c) => n + FAUNA_ANIMALS.filter((a) => a.category === c.id).length, 0),
    ).toBe(61)
    expect(FAUNA_SPOTS).toHaveLength(30)
    expect(FAUNA_SPOT_BY_ID.size).toBe(30)
    for (const s of FAUNA_SPOTS) {
      expect(FAUNA_SPOTS.filter((x) => x.id === s.id)).toHaveLength(1)
      expect(faunaAtSpot(s.id).length, s.id).toBeGreaterThan(0)
      expect(s.href).toBe(`#/fauna?spot=${s.id}`)
      expect(s.where.length, s.id).toBeGreaterThan(10)
      const pos = placeToAtlas(s.x, s.y)
      expect(pos.u, s.id).toBeGreaterThan(0)
      expect(pos.u, s.id).toBeLessThan(MAP_ATLAS.width)
      expect(pos.v, s.id).toBeGreaterThan(0)
      expect(pos.v, s.id).toBeLessThan(MAP_ATLAS.height)
    }
    const fishSpots = new Set(FAUNA_FISH.map((f) => f.spotId))
    expect(fishSpots.size).toBeGreaterThanOrEqual(20)
    expect(FAUNA.filter((e) => !e.unique).every((e) => !!e.spotId)).toBe(true)
    expect(FAUNA_ANIMALS.filter((a) => a.unique).every((a) => !!a.legendMapHref)).toBe(true)
    expect(FAUNA_SPOTS.filter((s) => s.kind === 'land')).toHaveLength(3)
    expect(FAUNA_SPOTS.filter((s) => s.kind === 'fresh')).toHaveLength(9)
    expect(FAUNA_SPOTS.filter((s) => s.kind === 'salt')).toHaveLength(18)
  })

  it('valida faunaDone/faunaOther, migra o contador manual e recalcula os contadores automáticos', () => {
    const p = validateProfile({
      ...makeCleanProfile(),
      faunaDone: ['fauna-fish-largemouth-bass', 'fauna-animal-cane-toad', 'fauna-fish-largemouth-bass', 'fauna-fake', 42],
      faunaOther: 12.9,
    })
    expect(p?.faunaDone).toEqual(['fauna-fish-largemouth-bass', 'fauna-animal-cane-toad'])
    expect(p?.faunaOther).toBe(12)
    expect(p?.checklist.counters.wildlife).toBe(14)
    expect(validateProfile({ ...makeCleanProfile(), faunaOther: 999 })?.faunaOther).toBe(100)
    expect(validateProfile({ ...makeCleanProfile(), faunaOther: -5 })?.faunaOther).toBe(0)
    expect(
      validateProfile({ ...makeCleanProfile(), faunaDone: FAUNA_IDS, faunaOther: 20 })?.checklist.counters.wildlife,
    ).toBe(100)
    // Perfil antigo (v0.17.0): sem faunaDone/faunaOther, o valor manual de wildlife vira faunaOther
    const oldRaw = { ...makeCleanProfile(), checklist: { counters: { waink: 200, wildlife: 57 }, checks: [] } }
    delete (oldRaw as Record<string, unknown>).faunaDone
    delete (oldRaw as Record<string, unknown>).faunaOther
    const old = validateProfile(oldRaw)
    expect(old?.faunaDone).toEqual([])
    expect(old?.faunaOther).toBe(57)
    expect(old?.checklist.counters.wildlife).toBe(57)
    // Lista vazia explícita de fauna não é confundida com perfil antigo
    const fresh = validateProfile({
      ...makeCleanProfile(),
      checklist: { counters: { wildlife: 57 }, checks: [] },
      faunaDone: [],
      faunaOther: 0,
    })
    expect(fresh?.faunaOther).toBe(0)
    expect(fresh?.checklist.counters.wildlife).toBeUndefined()
    // bret-hunts também é derivado de huntsDone no validate
    const hunts = validateProfile({
      ...makeCleanProfile(),
      huntsDone: ['deck-1', 'deck-13', 'leg-karkinos'],
      checklist: { counters: { 'bret-hunts': 99 }, checks: [] },
    })
    expect(hunts?.checklist.counters['bret-hunts']).toBe(2)
  })

  it('busca global acha fauna por nome PT/EN, isca e filtra pelo tipo Fauna', () => {
    const bass = searchAll('Largemouth Bass', 24, 'fauna')
    expect(
      bass.some(
        (r) =>
          r.id === 'fauna:fauna-fish-largemouth-bass' &&
          r.href === '#/fauna?item=fauna-fish-largemouth-bass' &&
          /Peixe/.test(r.subtitle),
      ),
    ).toBe(true)
    expect(bass.every((r) => r.kind === 'fauna')).toBe(true)
    expect(searchAll('Achigã', 24, 'fauna').some((r) => r.id === 'fauna:fauna-fish-largemouth-bass')).toBe(true)
    expect(
      searchAll('Cariacu Malhado', 24, 'fauna').some(
        (r) => r.id === 'fauna:fauna-animal-piebald-whitetail-buck' && /raro/.test(r.subtitle),
      ),
    ).toBe(true)
    expect(searchAll('candy cane', 24, 'fauna').some((r) => r.id === 'fauna:fauna-fish-candy-fish')).toBe(true)
    expect(searchAll('Karkinos', 24, 'fauna')).toEqual([])
  })
})

describe('qualidade da carcaça e rota por região (v0.19.0)', () => {
  it('rota sugerida cobre os 15 Target Decks em 7 paradas, sem repetir nem faltar deck', () => {
    expect(HUNT_ROUTE).toHaveLength(7)
    expect(HUNT_ROUTE.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6, 7])
    const ids = HUNT_ROUTE.flatMap((s) => s.deckIds)
    expect(ids).toHaveLength(15)
    expect(new Set(ids).size).toBe(15)
    expect([...ids].sort()).toEqual(TARGET_DECKS.map((d) => d.id).sort())
    for (const s of HUNT_ROUTE) {
      expect(s.name.length, s.id).toBeGreaterThan(5)
      expect(s.region.length, s.id).toBeGreaterThan(4)
      expect(s.tip.length, s.id).toBeGreaterThan(15)
      expect(s.deckIds.length, s.id).toBeGreaterThan(0)
      for (const d of s.deckIds) {
        expect(HUNT_ROUTE_STOP[d]?.id, d).toBe(s.id)
        expect(HUNT_ROUTE_STOP[d]?.order, d).toBe(s.order)
        expect(HUNT_ROUTE_POS[d], d).toBeGreaterThanOrEqual(0)
      }
    }
    const positions = Object.values(HUNT_ROUTE_POS).sort((a, b) => a - b)
    expect(new Set(positions).size).toBe(15)
    const ordered = Object.entries(HUNT_ROUTE_POS).sort((a, b) => a[1] - b[1]).map(([id]) => id)
    expect(ordered[0]).toBe('deck-4') // começa em Port Gellhorn/Frogswater
    expect(ordered[14]).toBe('deck-13') // termina na Pantera Única (Belpoint/Capri)
    expect(HUNT_ROUTE[0].deckIds).toEqual(['deck-4'])
    expect(HUNT_ROUTE[6].deckIds).toEqual(['deck-9', 'deck-13'])
    // todos os 15 ids de deck conhecidos estão na rota
    for (const d of TARGET_DECKS) expect(HUNT_ROUTE_POS[d.id], d.id).toBeDefined()
  })

  it('valida huntQuality (P/G) por animal e lendário, ignora ids/valores inválidos e perfis antigos ganham {}', () => {
    const p = validateProfile({
      ...makeCleanProfile(),
      huntsDone: ['deck-1', 'leg-karkinos'],
      huntedAnimals: ['animal-whitetail-buck', 'animal-whitetail-doe'],
      huntQuality: {
        'animal-whitetail-buck': 'pristine',
        'animal-whitetail-doe': 'good',
        'leg-karkinos': 'pristine',
        'leg-panther': 'good',
        'deck-1': 'pristine',
        'animal-fake': 'pristine',
        'leg-fake': 'good',
        'fauna-fish-bluegill': 'pristine',
        'animal-wild-boar': 'ruined',
        'animal-northern-coyote': null,
      },
    })
    expect(p?.huntQuality).toEqual({
      'animal-whitetail-buck': 'pristine',
      'animal-whitetail-doe': 'good',
      'leg-karkinos': 'pristine',
      'leg-panther': 'good',
    })
    expect(validateProfile({ ...makeCleanProfile(), huntQuality: undefined })?.huntQuality).toEqual({})
    expect(validateProfile({ ...makeCleanProfile(), huntQuality: 'lixo' })?.huntQuality).toEqual({})
    expect(validateProfile({ ...makeCleanProfile(), huntQuality: [] })?.huntQuality).toEqual({})
    expect(validateProfile({ ...makeCleanProfile(), huntQuality: null })?.huntQuality).toEqual({})
  })
})

describe('mapa 3.0 (favoritos, notas e agrupamento)', () => {
  it('ids de fauna no mapa batem com os 30 pontos e isFaunaSpotId/isMapEntityId validam', () => {
    expect(FAUNA_SPOT_IDS).toHaveLength(30)
    expect([...FAUNA_SPOT_IDS].sort()).toEqual(FAUNA_SPOTS.map((s) => s.id).sort())
    for (const s of FAUNA_SPOTS) expect(isFaunaSpotId(s.id), s.id).toBe(true)
    expect(isFaunaSpotId('L16')).toBe(false)
    for (const id of ['L1', 'L16', 'L1000', 'randy-thrax', 'deck-1', 'leg-karkinos', 'mount-kalaga', 'grassrivers', 'lake-leonida']) {
      expect(isMapEntityId(id), id).toBe(true)
    }
    for (const id of ['', 'L', 'L12345', 'Lx', 'randy-fake', 'deck-99', 'leg-fake', 'fauna-fish-bluegill', 'animal-whitetail-buck', 'l16', 'Mount-Kalaga']) {
      expect(isMapEntityId(id), id).toBe(false)
    }
  })

  it('valida mapFav/mapNotes (ordem preservada, ids e textos saneados) e perfis antigos ganham vazio', () => {
    const longNote = '  ' + 'x'.repeat(320) + '  '
    const p = validateProfile({
      ...makeCleanProfile(),
      mapFav: ['L16', 'randy-thrax', 'L16', 'deck-1', 'leg-karkinos', 'mount-kalaga', 'lugar-fake', 42, 'fauna-fish-bluegill', 'L12345'],
      mapNotes: {
        L16: '  Comprar terno aqui  ',
        'randy-thrax': longNote,
        'deck-1': '   ',
        'mount-kalaga': 'caçar à noite',
        'lugar-fake': 'nota inválida',
        'leg-karkinos': 123,
      },
    })
    expect(p?.mapFav).toEqual(['L16', 'randy-thrax', 'deck-1', 'leg-karkinos', 'mount-kalaga'])
    expect(p?.mapNotes['L16']).toBe('Comprar terno aqui')
    expect(p?.mapNotes['randy-thrax']).toHaveLength(280)
    expect(p?.mapNotes['deck-1']).toBeUndefined()
    expect(p?.mapNotes['mount-kalaga']).toBe('caçar à noite')
    expect(p?.mapNotes['lugar-fake']).toBeUndefined()
    expect(p?.mapNotes['leg-karkinos']).toBeUndefined()
    expect(Object.keys(p?.mapNotes ?? {})).toHaveLength(3)
    const old = validateProfile({ ...makeCleanProfile(), mapFav: undefined, mapNotes: undefined })
    expect(old?.mapFav).toEqual([])
    expect(old?.mapNotes).toEqual({})
    const junk = validateProfile({ ...makeCleanProfile(), mapFav: 'lixo', mapNotes: [] })
    expect(junk?.mapFav).toEqual([])
    expect(junk?.mapNotes).toEqual({})
  })
})

describe('link de transferência do save', () => {
  it('empacota e desempacota o perfil preservando os dados', async () => {
    const p = makeAuthorProfile()
    p.checklist = { counters: { waink: 150, garages: 4 }, checks: ['postgame'] }
    p.seenVersion = '0.6.1'
    p.randyDone = ['randy-thrax']
    p.huntQuality = { 'animal-whitetail-buck': 'pristine', 'leg-panther': 'good' }
    p.mapFav = ['L16', 'randy-thrax', 'deck-1']
    p.mapNotes = { L16: 'nota do teste', 'deck-1': 'caçar depois' }
    p.choices = { 'hey-arnold': 'clean', 'bad-driver': 'harsh' }
    const code = await packProfile(p)
    expect(code.startsWith('1.')).toBe(true)
    expect(code.length).toBeLessThan(4000)
    expect(code.length).toBeLessThan(JSON.stringify(p).length)
    const round = await unpackProfile(code)
    expect(round).toEqual(p)
  })

  it('aceita o formato sem compressão (0.) e rejeita lixo/tamper', async () => {
    const p = makeCleanProfile()
    p.seenVersion = '0.7.0'
    const raw = '0.' + bytesToB64Url(new TextEncoder().encode(JSON.stringify(p)))
    const round = await unpackProfile(raw)
    expect(round?.setupDone).toBe(false)
    expect(round?.seenVersion).toBe('0.7.0')
    const bads = [
      '',
      'lixo',
      '1.',
      '2.abc',
      '1.@@@',
      '0.' + bytesToB64Url(new TextEncoder().encode('não é json')),
      '1.' + bytesToB64Url(new Uint8Array([1, 2, 3])),
    ]
    for (const bad of bads) expect(await unpackProfile(bad), bad).toBeNull()
  })

  it('saneia dados inválidos no link e extrai/monta URLs', async () => {
    const dirty = {
      version: 1,
      origin: 'hacker',
      steps: { 'c1-1': true, x: 'sim' },
      checklist: { counters: { waink: 9999, fake: 1 }, checks: ['postgame', 'fake'] },
      seenVersion: 'x'.repeat(40),
    }
    const code = '0.' + bytesToB64Url(new TextEncoder().encode(JSON.stringify(dirty)))
    const p = await unpackProfile(code)
    expect(p).not.toBeNull()
    expect(p?.origin).toBe('proprio')
    expect(p?.checklist).toEqual({ counters: { waink: 200 }, checks: ['postgame'] })
    expect(p?.seenVersion).toBeUndefined()
    expect(transferUrl('https://exemplo.test', '/leonida-hq/', '1.abc')).toBe(
      'https://exemplo.test/leonida-hq/#/backup?perfil=1.abc',
    )
    expect(transferCodeFromHash('#/backup?perfil=1.abc')).toBe('1.abc')
    expect(transferCodeFromHash('#/backup?perfil=1.abc&x=1')).toBe('1.abc')
    expect(transferCodeFromHash('#/backup')).toBeNull()
    expect(transferCodeFromHash('#/mapa?place=L16')).toBeNull()
    const bytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255])
    expect(Array.from(b64UrlToBytes(bytesToB64Url(bytes)) ?? [])).toEqual(Array.from(bytes))
    expect(b64UrlToBytes('@@@')).toBeNull()
  })
})

describe('perfis neste navegador', () => {
  it('cria o container inicial com nome padrão e saneia nomes', () => {
    const p = makeAuthorProfile()
    const s = createStore(p, { id: 'p1', name: '  João   da Silva ', now: '2026-12-22T00:00:00.000Z' })
    expect(s.activeId).toBe('p1')
    expect(s.profiles).toHaveLength(1)
    expect(s.profiles[0].name).toBe('João da Silva')
    expect(s.profiles[0].createdAt).toBe('2026-12-22T00:00:00.000Z')
    expect(activeEntry(s).profile).toBe(p)
    expect(createStore().profiles[0].name).toBe('Meu save')
    expect(sanitizeProfileName('   ')).toBe('Meu save')
    expect(sanitizeProfileName(42)).toBe('Meu save')
    expect(sanitizeProfileName('x'.repeat(50))).toHaveLength(32)
    expect(newProfileId().startsWith('p-')).toBe(true)
    expect(newProfileId()).not.toBe(newProfileId())
  })

  it('adiciona perfis com nomes únicos, ativa o novo e respeita o limite de 8', () => {
    let s = createStore(makeCleanProfile(), { id: 'p1' })
    expect(nextProfileName(s)).toBe('Save 2')
    const r = addProfile(s, { id: 'p2', profile: makeCleanProfile() })!
    expect(r.store.profiles.map((e) => e.name)).toEqual(['Meu save', 'Save 2'])
    expect(r.store.activeId).toBe('p2')
    expect(nextProfileName(r.store)).toBe('Save 3')
    const withSave3 = addProfile(r.store, { id: 'p3', profile: makeCleanProfile() })!.store
    expect(nextProfileName(withSave3)).toBe('Save 4')
    const dupName = addProfile(r.store, { id: 'p4', name: 'Meu save', profile: makeCleanProfile() })!
    expect(dupName.store.profiles.find((e) => e.id === 'p4')?.name).toBe('Meu save (2)')
    expect(addProfile(r.store, { id: 'p2', profile: makeCleanProfile() })).toBeNull()
    expect(uniqueProfileName(r.store, 'Save 2')).toBe('Save 2 (2)')

    let big = createStore(makeCleanProfile(), { id: 'p1' })
    for (let i = 2; i <= MAX_PROFILES; i++) {
      big = addProfile(big, { id: `p${i}`, name: `P${i}`, profile: makeCleanProfile() })!.store
    }
    expect(big.profiles).toHaveLength(8)
    expect(addProfile(big, { id: 'p9', profile: makeCleanProfile() })).toBeNull()
    expect(switchActive(big, 'p1').activeId).toBe('p1')
    expect(switchActive(big, 'nope')).toBe(big)
  })

  it('renomeia com saneamento e sufixo quando o nome já existe', () => {
    let s = createStore(makeCleanProfile(), { id: 'p1' })
    s = addProfile(s, { id: 'p2', profile: makeCleanProfile() })!.store
    s = renameProfile(s, 'p1', '  Jogo   principal ')
    expect(s.profiles.find((e) => e.id === 'p1')?.name).toBe('Jogo principal')
    expect(s.profiles.find((e) => e.id === 'p1')?.updatedAt).toBeTruthy()
    const r = renameProfile(s, 'p2', 'Jogo principal')
    expect(r.profiles.find((e) => e.id === 'p2')?.name).toBe('Jogo principal (2)')
    expect(renameProfile(r, 'p2', 'Jogo principal (2)')).toBe(r)
    expect(renameProfile(r, 'p2', '   ').profiles.find((e) => e.id === 'p2')?.name).toBe('Jogo principal (2)')
    expect(renameProfile(r, 'x', 'A')).toBe(r)
  })

  it('duplica com cópia profunda, nome "(cópia)" e passa a usar a cópia', () => {
    const author = makeAuthorProfile()
    const s = createStore(author, { id: 'p1', name: 'Principal' })
    const copy = duplicateProfile(s, 'p1', 'p2', '2026-12-22T01:00:00.000Z')!
    expect(copy.store.profiles).toHaveLength(2)
    expect(copy.store.activeId).toBe('p2')
    const cloned = copy.store.profiles.find((e) => e.id === 'p2')!
    expect(cloned.name).toBe('Principal (cópia)')
    expect(cloned.profile).toEqual(author)
    expect(cloned.profile).not.toBe(author)
    cloned.profile.steps['novo'] = true
    expect(author.steps['novo']).toBeUndefined()
    const copy2 = duplicateProfile(copy.store, 'p1', 'p3')!
    expect(copy2.store.profiles.find((e) => e.id === 'p3')?.name).toBe('Principal (cópia) (2)')
    expect(duplicateProfile(s, 'nope', 'p9')).toBeNull()
    expect(duplicateProfile(s, 'p1', 'p1')).toBeNull()
  })

  it('remove perfis sem nunca apagar o último e troca o ativo quando preciso', () => {
    const base = createStore(makeCleanProfile(), { id: 'p1', name: 'A' })
    let s = addProfile(base, { id: 'p2', name: 'B', profile: makeCleanProfile() })!.store
    const removedInactive = removeProfile(s, 'p1')
    expect(removedInactive.activeId).toBe('p2')
    expect(removedInactive.profiles.map((e) => e.id)).toEqual(['p2'])
    s = addProfile(s, { id: 'p3', name: 'C', profile: makeCleanProfile() })!.store
    const removedActive = removeProfile(s, 'p3')
    expect(removedActive.activeId).toBe('p1')
    expect(removedActive.profiles.map((e) => e.id)).toEqual(['p1', 'p2'])
    expect(removeProfile(base, 'p1')).toBe(base)
    expect(removeProfile(s, 'nope')).toBe(s)
  })

  it('importa backup como perfil novo já configurado', () => {
    const store = createStore(makeCleanProfile(), { id: 'p1' })
    const author = makeAuthorProfile()
    author.setupDone = false
    const res = importProfileAsNew(store, author, { id: 'p2' })!
    expect(res.store.activeId).toBe('p2')
    const imported = res.store.profiles.find((e) => e.id === 'p2')!
    expect(imported.name).toBe('Backup recebido')
    expect(imported.profile.setupDone).toBe(true)
    expect(imported.profile.steps).toEqual(author.steps)
    const res2 = importProfileAsNew(res.store, author, { id: 'p3' })!
    expect(res2.store.profiles.find((e) => e.id === 'p3')?.name).toBe('Backup recebido (2)')
    expect(importProfileAsNew(store, author, { id: 'p4', name: 'Do celular' })!.store.profiles.find((e) => e.id === 'p4')?.name).toBe('Do celular')
  })

  it('normaliza container salvo: ids, nomes, perfis inválidos e activeId', () => {
    expect(normalizeStore(null)).toBeNull()
    expect(normalizeStore({ version: 2, profiles: [] })).toBeNull()
    expect(normalizeStore({ version: 1, profiles: 'x' })).toBeNull()
    expect(normalizeStore({ version: 1, profiles: [] })).toBeNull()
    expect(normalizeStore({ version: 1, profiles: [{ id: 'p1', profile: { version: 2 } }] })).toBeNull()

    const a = makeCleanProfile()
    const b = makeAuthorProfile()
    const raw = {
      version: 1,
      activeId: 'missing',
      profiles: [
        { id: 'p1', name: '  João  ', createdAt: '2026-12-22T00:00:00.000Z', profile: a },
        { id: 'p1', name: 'Duplicado', createdAt: 'x', profile: b },
        { id: 'p2', name: 'João', createdAt: 123, profile: b },
        { id: 'p3', name: '', createdAt: '', profile: { version: 2 } },
        { id: 'p4', name: 'x'.repeat(60), createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z', profile: a },
      ],
    }
    const n = normalizeStore(raw)!
    expect(n.profiles.map((e) => e.id)).toEqual(['p1', 'p2', 'p4'])
    expect(n.profiles.map((e) => e.name)).toEqual(['João', 'João (2)', 'x'.repeat(32)])
    expect(n.activeId).toBe('p1')
    expect(n.profiles[1].createdAt.length).toBeGreaterThanOrEqual(10)
    expect(n.profiles[2].updatedAt).toBe('2026-01-02T00:00:00.000Z')
    expect(normalizeStore({ ...raw, activeId: 'p4' })?.activeId).toBe('p4')

    const many = { version: 1, activeId: 'id-1', profiles: Array.from({ length: 12 }, (_, i) => ({ id: `id-${i + 1}`, name: `Perfil ${i + 1}`, profile: a })) }
    const capped = normalizeStore(many)!
    expect(capped.profiles).toHaveLength(MAX_PROFILES)
    expect(capped.profiles[0].id).toBe('id-1')
  })

  it('storage: migra o save único antigo, prioriza o container e espelha o ativo', () => {
    const mem = new Map<string, string>()
    const fake = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, String(v))
      },
    }
    const g = globalThis as unknown as { window?: unknown }
    const prev = g.window
    g.window = { localStorage: fake }
    try {
      const fresh = loadStore()
      expect(fresh.profiles).toHaveLength(1)
      expect(fresh.profiles[0].name).toBe('Meu save')
      expect(fresh.profiles[0].profile.setupDone).toBe(false)

      // formato antigo (save único) → migra para "Meu save"
      mem.set(PROFILE_KEY, JSON.stringify(makeAuthorProfile()))
      const migrated = loadStore()
      expect(migrated.profiles).toHaveLength(1)
      expect(migrated.profiles[0].name).toBe('Meu save')
      expect(Object.keys(migrated.profiles[0].profile.steps).length).toBeGreaterThan(50)

      // salvar: container + espelho do perfil ativo
      const added = addProfile(migrated, { id: 'p2', name: 'Outro', profile: makeCleanProfile() })!.store
      saveStore(added)
      expect(JSON.parse(mem.get(PROFILES_KEY)!).profiles).toHaveLength(2)
      expect(JSON.parse(mem.get(PROFILE_KEY)!).origin).toBe('proprio')
      const loaded = loadStore()
      expect(loaded.activeId).toBe('p2')
      expect(loaded.profiles).toHaveLength(2)
      expect(loadProfile().myCars).toEqual([])

      // espelho corrompido não derruba: container tem prioridade
      mem.set(PROFILE_KEY, '{lixo')
      expect(loadStore().profiles).toHaveLength(2)
      // container inválido cai para o espelho legado
      mem.set(PROFILES_KEY, '{lixo')
      mem.set(PROFILE_KEY, JSON.stringify(makeAuthorProfile()))
      expect(loadStore().profiles[0].profile.origin).toBe('autor')
    } finally {
      if (prev === undefined) Reflect.deleteProperty(globalThis, 'window')
      else g.window = prev
    }
  })
})

describe('verificador de escolhas e finais', () => {
  it('catálogo tem 7 decisões com ids únicos, missões existentes e textos', () => {
    expect(STORY_CHOICES).toHaveLength(7)
    expect(new Set(STORY_CHOICES.map((c) => c.id)).size).toBe(7)
    const missionsById = new Set(allMissions.map((m) => m.id))
    const perfis = STORY_CHOICES.filter((c) => c.area === 'perfil')
    const historia = STORY_CHOICES.filter((c) => c.area === 'historia')
    expect(perfis).toHaveLength(6)
    expect(historia).toHaveLength(1)
    for (const c of STORY_CHOICES) {
      expect(isChoiceId(c.id), c.id).toBe(true)
      expect(missionsById.has(c.mission), `${c.id} → ${c.mission}`).toBe(true)
      expect(c.chapter).toBeGreaterThanOrEqual(1)
      expect(c.chapter).toBeLessThanOrEqual(5)
      for (const text of [c.missionName, c.title, c.question, c.clean, c.harsh, c.cleanEffect, c.harshEffect]) {
        expect(text.length, c.id).toBeGreaterThan(6)
      }
      expect(c.clean).not.toBe(c.harsh)
    }
    expect(perfis.map((c) => c.id)).toEqual([
      'hey-arnold',
      'bad-driver',
      'close-surveillance',
      'delivery-method',
      'power-play',
      'vcia-takedown',
    ])
    expect(historia[0].id).toBe('dubious-provenance')
    expect(STORY_CHOICES.find((c) => c.id === 'hey-arnold')?.cleanEffect).toMatch(/10 mil/)
    expect(STORY_CHOICES.find((c) => c.id === 'bad-driver')?.harshEffect).toMatch(/20 mil/)
    expect(isChoiceId('nao-existe')).toBe(false)
    expect(isChoiceSide('clean')).toBe(true)
    expect(isChoiceSide('talvez')).toBe(false)
  })

  it('resume escolhas limpas, duras e não registradas com veredito do Perfil', () => {
    const empty = choiceSummary({})
    expect(empty).toMatchObject({
      total: 7,
      marked: 0,
      clean: 0,
      harsh: 0,
      unmarked: 7,
      profileTotal: 6,
      profileClean: 0,
      profileHarsh: 0,
      profileUnmarked: 6,
      storyTotal: 1,
      storyClean: 0,
      storyHarsh: 0,
      storyUnmarked: 1,
      verdict: 'vazio',
      harshIds: [],
    })

    const partial = choiceSummary({ 'hey-arnold': 'clean', 'bad-driver': 'clean' })
    expect(partial).toMatchObject({
      marked: 2,
      clean: 2,
      harsh: 0,
      unmarked: 5,
      profileClean: 2,
      profileUnmarked: 4,
      verdict: 'parcial',
    })
    expect(partial.harshIds).toEqual([])

    const harsh = choiceSummary({
      'hey-arnold': 'clean',
      'bad-driver': 'harsh',
      'power-play': 'harsh',
      'dubious-provenance': 'harsh',
    })
    expect(harsh).toMatchObject({
      marked: 4,
      clean: 1,
      harsh: 3,
      profileClean: 1,
      profileHarsh: 2,
      profileUnmarked: 3,
      storyHarsh: 1,
      verdict: 'atencao',
    })
    expect(harsh.harshIds).toEqual(['bad-driver', 'power-play', 'dubious-provenance'])

    const allProfileClean = choiceSummary({
      'hey-arnold': 'clean',
      'bad-driver': 'clean',
      'close-surveillance': 'clean',
      'delivery-method': 'clean',
      'power-play': 'clean',
      'vcia-takedown': 'clean',
    })
    expect(allProfileClean).toMatchObject({
      marked: 6,
      clean: 6,
      harsh: 0,
      unmarked: 1,
      profileClean: 6,
      profileUnmarked: 0,
      storyUnmarked: 1,
      verdict: 'limpo',
    })
    const withStoryHarsh = choiceSummary({
      'hey-arnold': 'clean',
      'bad-driver': 'clean',
      'close-surveillance': 'clean',
      'delivery-method': 'clean',
      'power-play': 'clean',
      'vcia-takedown': 'clean',
      'dubious-provenance': 'harsh',
    })
    expect(withStoryHarsh).toMatchObject({
      marked: 7,
      unmarked: 0,
      harsh: 1,
      storyHarsh: 1,
      profileHarsh: 0,
      verdict: 'limpo',
    })
    const dirty = choiceSummary({ 'nao-existe': 'clean', 'hey-arnold': 'talvez' as never })
    expect(dirty).toMatchObject({ marked: 0, verdict: 'vazio' })
  })

  it('valida, persiste, saneia no backup e zera no perfil limpo', () => {
    expect(makeCleanProfile().choices).toEqual({})
    expect(makeAuthorProfile().choices).toEqual({})
    expect(validateProfile({ version: 1 })?.choices).toEqual({})

    const p = makeAuthorProfile()
    p.choices = { 'hey-arnold': 'clean', 'bad-driver': 'harsh', 'dubious-provenance': 'clean' }
    const round = parseProfileJson(JSON.stringify(p))
    expect(round?.choices).toEqual(p.choices)

    const dirty = validateProfile({
      version: 1,
      choices: {
        'hey-arnold': 'clean',
        'bad-driver': 'talvez',
        'nao-existe': 'harsh',
        'power-play': 'harsh',
        'vcia-takedown': 7,
      },
    })
    expect(dirty?.choices).toEqual({ 'hey-arnold': 'clean', 'power-play': 'harsh' })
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

describe('desafios (v0.21.0)', () => {
  it('catálogo tem 80 desafios em 8 categorias × 10, números 1–10 e ids únicos', () => {
    expect(CHALLENGE_TOTAL).toBe(80)
    expect(CHALLENGE_FOR_TROPHY).toBe(50)
    expect(CHALLENGE_FOR_100).toBe(70)
    expect(CHALLENGE_CATEGORIES).toHaveLength(8)
    expect(CHALLENGE_CATEGORIES.map((c) => c.id)).toEqual([...CHALLENGE_CATEGORY_IDS])
    expect(CHALLENGES).toHaveLength(CHALLENGE_TOTAL)
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGE_TOTAL)
    expect(new Set(CHALLENGES.map((c) => c.name)).size).toBe(CHALLENGE_TOTAL)
    expect(CHALLENGE_IDS).toHaveLength(CHALLENGE_TOTAL)
    expect([...CHALLENGE_IDS].sort()).toEqual(CHALLENGES.map((c) => c.id).sort())
    expect(CHALLENGE_BY_ID.size).toBe(CHALLENGE_TOTAL)

    for (const cat of CHALLENGE_CATEGORIES) {
      const list = CHALLENGES.filter((c) => c.category === cat.id)
      expect(list, cat.id).toHaveLength(10)
      expect(list.map((c) => c.n), cat.id).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
      expect(challengeCategory(cat.id), cat.id).toBe(cat)
      for (const f of [cat.label, cat.en, cat.blurb, cat.icon, cat.reward5, cat.reward10]) {
        expect(f.length, cat.id).toBeGreaterThan(1)
      }
      expect(cat.reward5).not.toBe(cat.reward10)
      for (const c of list) {
        expect(isChallengeId(c.id), c.id).toBe(true)
        expect(CHALLENGE_BY_ID.get(c.id)?.name).toBe(c.name)
        expect(c.name.length, c.id).toBeGreaterThan(4)
        expect(c.namePt.length, c.id).toBeGreaterThanOrEqual(4)
        expect(c.requirement.length, c.id).toBeGreaterThan(10)
        expect(c.how.length, c.id).toBeGreaterThan(15)
        expect(Boolean(c.easy && c.hard), c.id).toBe(false)
      }
    }
    expect(CHALLENGE_STATS).toEqual({ total: 80, easy: 10, hard: 10 })
    expect(CHALLENGE_ALL_REWARD).toBe('Hauners P-996 Lazer')
    expect(CHALLENGE_MILESTONES.map((m) => m.need)).toEqual([50, 70, 80])
    expect(CHALLENGE_SOURCE_NOTE).toMatch(/PowerPyx/)

    expect(isChallengeId('ch-speed-kills')).toBe(true)
    for (const bad of ['', 'ch-fake', 'challenge', 'speed-kills', 'deck-1', 'CH-SPEED-KILLS']) {
      expect(isChallengeId(bad), bad).toBe(false)
    }
  })

  it('valida challengesDone (só ids conhecidos, sem duplicar) e perfis antigos ganham lista vazia', () => {
    expect(makeCleanProfile().challengesDone).toEqual([])
    expect(makeAuthorProfile().challengesDone).toEqual([])
    expect(validateProfile({ version: 1 })?.challengesDone).toEqual([])

    const p = validateProfile({
      ...makeCleanProfile(),
      challengesDone: [
        'ch-speed-kills',
        'ch-wacky',
        'ch-speed-kills',
        42,
        null,
        'ch-train-jump',
        'ch-mugging',
        'deck-1',
        'ch-fake',
      ],
    })
    expect(p?.challengesDone).toEqual(['ch-speed-kills', 'ch-train-jump', 'ch-mugging'])

    for (const bad of [undefined, null, 'lixo', {}, 7]) {
      expect(validateProfile({ ...makeCleanProfile(), challengesDone: bad })?.challengesDone).toEqual([])
    }
    // lista com 200 itens repetidos não estoura nem duplica
    const many = validateProfile({
      ...makeCleanProfile(),
      challengesDone: Array.from({ length: 200 }, (_, i) => [...CHALLENGE_IDS][i % 80]),
    })
    expect(many?.challengesDone).toHaveLength(80)
    expect(new Set(many?.challengesDone).size).toBe(80)
  })

  it('challengesDone viaja no backup JSON e no link de transferência', async () => {
    const p = makeCleanProfile()
    p.challengesDone = ['ch-speed-kills', 'ch-waink-locations', 'ch-zoologist']
    expect(parseProfileJson(JSON.stringify(p))?.challengesDone).toEqual(p.challengesDone)
    const code = await packProfile(p)
    expect(code.startsWith('1.')).toBe(true)
    expect(code.length).toBeLessThan(4000)
    const round = await unpackProfile(code)
    expect(round?.challengesDone).toEqual(p.challengesDone)
  })

  it('busca global acha desafio por nome EN/PT, requisito e filtra pelo tipo Desafios', () => {
    const speed = searchAll('Speed Kills', 24, 'desafio')
    expect(speed.every((r) => r.kind === 'desafio')).toBe(true)
    expect(
      speed.some(
        (r) =>
          r.id === 'desafio:ch-speed-kills' &&
          r.href === '#/desafios?item=ch-speed-kills' &&
          /Combate #1/.test(r.subtitle) &&
          /Mortes Rápidas/.test(r.title),
      ),
    ).toBe(true)
    expect(searchAll('Mortes Rápidas', 24, 'desafio').some((r) => r.id === 'desafio:ch-speed-kills')).toBe(true)
    expect(searchAll('Nest Egg', 24, 'desafio').some((r) => r.id === 'desafio:ch-nest-egg' && /difícil/.test(r.subtitle))).toBe(true)
    expect(searchAll('WAiNK Locations').some((r) => r.id === 'desafio:ch-waink-locations' && r.kind === 'desafio')).toBe(true)
    expect(searchAll('Speed Kills', 24, 'lugar').every((r) => r.kind === 'lugar')).toBe(true)
  })

  it('aba Desafios no menu (depois de 100%) com atalhos #/desafios, #/desafio e #/challenges', () => {
    const ids = TABS.map((t) => t.id)
    expect(ids).toContain('desafios')
    expect(ids.indexOf('desafios')).toBe(ids.indexOf('cem') + 1)
    expect(ids).toContain('randy')
    expect(tabFromHash('#/desafios')).toBe('desafios')
    expect(tabFromHash('#/desafios?item=ch-speed-kills')).toBe('desafios')
    expect(tabFromHash('#/desafio')).toBe('desafios')
    expect(tabFromHash('#/challenges')).toBe('desafios')
    expect(tabFromHash('#/nao-existe')).toBe('inicio')
  })
})

describe('pinos de serviço no mapa com o ícone e a cor do filtro (v0.21.0)', () => {
  it('os 8 serviços têm cor própria e repetem o desenho do chip do filtro, com pelo menos 1 lugar cada', () => {
    expect(MAP_SERVICE_FILTERS).toHaveLength(8)
    const colors = MAP_SERVICE_FILTERS.map((f) => MAP_SERVICE_COLORS[f.id])
    expect(colors.every((c) => /^#[0-9a-f]{6}$/i.test(c ?? ''))).toBe(true)
    expect(new Set(colors).size).toBe(8)
    for (const f of MAP_SERVICE_FILTERS) {
      expect(f.icon, f.id).toBe(MAP_SERVICE_ICONS[f.id])
      expect(f.icon.length, f.id).toBeGreaterThan(20)
      expect(PLACES.some((p) => f.match(p)), f.id).toBe(true)
    }
  })

  it('cada lugar recebe o ícone/cor do seu serviço; sem serviço cai na categoria; filtro ativo manda em todos', () => {
    const withService = PLACES.map((p) => ({ p, v: placeVisual(p) }))
    const svcIds = new Set(MAP_SERVICE_FILTERS.map((f) => f.id))
    for (const { p, v } of withService) {
      expect(v.icon.startsWith('M'), p.id).toBe(true)
      expect(v.color, p.id).toMatch(/^#[0-9a-f]{6}$/i)
      if (v.service) {
        expect(svcIds.has(v.service), `${p.id} → ${v.service}`).toBe(true)
        expect(v.icon, p.id).toBe(MAP_SERVICE_ICONS[v.service])
        expect(v.color, p.id).toBe(MAP_SERVICE_COLORS[v.service])
      } else {
        expect(v.icon, p.id).toBe(MAP_CAT_ICONS[p.c])
        expect(v.color, p.id).toBe(MAP_CAT_META[p.c].color)
      }
    }
    const serviced = withService.filter(({ v }) => v.service !== null)
    expect(serviced.length).toBeGreaterThan(30)
    const ids = new Set(serviced.map(({ v }) => v.service))
    expect([...ids].sort()).toEqual([...MAP_SERVICE_FILTERS.map((f) => f.id)].sort())

    // Ammu-Nation: é da categoria shop, mas o pino usa a mira (armas), não o carrinho da categoria
    const ammu = PLACES.find((p) => /ammu[- ]?nation/i.test(p.n))!
    expect(placeService(ammu)?.id).toBe('armas')
    expect(placeVisual(ammu)).toEqual({
      service: 'armas',
      icon: MAP_SERVICE_ICONS.armas,
      color: MAP_SERVICE_COLORS.armas,
    })
    expect(placeVisual(ammu).icon).not.toBe(MAP_CAT_ICONS[ammu.c])

    // com um filtro de serviço ativo, o pino usa o ícone/cor do filtro (mesmo em lugar de outro serviço)
    const policia = MAP_SERVICE_FILTERS.find((f) => f.id === 'policia')!
    const hospital = PLACES.find((p) => placeService(p)?.id === 'hospitais')!
    const overridden = placeVisual(hospital, policia)
    expect(overridden).toEqual({
      service: 'policia',
      icon: MAP_SERVICE_ICONS.policia,
      color: MAP_SERVICE_COLORS.policia,
    })
    expect(overridden.icon).toBe(policia.icon)

    // pelo menos um lugar de cada categoria sem serviço continua com o ícone da categoria
    const hotels = PLACES.filter((p) => p.c === 'hotel')
    expect(hotels.length).toBeGreaterThan(0)
    for (const h of hotels) {
      expect(placeVisual(h).service, h.id).toBeNull()
      expect(placeVisual(h).icon, h.id).toBe(MAP_CAT_ICONS.hotel)
      expect(placeVisual(h).color, h.id).toBe(MAP_CAT_META.hotel.color)
    }
  })
})

describe('roteiro e missões sincronizados (v0.22.0)', () => {
  it('liga 118 passos do Roteiro a 122 missões existentes, do mesmo capítulo, sem passos de save/checklist', () => {
    const stepByKey = new Map(roadmapSteps.map((s) => [s.key, s]))
    const missionById = new Map(allMissions.map((m) => [m.id, m]))
    const entries = Object.entries(ROADMAP_STEP_MISSIONS)
    expect(entries).toHaveLength(118)
    const linkedMissions = new Set<string>()
    let links = 0
    for (const [key, ids] of entries) {
      const step = stepByKey.get(key)
      expect(step, key).toBeDefined()
      expect(ids.length, key).toBeGreaterThan(0)
      expect(missionsForStep(key), key).toEqual(ids)
      for (const id of ids) {
        const m = missionById.get(id)
        expect(m, `${key} → ${id}`).toBeDefined()
        expect(m?.chapter ?? 4, `${key} → ${id}`).toBe(step?.chapter)
        expect(stepsForMission(id), id).toEqual([key])
        linkedMissions.add(id)
        links++
      }
    }
    expect(links).toBe(122)
    expect(linkedMissions.size).toBe(122)
    expect(Object.keys(MISSION_ROADMAP_STEPS)).toHaveLength(122)
    expect(missionsForStep('nao-existe')).toEqual([])
    expect(stepsForMission('nao-existe')).toEqual([])

    // todos os passos de save manual / checklist ficam de fora
    for (const s of roadmapSteps) {
      if (/^(save manual|checklist)/i.test(s.title)) expect(missionsForStep(s.key), `${s.key}: ${s.title}`).toEqual([])
    }
    // passos que não são missão (coleta, compras, extras, preparação, pós-jogo)
    for (const key of [
      'c1-11',
      'c1-12',
      'c1-19',
      'c1-34',
      'c2-13',
      'c2-14',
      'c2-17',
      'c2-18',
      'c3-2',
      'c3-29',
      'c3-30',
      'c3-31',
      'c3-32',
      '2',
      '13',
      '31',
      '33',
      '36',
      '37',
      '38',
      '39',
      '40',
      '41',
      'c5-1',
      'c5-2',
      'c5-3',
      'c5-4',
      'c5-13',
      'c5-16',
    ]) {
      expect(missionsForStep(key), key).toEqual([])
    }
    // exemplos de passos ligados (incluindo os que agrupam duas missões)
    expect(missionsForStep('c1-1')).toEqual(['c1-gone-fishing'])
    expect(missionsForStep('c1-24')).toEqual(['c1-deposit-cash-into-buckme', 'c1-save-for-the-future'])
    expect(missionsForStep('c2-3')).toEqual(['c2-girls-trip'])
    expect(missionsForStep('c3-33')).toEqual(['c3-the-cartel-heist'])
    expect(missionsForStep('1')).toEqual(['its-a-date'])
    expect(missionsForStep('4')).toEqual(['pay-abes-fee'])
    expect(missionsForStep('7')).toEqual(['passing-the-torch'])
    expect(missionsForStep('8')).toEqual(['backseat-pilot', 'petes-deliveries'])
    expect(missionsForStep('11')).toEqual(['delivery-day', 'collect-the-tempesta'])
    expect(missionsForStep('12')).toEqual(['bret', 'billy'])
    expect(missionsForStep('15')).toEqual(['blood-sweat-and-gear'])
    expect(missionsForStep('32')).toEqual(['vcia-takedown'])
    expect(missionsForStep('43')).toEqual(['starting-from-zero'])
    expect(missionsForStep('c5-15')).toEqual(['c5-the-end-of-the-road'])
    expect(stepsForMission('c2-girls-trip')).toEqual(['c2-3'])
    expect(stepsForMission('petes-deliveries')).toEqual(['8'])

    // todas as missões dos Cap. 1 e 5 têm passo; 40 missões ficam sem passo no Roteiro
    for (const m of allMissions.filter((x) => (x.chapter ?? 4) === 1 || (x.chapter ?? 4) === 5)) {
      expect(stepsForMission(m.id).length, m.id).toBeGreaterThan(0)
    }
    expect(allMissions.length - linkedMissions.size).toBe(40)
    // a primeira missão principal de cada capítulo (usada no fallback da sincronização) bate com o catálogo
    for (const ch of [1, 2, 3, 4, 5]) {
      expect(allMissions.find((m) => (m.chapter ?? 4) === ch && m.kind === 'main')?.id, `cap ${ch}`).toBe(
        FIRST_MAIN_BY_CHAPTER[ch],
      )
    }
  })

  it('resolveMission considera feita a missão cujo passo já está marcado (perfis antigos)', () => {
    const p = makeCleanProfile()
    const byId = (id: string) => allMissions.find((m) => m.id === id)!
    expect(p.missions['c1-gone-fishing']).toBe('open')
    p.steps['c1-1'] = true
    // o status salvo continua antigo…
    expect(p.missions['c1-gone-fishing']).toBe('open')
    // …mas o passo marcado vale como missão feita
    expect(resolveMission(p, byId('c1-gone-fishing'))).toBe('done')
    expect(resolveMission(p, byId('c1-gear-up'))).toBe('locked')
    // passo opcional e passo em lote
    p.steps['c1-7'] = true
    expect(resolveMission(p, byId('c1-get-shirleys-rum'))).toBe('done')
    p.steps['c1-24'] = true
    expect(resolveMission(p, byId('c1-deposit-cash-into-buckme'))).toBe('done')
    expect(resolveMission(p, byId('c1-save-for-the-future'))).toBe('done')
    // passo sem missão não interfere
    p.steps['c1-11'] = true
    expect(resolveMission(p, byId('c1-gear-up'))).toBe('locked')
    // missão sem passo ligado mantém o status salvo
    p.missions['ocean-beach'] = 'open'
    expect(resolveMission(p, byId('ocean-beach'))).toBe('open')
    // marcar o passo seguinte vale mesmo com o status salvo bloqueado
    p.steps['c1-2'] = true
    expect(resolveMission(p, byId('c1-gear-up'))).toBe('done')
    expect(p.missions['c1-gear-up']).toBe('locked')
  })

  it('applyStepToggle marca e desmarca as missões ligadas, inclusive passos em lote', () => {
    let p = makeCleanProfile()
    p = applyStepToggle(p, 'c1-1', true)
    expect(p.steps['c1-1']).toBe(true)
    expect(p.missions['c1-gone-fishing']).toBe('done')
    // passo sem missão só mexe no roteiro
    p = applyStepToggle(p, 'c1-11', true)
    expect(p.steps['c1-11']).toBe(true)
    expect(p.missions['c1-hey-arnold']).toBe('locked')
    // lote: c1-24 marca as duas missões
    p = applyStepToggle(p, 'c1-24', true)
    expect(p.steps['c1-24']).toBe(true)
    expect(p.missions['c1-deposit-cash-into-buckme']).toBe('done')
    expect(p.missions['c1-save-for-the-future']).toBe('done')
    // desmarcar c1-1 devolve Gone Fishing ao derivado (primeira principal → Disponível)
    p = applyStepToggle(p, 'c1-1', false)
    expect(p.steps['c1-1']).toBeUndefined()
    expect(p.missions['c1-gone-fishing']).toBe('open')
    expect(resolveMission(p, allMissions.find((m) => m.id === 'c1-gone-fishing')!)).toBe('open')
    // desmarcar c1-24 devolve as duas (opcionais) ao derivado
    p = applyStepToggle(p, 'c1-24', false)
    expect(p.missions['c1-deposit-cash-into-buckme']).toBe('locked')
    expect(p.missions['c1-save-for-the-future']).toBe('locked')
    // missão marcada como perdida continua perdida ao desmarcar o passo
    const lost = makeCleanProfile()
    lost.steps['c1-7'] = true
    lost.missions['c1-get-shirleys-rum'] = 'lost'
    const afterUncheck = applyStepToggle(lost, 'c1-7', false)
    expect(afterUncheck.missions['c1-get-shirleys-rum']).toBe('lost')
    expect(afterUncheck.steps['c1-7']).toBeUndefined()
  })

  it('applyMissionStatus marca o passo no Roteiro e desfaz ao sair de feito; missão sem passo só muda o status', () => {
    let p = makeCleanProfile()
    // missão sem passo no Roteiro
    p = applyMissionStatus(p, 'ocean-beach', 'done')
    expect(p.missions['ocean-beach']).toBe('done')
    expect(Object.keys(p.steps)).toEqual([])
    // missão ligada individual → marca o passo
    p = applyMissionStatus(p, 'c1-gear-up', 'done')
    expect(p.steps['c1-2']).toBe(true)
    expect(p.missions['c1-gear-up']).toBe('done')
    // lote: marcar uma missão marca o passo e a outra missão do passo
    p = applyMissionStatus(p, 'c1-deposit-cash-into-buckme', 'done')
    expect(p.steps['c1-24']).toBe(true)
    expect(p.missions['c1-save-for-the-future']).toBe('done')
    // sair de feito desmarca o passo e devolve a outra missão do passo ao derivado
    p = applyMissionStatus(p, 'c1-deposit-cash-into-buckme', 'locked')
    expect(p.steps['c1-24']).toBeUndefined()
    expect(p.missions['c1-deposit-cash-into-buckme']).toBe('locked')
    expect(p.missions['c1-save-for-the-future']).toBe('locked')
    expect(resolveMission(p, allMissions.find((m) => m.id === 'c1-save-for-the-future')!)).toBe('locked')
    // ligar pela outra missão do lote marca as duas de novo
    p = applyMissionStatus(p, 'c1-save-for-the-future', 'done')
    expect(p.steps['c1-24']).toBe(true)
    expect(p.missions['c1-deposit-cash-into-buckme']).toBe('done')
    // missão sem passo ligado só mexe no mapa de missões
    const notLinked = applyMissionStatus(p, 'nao-existe', 'done')
    expect(notLinked.steps).toEqual(p.steps)
    // Cap. 4 (chaves "1"…) com passos em lote
    let c4 = makeCleanProfile()
    c4 = applyMissionStatus(c4, 'backseat-pilot', 'done')
    expect(c4.steps['8']).toBe(true)
    expect(c4.missions['petes-deliveries']).toBe('done')
    c4 = applyMissionStatus(c4, 'bret', 'done')
    expect(c4.steps['12']).toBe(true)
    expect(c4.missions['billy']).toBe('done')
    // ida e volta: passo → missão feita → missão bloqueada desmarca o passo
    let c5 = makeCleanProfile()
    c5 = applyStepToggle(c5, 'c5-15', true)
    expect(resolveMission(c5, allMissions.find((m) => m.id === 'c5-the-end-of-the-road')!)).toBe('done')
    c5 = applyMissionStatus(c5, 'c5-the-end-of-the-road', 'locked')
    expect(c5.steps['c5-15']).toBeUndefined()
    expect(resolveMission(c5, allMissions.find((m) => m.id === 'c5-the-end-of-the-road')!)).toBe('locked')
  })
})
