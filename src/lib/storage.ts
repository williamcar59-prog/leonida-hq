import { makeCleanProfile } from '../data/seed'
import type { Profile, ProfileStore } from '../types'
import { validateProfile } from './logic'
import { activeEntry, createStore, normalizeStore } from './profiles'

/** Espelho do perfil ativo — mantido para compatibilidade com versões antigas e leitura simples. */
export const PROFILE_KEY = 'leonida-hq:perfil:v1'
/** Container com todos os perfis deste navegador: { version: 1, activeId, profiles[] }. */
export const PROFILES_KEY = 'leonida-hq:perfis:v1'

/**
 * Carrega os perfis deste navegador. Migra automaticamente o save único antigo
 * (`leonida-hq:perfil:v1`) para um perfil chamado “Meu save”. Sem nada salvo → perfil zerado.
 */
export function loadStore(): ProfileStore {
  try {
    const rawStore = window.localStorage.getItem(PROFILES_KEY)
    if (rawStore) {
      try {
        const parsed = normalizeStore(JSON.parse(rawStore))
        if (parsed) return parsed
      } catch {
        // container inválido: tenta o espelho antigo abaixo
      }
    }
    const rawProfile = window.localStorage.getItem(PROFILE_KEY)
    if (rawProfile) {
      try {
        const migrated = validateProfile(JSON.parse(rawProfile))
        if (migrated) return createStore(migrated, { id: 'perfil-1', name: 'Meu save' })
      } catch {
        // espelho inválido
      }
    }
  } catch {
    // localStorage indisponível
  }
  return createStore(makeCleanProfile(), { id: 'perfil-1', name: 'Meu save' })
}

/** Salva o container e espelha o perfil ativo na chave antiga. */
export function saveStore(store: ProfileStore): void {
  try {
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(store))
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(activeEntry(store).profile))
  } catch {
    // localStorage indisponível (modo privado etc.) — o app continua em memória
  }
}

/** Compatibilidade para chamadas antigas: perfil ativo. */
export function loadProfile(): Profile {
  return activeEntry(loadStore()).profile
}
