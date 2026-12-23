import { isKnownCarId, presetIds } from '../data/allCars'
import { isChoiceId, isChoiceSide } from '../data/choices'
import { isChallengeId } from '../data/challengesMeta'
import { isFaunaId, isFaunaSpotId } from '../data/faunaMeta'
import { HUNT_DECK_ANIMALS, HUNT_DECK_IDS, isHuntAnimalId, isHuntId, linkedHuntIds } from '../data/huntsMeta'
import { clampCounter, isCheckId, isCounterId } from '../data/progress100'
import { isRandyCarId } from '../data/randy'
import type { Car } from '../data/cars'
import type {
  BagEntry,
  MissedStatus,
  MissionStatus,
  Profile,
  ProfileKind,
} from '../types'

export const SAVINGS_TARGET = 2_000_000
export const RESERVE_TARGET = 150_000
export const CARRIED_PER_DUO = 4 // 2 por personagem
export const APPROVED_PROFILES: ProfileKind[] = ['Professional', 'Hardened']
export const PROFILE_KINDS: ProfileKind[] = ['Professional', 'Hardened', 'Violent', 'Psycho']
export const MISSION_STATUSES: MissionStatus[] = ['done', 'open', 'locked', 'lost']
export const MISSED_STATUSES: MissedStatus[] = ['pending', 'done', 'lost']

/** Ids aceitos em favoritos/notas do mapa: lugar L…, carro do Randy, caça do Bret ou ponto de fauna. */
export function isMapEntityId(id: string): boolean {
  return /^L\d{1,4}$/.test(id) || isRandyCarId(id) || isHuntId(id) || isFaunaSpotId(id)
}

/* ---------- números ---------- */
export function fmtUSD(n: number): string {
  const safe = Number.isFinite(n) ? Math.trunc(n) : 0
  const sign = safe < 0 ? '-' : ''
  return `${sign}US$ ${Math.abs(safe).toLocaleString('pt-BR')}`
}

export function parseDigits(s: string, max = 999_999_999): number {
  const digits = s.replace(/\D+/g, '').slice(0, 12)
  if (!digits) return 0
  return Math.min(max, parseInt(digits, 10))
}

/* ---------- garagem ---------- */
export interface GarageTotals {
  bags: number
  value: number
  carsWithBags: number
  carsWithTrunk: number
  spaces: number
  totalCars: number
}

export function garageTotals(carsList: Car[], garage: Record<string, BagEntry>): GarageTotals {
  let bags = 0
  let value = 0
  let carsWithBags = 0
  let carsWithTrunk = 0
  let spaces = 0
  for (const car of carsList) {
    if (car.capacity > 0) {
      carsWithTrunk++
      spaces += car.capacity
    }
    const entry = garage[car.id]
    if (!entry || car.capacity <= 0) continue
    const q = Math.max(0, Math.min(car.capacity, Math.floor(entry.q || 0)))
    if (q <= 0) continue
    bags += q
    value += Math.max(0, Math.floor(entry.v || 0))
    carsWithBags++
  }
  return { bags, value, carsWithBags, carsWithTrunk, spaces, totalCars: carsList.length }
}

export interface TripPlan {
  car: Car | null
  capacity: number
  carried: number
  perTrip: number
  trips: number
  fitsOneTrip: boolean
}

/** Melhor carro para transportar N bolsas: maior porta-malas + 4 bolsas na mão (dupla). */
export function planTransport(carsList: Car[], amount: number): TripPlan {
  const usable = carsList
    .filter((c) => c.capacity > 0)
    .sort((a, b) => b.capacity - a.capacity || a.order - b.order)
  const car = usable[0] ?? null
  const n = Math.max(0, Math.ceil(Number.isFinite(amount) ? amount : 0))
  if (!car) {
    return { car: null, capacity: 0, carried: CARRIED_PER_DUO, perTrip: 0, trips: 0, fitsOneTrip: false }
  }
  const perTrip = car.capacity + CARRIED_PER_DUO
  return {
    car,
    capacity: car.capacity,
    carried: CARRIED_PER_DUO,
    perTrip,
    trips: n === 0 ? 0 : Math.ceil(n / perTrip),
    fitsOneTrip: n <= perTrip,
  }
}

/* ---------- progresso ---------- */
export function countSteps(total: number, done: Record<string, boolean>): { done: number; total: number; pct: number } {
  let c = 0
  for (let i = 1; i <= total; i++) if (done[String(i)]) c++
  return { done: c, total, pct: total > 0 ? Math.round((c / total) * 100) : 0 }
}

export function firstOpenStep(total: number, done: Record<string, boolean>): number | null {
  for (let i = 1; i <= total; i++) if (!done[String(i)]) return i
  return null
}

