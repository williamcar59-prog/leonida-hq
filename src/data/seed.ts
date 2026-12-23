import type { BagEntry, MissedStatus, MissionStatus, Profile } from '../types'
import { presetIds } from './allCars'
import { allMissables } from './missables'
import { allMissions } from './missions'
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
  return Object.fromEntries(allMissions.map((m) => [m.id, m.defaultStatus]))
}

function authorMissed(): Record<string, MissedStatus> {
  return Object.fromEntries(allMissables.map((m) => [m.id, m.seedStatus]))
}

/**
 * Perfil de exemplo do autor — usado apenas em testes e para validar perfis antigos.
 * O app NÃO entrega mais esse perfil a quem visita pela primeira vez.
 */
export function makeAuthorProfile(): Profile {
  return {
    version: 1,
    origin: 'autor',
    setupDone: true,
    steps: authorSteps(),
    garage: structuredClone(seedGarage),
    myCars: [...presetIds],
    mapFound: [],
    mapFav: [],
    mapNotes: {},
    randyDone: [],
    huntsDone: [],
    huntedAnimals: [],
    huntQuality: {},
    faunaDone: [],
    faunaOther: 0,
    challengesDone: [],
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
    checklist: { counters: {}, checks: [] },
    choices: {},
  }
}

/**
 * Perfil zerado: é o que toda pessoa nova recebe ao abrir o app pela primeira vez.
 * `setupDone: false` faz o assistente “Configurar meu save” aparecer na primeira visita.
 * Todas as missões começam bloqueadas, exceto a primeira do Capítulo 1.
 */
export function makeCleanProfile(): Profile {
  const missions: Record<string, MissionStatus> = {}
  for (const m of allMissions) missions[m.id] = 'locked'
  missions['c1-gone-fishing'] = 'open'

  return {
    version: 1,
    origin: 'proprio',
    setupDone: false,
    steps: {},
    garage: {},
    myCars: [],
    mapFound: [],
    mapFav: [],
    mapNotes: {},
    randyDone: [],
    huntsDone: [],
    huntedAnimals: [],
    huntQuality: {},
    faunaDone: [],
    faunaOther: 0,
    challengesDone: [],
    missions,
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
    checklist: { counters: {}, checks: [] },
    choices: {},
  }
}
