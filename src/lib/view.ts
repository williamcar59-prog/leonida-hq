import type { Missable } from '../data/missables'
import type { Mission } from '../data/missions'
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
  return profile.missions[m.id] ?? m.defaultStatus
}

export function resolveMissed(profile: Profile, m: Missable): MissedStatus {
  return profile.missed[m.id] ?? (profile.origin === 'autor' ? m.seedStatus : 'pending')
}