export function missionCounts(statuses: Record<string, MissionStatus>): Record<MissionStatus, number> {
  const out: Record<MissionStatus, number> = { done: 0, open: 0, locked: 0, lost: 0 }
  for (const s of Object.values(statuses)) {
    if (s in out) out[s]++
  }
  return out
}

export function cycleMission(status: MissionStatus): MissionStatus {
  if (status === 'lost') return 'open'
  if (status === 'locked') return 'open'
  if (status === 'open') return 'done'
  return 'locked'
}

export function cycleMissed(status: MissedStatus): MissedStatus {
  if (status === 'pending') return 'done'
  if (status === 'done') return 'lost'
  return 'pending'
}

/* ---------- dinheiro & final ---------- */
export interface MoneyStats {
  total: number
  pct: number
  missing: number
  savingsOk: boolean
  reserveOk: boolean
}

export function moneyStats(money: Profile['money']): MoneyStats {
  const savings = Math.max(0, money.savings || 0)
  const total = Math.max(0, money.cash || 0) + Math.max(0, money.checking || 0) + savings
  const pct = Math.min(100, Math.round((savings / SAVINGS_TARGET) * 100))
  return {
    total,
    pct,
    missing: Math.max(0, SAVINGS_TARGET - savings),
    savingsOk: savings >= SAVINGS_TARGET,
    reserveOk: money.reserve150,
  }
}

export interface Readiness {
  savingsOk: boolean
  relationshipOk: boolean
  profilesOk: boolean
  feePaid: boolean
  reserveOk: boolean
  ready: boolean
}

export function endingReadiness(profile: Profile): Readiness {
  const m = moneyStats(profile.money)
  const relationshipOk = profile.relationship.level === 4
  const profilesOk =
    APPROVED_PROFILES.includes(profile.relationship.jasonProfile) &&
    APPROVED_PROFILES.includes(profile.relationship.luciaProfile)
  const ready = m.savingsOk && relationshipOk && profilesOk
  return {
    savingsOk: m.savingsOk,
    relationshipOk,
    profilesOk,
    feePaid: profile.money.fee75Paid,
    reserveOk: m.reserveOk,
    ready,
  }
}

/* ---------- validação de import/backup ---------- */
function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
function num(v: unknown, fallback = 0): number {
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback
}
function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.floor(n)))
}

