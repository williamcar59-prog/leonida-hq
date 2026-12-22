import type { Missable } from '../data/missables'
import { allMissions } from '../data/missions'
import type { Mission } from '../data/missions'
import { firstOpenRoadmapStep } from '../data/roadmap'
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

export function resolveMission(profile: Profile, m: Mission): MissionStatus {
  const saved = profile.missions[m.id]
  if (saved) return saved
  // Perfis legados do autor usam o status original de cada missão.
  if (profile.origin === 'autor') return m.defaultStatus
  // Perfis próprios criados antes dos Capítulos 1–3 e 5 existirem em “Missões”:
  // deriva o status pelo capítulo atual do roteiro em vez de mostrar tudo como feito.
  const ch = m.chapter ?? 4
  const next = firstOpenRoadmapStep(profile.steps)
  if (!next) return ch === 4 ? 'locked' : 'done'
  if (ch < next.chapter) return 'done'
  if (ch > next.chapter) return 'locked'
  if (m.kind === 'main') {
    const firstMain = allMissions.find((x) => (x.chapter ?? 4) === ch && x.kind === 'main')
    return firstMain?.id === m.id ? 'open' : 'locked'
  }
  return 'locked'
}

export function resolveMissed(profile: Profile, m: Missable): MissedStatus {
  return profile.missed[m.id] ?? (profile.origin === 'autor' ? m.seedStatus : 'pending')
}
