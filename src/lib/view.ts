import type { Missable } from '../data/missables'
import { allMissions } from '../data/missions'
import type { Mission } from '../data/missions'
import { firstOpenRoadmapStep } from '../data/roadmap'
import { stepsForMission } from '../data/roadmapMissions'
import type { MissedStatus, MissionStatus, Profile } from '../types'

export const missionLabel: Record<MissionStatus, string> = {
  done: 'Feito',
  open: 'Disponível',
  locked: 'Bloqueada',
  lost: 'Perdido',
}

export const missedLabel: Record<MissedStatus, string> = {
  done: 'Feito',
  pending: 'Pendente',
  lost: 'Perdido',
}

/**
 * Status derivado do roteiro para missões sem status salvo (perfis antigos) ou ao
 * desmarcar um passo ligado: capítulos anteriores feitos, capítulo atual com a
 * primeira missão principal disponível e o resto bloqueado.
 */
export function deriveMissionStatus(steps: Record<string, boolean>, m: Mission): MissionStatus {
  const ch = m.chapter ?? 4
  const next = firstOpenRoadmapStep(steps)
  if (!next) return ch === 4 ? 'locked' : 'done'
  if (ch < next.chapter) return 'done'
  if (ch > next.chapter) return 'locked'
  if (m.kind === 'main') {
    const firstMain = allMissions.find((x) => (x.chapter ?? 4) === ch && x.kind === 'main')
    return firstMain?.id === m.id ? 'open' : 'locked'
  }
  return 'locked'
}

/** true quando todos os passos do Roteiro ligados à missão estão marcados. */
export function linkedStepDone(steps: Record<string, boolean>, missionId: string): boolean {
  const linked = stepsForMission(missionId)
  return linked.length > 0 && linked.every((key) => steps[key] === true)
}

export function resolveMission(profile: Profile, m: Mission): MissionStatus {
  // Passo do Roteiro marcado vale como missão feita, mesmo que o status salvo ainda
  // esteja "bloqueada" (casos antigos em que o Roteiro não sincronizava com Missões).
  if (linkedStepDone(profile.steps, m.id)) return 'done'
  const saved = profile.missions[m.id]
  if (saved) return saved
  // Perfis legados do autor usam o status original de cada missão.
  if (profile.origin === 'autor') return m.defaultStatus
  // Perfis próprios criados antes dos Capítulos 1–3 e 5 existirem em “Missões”:
  // deriva o status pelo capítulo atual do roteiro em vez de mostrar tudo como feito.
  return deriveMissionStatus(profile.steps, m)
}

export function resolveMissed(profile: Profile, m: Missable): MissedStatus {
  return profile.missed[m.id] ?? (profile.origin === 'autor' ? m.seedStatus : 'pending')
}