export function validateProfile(raw: unknown): Profile | null {
  if (!isObj(raw) || raw.version !== 1) return null

  const steps: Record<string, boolean> = {}
  if (isObj(raw.steps)) {
    for (const [k, v] of Object.entries(raw.steps)) if (v === true) steps[k] = true
  }

  const garage: Record<string, BagEntry> = {}
  if (isObj(raw.garage)) {
    for (const [k, v] of Object.entries(raw.garage)) {
      if (!isObj(v)) continue
      const q = clampInt(v.q, 0, 10, 0)
      const val = q > 0 ? num(v.v) : 0
      if (q > 0) garage[k] = { q, v: Math.min(val, 999_999_999) }
    }
  }

  // myCars: perfis antigos (sem o campo) continuam com os 16 carros originais na garagem.
  let myCars: string[]
  if (Array.isArray(raw.myCars)) {
    const seen = new Set<string>()
    myCars = []
    for (const id of raw.myCars.slice(0, 500)) {
      if (typeof id !== 'string' || seen.has(id) || !isKnownCarId(id)) continue
      seen.add(id)
      myCars.push(id)
    }
  } else {
    myCars = [...presetIds]
  }

  // mapFound: ids de lugares marcados no mapa (validados em detalhe pela própria página do mapa).
  const mapFound: string[] = []
  if (Array.isArray(raw.mapFound)) {
    const seen = new Set<string>()
    for (const id of raw.mapFound.slice(0, 2000)) {
      if (typeof id !== 'string' || id.length === 0 || id.length > 24 || seen.has(id)) continue
      seen.add(id)
      mapFound.push(id)
    }
  }

  // randyDone: ids de carros do Randy já entregues (somente ids conhecidos).
  const randyDone: string[] = []
  if (Array.isArray(raw.randyDone)) {
    const seen = new Set<string>()
    for (const id of raw.randyDone.slice(0, 100)) {
      if (typeof id !== 'string' || seen.has(id) || !isRandyCarId(id)) continue
      seen.add(id)
      randyDone.push(id)
    }
  }

  // huntsDone: Target Decks e animais lendários já caçados (somente ids conhecidos).
  const huntsDone: string[] = []
  if (Array.isArray(raw.huntsDone)) {
    const seenHunts = new Set<string>()
    for (const id of raw.huntsDone.slice(0, 100)) {
      if (typeof id !== 'string' || seenHunts.has(id) || !isHuntId(id)) continue
      seenHunts.add(id)
      huntsDone.push(id)
    }
  }

  // huntedAnimals: animais individuais dos decks já caçados (somente ids conhecidos).
  const huntedAnimals: string[] = []
  if (Array.isArray(raw.huntedAnimals)) {
    const seenAnimals = new Set<string>()
    for (const id of raw.huntedAnimals.slice(0, 100)) {
      if (typeof id !== 'string' || seenAnimals.has(id) || !isHuntAnimalId(id)) continue
      seenAnimals.add(id)
      huntedAnimals.push(id)
    }
  } else {
    // Perfis da v0.16.0 (sem huntedAnimals): os animais dos decks já concluídos entram marcados.
    for (const id of huntsDone) {
      for (const linked of linkedHuntIds(id)) {
        const animals = HUNT_DECK_ANIMALS[linked]
        if (!animals) continue
        for (const a of animals) if (!huntedAnimals.includes(a)) huntedAnimals.push(a)
      }
    }
  }

  // Mapa 3.0: favoritos (a ordem é a da rota dos favoritos) e notas pessoais por item do mapa.
  const mapFav: string[] = []
  if (Array.isArray(raw.mapFav)) {
    const seenFav = new Set<string>()
    for (const id of raw.mapFav.slice(0, 200)) {
      if (typeof id !== 'string' || seenFav.has(id) || !isMapEntityId(id)) continue
      seenFav.add(id)
      mapFav.push(id)
    }
  }
  const mapNotes: Record<string, string> = {}
  if (isObj(raw.mapNotes)) {
    for (const [k, v] of Object.entries(raw.mapNotes).slice(0, 150)) {
      if (!isMapEntityId(k) || typeof v !== 'string') continue
      const clean = v.replace(/\r/g, '').trim().slice(0, 280)
      if (clean) mapNotes[k] = clean
    }
  }

  // challengesDone: desafios do jogo (Progress > Challenges) já concluídos (somente ids conhecidos, 80 no total).
  const challengesDone: string[] = []
  if (Array.isArray(raw.challengesDone)) {
    const seenChallenges = new Set<string>()
    for (const id of raw.challengesDone.slice(0, 200)) {
      if (typeof id !== 'string' || seenChallenges.has(id) || !isChallengeId(id)) continue
      seenChallenges.add(id)
      challengesDone.push(id)
    }
  }

  // huntQuality: melhor qualidade de carcaça por animal (animal-…) ou lendário (leg-…).
  const huntQuality: Record<string, 'pristine' | 'good'> = {}
  if (isObj(raw.huntQuality)) {
    for (const [k, v] of Object.entries(raw.huntQuality).slice(0, 80)) {
      if ((v !== 'pristine' && v !== 'good') || !(isHuntAnimalId(k) || (k.startsWith('leg-') && isHuntId(k)))) continue
      huntQuality[k] = v
    }
  }

  const missions: Record<string, MissionStatus> = {}
  if (isObj(raw.missions)) {
    for (const [k, v] of Object.entries(raw.missions)) {
      if (typeof v === 'string' && (MISSION_STATUSES as string[]).includes(v)) {
        missions[k] = v as MissionStatus
      }
    }
  }

  const missed: Record<string, MissedStatus> = {}
  if (isObj(raw.missed)) {
    for (const [k, v] of Object.entries(raw.missed)) {
      if (typeof v === 'string' && (MISSED_STATUSES as string[]).includes(v)) {
        missed[k] = v as MissedStatus
      }
    }
  }

  const moneyRaw = isObj(raw.money) ? raw.money : {}
  const money: Profile['money'] = {
    cash: Math.min(num(moneyRaw.cash), 999_999_999),
    checking: Math.min(num(moneyRaw.checking), 999_999_999),
    savings: Math.min(num(moneyRaw.savings), 999_999_999),
    fee75Paid: moneyRaw.fee75Paid === true,
    reserve150: moneyRaw.reserve150 === true,
  }

  const relRaw = isObj(raw.relationship) ? raw.relationship : {}
  const jp = typeof relRaw.jasonProfile === 'string' && (PROFILE_KINDS as string[]).includes(relRaw.jasonProfile)
    ? (relRaw.jasonProfile as ProfileKind)
    : 'Professional'
  const lp = typeof relRaw.luciaProfile === 'string' && (PROFILE_KINDS as string[]).includes(relRaw.luciaProfile)
    ? (relRaw.luciaProfile as ProfileKind)
    : 'Professional'
  const relationship: Profile['relationship'] = {
    level: clampInt(relRaw.level, 1, 4, 1) as 1 | 2 | 3 | 4,
    itADateDone: relRaw.itADateDone === true,
    datesDone: relRaw.datesDone === true,
    jasonProfile: jp,
    luciaProfile: lp,
  }

  // checklist de 100%: contadores limitados ao alvo e checks conhecidos.
  const checklistRaw = isObj(raw.checklist) ? raw.checklist : {}
  const checklistCounters: Record<string, number> = {}
  if (isObj(checklistRaw.counters)) {
    for (const [k, v] of Object.entries(checklistRaw.counters)) {
      if (!isCounterId(k)) continue
      const n = clampCounter(k, typeof v === 'number' ? v : Number(v))
      if (n > 0) checklistCounters[k] = n
    }
  }
  const checklistChecks: string[] = []
  if (Array.isArray(checklistRaw.checks)) {
    const seenChecks = new Set<string>()
    for (const id of checklistRaw.checks.slice(0, 100)) {
      if (typeof id !== 'string' || seenChecks.has(id) || !isCheckId(id)) continue
      seenChecks.add(id)
      checklistChecks.push(id)
    }
  }

  // faunaDone: espécies do catálogo de Fauna já estudadas (somente ids conhecidos; 96 no total).
  const faunaDone: string[] = []
  if (Array.isArray(raw.faunaDone)) {
    const seenFauna = new Set<string>()
    for (const id of raw.faunaDone.slice(0, 200)) {
      if (typeof id !== 'string' || seenFauna.has(id) || !isFaunaId(id)) continue
      seenFauna.add(id)
      faunaDone.push(id)
    }
  }
  // faunaOther: outras espécies fora das listas (0–100). Perfis antigos sem os campos de Fauna
  // preservam o valor que já tinham digitado no contador manual "Espécies estudadas".
  let faunaOther = 0
  if (typeof raw.faunaOther === 'number' && Number.isFinite(raw.faunaOther)) {
    faunaOther = Math.max(0, Math.min(100, Math.floor(raw.faunaOther)))
  } else if (raw.faunaDone === undefined) {
    faunaOther = Math.max(0, Math.min(100, checklistCounters['wildlife'] ?? 0))
  }

  // Contadores automáticos (vindos de outras abas): recalculados a partir dos dados.
  delete checklistCounters['bret-hunts']
  delete checklistCounters['wildlife']
  let bretDecksDone = 0
  for (const d of HUNT_DECK_IDS) if (linkedHuntIds(d).some((x) => huntsDone.includes(x))) bretDecksDone++
  if (bretDecksDone > 0) checklistCounters['bret-hunts'] = bretDecksDone
  const speciesDone = Math.min(100, faunaDone.length + faunaOther)
  if (speciesDone > 0) checklistCounters['wildlife'] = speciesDone

  // escolhas do verificador de finais: só ids/lados conhecidos.
  const choices: Profile['choices'] = {}
  if (isObj(raw.choices)) {
    for (const [k, v] of Object.entries(raw.choices)) {
      if (isChoiceId(k) && isChoiceSide(v)) choices[k] = v
    }
  }

  const saves: Profile['saves'] = []
  if (Array.isArray(raw.saves)) {
    for (const s of raw.saves.slice(0, 100)) {
      if (!isObj(s)) continue
      const slot = typeof s.slot === 'string' ? s.slot.slice(0, 80) : ''
      const note = typeof s.note === 'string' ? s.note.slice(0, 280) : ''
      if (!slot) continue
      saves.push({
        id: typeof s.id === 'string' && s.id ? s.id.slice(0, 64) : `s-${saves.length + 1}`,
        slot,
        note,
        createdAt: typeof s.createdAt === 'string' ? s.createdAt : new Date().toISOString(),
      })
    }
  }

  return {
    version: 1,
    // Perfis antigos (sem o campo) são considerados já configurados.
    origin: raw.origin === 'autor' ? 'autor' : 'proprio',
    setupDone: raw.setupDone !== false,
    steps,
    garage,
    myCars,
    mapFound,
    mapFav,
    mapNotes,
    randyDone,
    huntsDone,
    huntedAnimals,
    huntQuality,
    faunaDone,
    faunaOther,
    challengesDone,
    missions,
    missed,
    money,
    relationship,
    saves,
    checklist: { counters: checklistCounters, checks: checklistChecks },
    choices,
    ...(typeof raw.seenVersion === 'string' && raw.seenVersion.length <= 20
      ? { seenVersion: raw.seenVersion }
      : {}),
  }
}

export function parseProfileJson(text: string): Profile | null {
  try {
    return validateProfile(JSON.parse(text))
  } catch {
    return null
  }
}
