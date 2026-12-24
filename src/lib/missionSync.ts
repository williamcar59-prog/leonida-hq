import type { MissionStatus, Profile } from '../types'
import { missionsForStep, stepsForMission } from '../data/roadmapMissions'
import { firstOpenRoadmapStep } from '../data/roadmap'

/** Capítulo de um passo do Roteiro: `c1-…`/`c2-…`/`c3-…`/`c5-…` ou chave numérica do Cap. 4 ("1".."43"). */
export function stepChapter(key: string): number {
  const m = /^c([1-5])-\d+$/.exec(key)
  return m ? Number(m[1]) : 4
}

/** Primeira missão principal de cada capítulo (a única que o fallback do roteiro deixa "disponível"). */
export const FIRST_MAIN_BY_CHAPTER: Record<number, string> = {
  1: 'c1-gone-fishing',
  2: 'c2-whats-in-the-bag',
  3: 'c3-welcome-to-vice-city',
  4: 'ocean-beach',
  5: 'c5-bird-in-the-hand',
}

/**
 * Fallback de status para uma missão ligada ao passo `stepKey` (mesma regra de
 * `deriveMissionStatus` em view.ts, sem carregar o catálogo de missões no bundle inicial):
 * capítulos anteriores feitos, capítulo atual com a primeira principal disponível e o resto bloqueado.
 */
function fallbackLinkedStatus(steps: Record<string, boolean>, stepKey: string, missionId: string): MissionStatus {
  const ch = stepChapter(stepKey)
  const next = firstOpenRoadmapStep(steps)
  if (!next) return ch === 4 ? 'locked' : 'done'
  if (ch < next.chapter) return 'done'
  if (ch > next.chapter) return 'locked'
  return FIRST_MAIN_BY_CHAPTER[ch] === missionId ? 'open' : 'locked'
}

/**
 * Marca/desmarca um passo do Roteiro mantendo a aba Missões sincronizada:
 * - passo ligado a missão(ões): marcar deixa todas as missões do passo como `done`;
 *   desmarcar devolve cada uma ao status derivado do roteiro (missão perdida continua perdida);
 * - passo sem vínculo (save, checklist, coleta…): só mexe em `steps`.
 */
export function applyStepToggle(profile: Profile, key: string, done: boolean): Profile {
  const steps = { ...profile.steps }
  if (done) steps[key] = true
  else delete steps[key]
  const linked = missionsForStep(key)
  if (linked.length === 0) return { ...profile, steps }
  const missions = { ...profile.missions }
  for (const id of linked) {
    if (done) {
      missions[id] = 'done'
      continue
    }
    if (missions[id] === 'lost') continue
    missions[id] = fallbackLinkedStatus(steps, key, id)
  }
  return { ...profile, steps, missions }
}

/**
 * Define o status de uma missão na aba Missões mantendo o Roteiro sincronizado:
 * - `done`: marca o(s) passo(s) ligado(s) e todas as missões do mesmo passo como feitas;
 * - outro status: desmarca o(s) passo(s) ligado(s) e devolve as outras missões do mesmo
 *   passo (que estavam `done`) ao status derivado do roteiro.
 * Missões sem passo no Roteiro só atualizam `profile.missions[id]`.
 */
export function applyMissionStatus(profile: Profile, id: string, status: MissionStatus): Profile {
  const missions = { ...profile.missions, [id]: status }
  const linkedSteps = stepsForMission(id)
  if (linkedSteps.length === 0) return { ...profile, missions }
  const steps = { ...profile.steps }
  if (status === 'done') {
    for (const key of linkedSteps) {
      steps[key] = true
      for (const other of missionsForStep(key)) missions[other] = 'done'
    }
  } else {
    for (const key of linkedSteps) {
      const wasDone = steps[key] === true
      delete steps[key]
      if (!wasDone) continue
      for (const other of missionsForStep(key)) {
        if (other === id || missions[other] !== 'done') continue
        missions[other] = fallbackLinkedStatus(steps, key, other)
      }
    }
  }
  return { ...profile, missions, steps }
}
