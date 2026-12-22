import { makeAuthorProfile } from '../data/seed'
import type { Profile } from '../types'
import { validateProfile } from './logic'

export const PROFILE_KEY = 'leonida-hq:perfil:v1'

export function loadProfile(): Profile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY)
    if (!raw) return makeAuthorProfile()
    const parsed = validateProfile(JSON.parse(raw))
    return parsed ?? makeAuthorProfile()
  } catch {
    return makeAuthorProfile()
  }
}

export function saveProfile(profile: Profile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // localStorage indisponível (modo privado etc.) — o app continua em memória
  }
}
