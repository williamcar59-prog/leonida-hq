import type { MissedStatus, MissionStatus, Profile } from '../types'
import { missions } from './missions'
import { missables } from './missables'
import type { BagEntry } from '../types'

/** Marcações recuperadas do navegador do autor em 21/12/2026. */
export const seedGarage: Record<string, BagEntry> = {
  'stanier-1955': { q: 2, v: 758000 },
  contender: { q: 6, v: 2276400 },
  'hustler-1932': { q: 2, v: 758800 },
  speedo: { q: 10, v: 0 },
}

function authorMissions(): Record<string, MissionStatus> {
  return Object.fromEntries(missions.map((m) => [m.id, m.defaultStatus]))
}

function authorMissed(): Record<string, MissedStatus> {
  return Object.fromEntries(missables.map((m) => [m.id, m.seedStatus]))
}

export function makeAuthorProfile(): Profile {
  return {
    version: 1,
    origin: 'autor',
    steps: {},
    garage: structuredClone(seedGarage),
    missions: authorMissions(),
    missed: authorMissed(),
    money: { cash: 0, checking: 0, savings: 0, fee75Paid: false, reserve150: false },
    relationship: {
      level: 1,
      itADateDone: false,
      datesDone: false,
      jasonProfile: 'Professional',
      luciaProfile: 'Professional',
    },
    saves: [],
  }
}

/** Perfil limpo para outra pessoa começar o próprio save. */
export function makeCleanProfile(): Profile {
  const miss: Record<string, MissionStatus> = {}
  missions.forEach((m) => {
    miss[m.id] = 'locked'
  })
  miss['ocean-beach'] = 'open'

  return {
    version: 1,
    origin: 'proprio',
    steps: {},
    garage: {},
    missions: miss,
    missed: {},
    money: { cash: 0, checking: 0, savings: 0, fee75Paid: false, reserve150: false },
    relationship: {
      level: 1,
      itADateDone: false,
      datesDone: false,
      jasonProfile: 'Professional',
      luciaProfile: 'Professional',
    },
    saves: [],
  }
}
