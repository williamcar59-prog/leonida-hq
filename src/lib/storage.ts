import { makeCleanProfile } from '../data/seed'
import type { Profile } from '../types'
import { validateProfile } from './logic'

export const PROFILE_KEY = 'leonida-hq:perfil:v1'

/** Primeira visita (ou dado inválido): começa ZERADO, nunca com o save de outra pessoa. */
export function loadProfile(): Profile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY)
    if (!raw) return makeCleanProfile()
    const parsed = validateProfile(JSON.parse(raw))
    return parsed ?? makeCleanProfile()
  } catch {
    return makeCleanProfile()
  }
}

export function saveProfile(profile: Profile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // localStorage indisponível (modo privado etc.) — o app continua em memória
  }
}
