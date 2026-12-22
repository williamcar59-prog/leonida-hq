import type { BagEntry, MissedStatus, MissionStatus, Profile } from '../types'
import { presetIds } from './allCars'
import { missions } from './missions'
import { missables } from './missables'
import { roadmapSteps } from './roadmap'

/** Marcações recuperadas do navegador do autor em 21/12/2026. */
export const seedGarage: Record<string, BagEntry> = {
  'stanier-1955': { q: 2, v: 758000 },
  contender: { q: 6, v: 2276400 },
  'hustler-1932': { q: 2, v: 758800 },
  speedo: { q: 10, v: 0 },
}

/** O autor já fechou os Capítulos 1–3; o roteiro do Cap. 4 está em andamento. */
function authorSteps(): Record<string, boolean> {
  const steps: Record<string, boolean> = {}
  for (const s of roadmapSteps) if (s.chapter <= 3) steps[s.key] = true
  return steps
}

function authorMissions(): Record<string, MissionStatus> {
  return Object.fromEntries(missions.map((m) => [m.id, m.defaultStatus]))
}

function authorMissed(): Record<string, MissedStatus> {
  return Object.fromEntries(missables.map((m) => [m.id, m.seedStatus]))
}

/** Perfil de exemplo: save do autor (Cap. 4 em andamento, garagem com os 16 carros). */
export function makeAuthorProfile(): Profile {
  return {
    version: 1,
    origin: 'autor',
    steps: authorSteps(),
    garage: structuredClone(seedGarage),
    myCars: [...presetIds],
    mapFound: [],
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

/** Perfil limpo para outra pessoa começar o próprio save — do zero, no Capítulo 1. */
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
    myCars: [],
    mapFound: [],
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
