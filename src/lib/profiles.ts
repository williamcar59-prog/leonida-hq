import { makeCleanProfile } from '../data/seed'
import type { Profile, ProfileEntry, ProfileStore } from '../types'
import { validateProfile } from './logic'

export const MAX_PROFILES = 8
export const PROFILE_NAME_MAX = 32
export const DEFAULT_PROFILE_NAME = 'Meu save'

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Nome de perfil limpo: sem espaços extras, no máximo 32 caracteres, sempre com fallback. */
export function sanitizeProfileName(raw: unknown, fallback = DEFAULT_PROFILE_NAME): string {
  const s = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : ''
  return (s || fallback).slice(0, PROFILE_NAME_MAX).trim() || fallback
}

/** Garante nome único no container, adicionando " (2)", " (3)"… se precisar. */
export function uniqueProfileName(store: ProfileStore, raw: unknown, ignoreId?: string): string {
  const base = sanitizeProfileName(raw)
  const taken = new Set(
    store.profiles.filter((e) => e.id !== ignoreId).map((e) => e.name.toLowerCase()),
  )
  if (!taken.has(base.toLowerCase())) return base
  for (let n = 2; n < 100; n++) {
    const suffix = ` (${n})`
    const candidate = `${base.slice(0, PROFILE_NAME_MAX - suffix.length).trim()}${suffix}`
    if (!taken.has(candidate.toLowerCase())) return candidate
  }
  return base.slice(0, PROFILE_NAME_MAX)
}

/** Próximo nome livre para um perfil novo ("Save 2", "Save 3"…). */
export function nextProfileName(store: ProfileStore): string {
  for (let n = store.profiles.length + 1; n < 100; n++) {
    const name = `Save ${n}`
    if (!store.profiles.some((e) => e.name.toLowerCase() === name.toLowerCase())) return name
  }
  return 'Novo save'
}

function cleanDate(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && raw.length >= 10 && raw.length <= 40 ? raw : fallback
}

/** Valida e saneia o container de perfis vindo do localStorage/importação. */
export function normalizeStore(raw: unknown): ProfileStore | null {
  if (!isObj(raw) || raw.version !== 1 || !Array.isArray(raw.profiles)) return null
  const now = new Date().toISOString()
  const profiles: ProfileEntry[] = []
  const ids = new Set<string>()
  const names = new Set<string>()
  for (const item of raw.profiles.slice(0, MAX_PROFILES * 2)) {
    if (!isObj(item) || typeof item.id !== 'string' || !item.id || item.id.length > 64 || ids.has(item.id)) {
      continue
    }
    const profile = validateProfile(item.profile)
    if (!profile) continue
    let name = sanitizeProfileName(item.name, `Perfil ${profiles.length + 1}`)
    if (names.has(name.toLowerCase())) {
      let n = 2
      const suffix = () => ` (${n})`
      while (names.has(`${name.slice(0, PROFILE_NAME_MAX - suffix().length).trim()}${suffix()}`.toLowerCase())) n++
      name = `${name.slice(0, PROFILE_NAME_MAX - suffix().length).trim()}${suffix()}`
    }
    ids.add(item.id)
    names.add(name.toLowerCase())
    const entry: ProfileEntry = { id: item.id, name, createdAt: cleanDate(item.createdAt, now), profile }
    if (typeof item.updatedAt === 'string' && item.updatedAt.length <= 40) entry.updatedAt = item.updatedAt
    profiles.push(entry)
    if (profiles.length >= MAX_PROFILES) break
  }
  if (profiles.length === 0) return null
  const activeId =
    typeof raw.activeId === 'string' && ids.has(raw.activeId) ? raw.activeId : profiles[0].id
  return { version: 1, activeId, profiles }
}

export function createStore(
  profile: Profile = makeCleanProfile(),
  opts: { id?: string; name?: string; now?: string } = {},
): ProfileStore {
  const now = opts.now ?? new Date().toISOString()
  const id = opts.id ?? 'perfil-1'
  const entry: ProfileEntry = {
    id,
    name: sanitizeProfileName(opts.name, DEFAULT_PROFILE_NAME),
    createdAt: now,
    profile,
  }
  return { version: 1, activeId: id, profiles: [entry] }
}

export function activeEntry(store: ProfileStore): ProfileEntry {
  return store.profiles.find((e) => e.id === store.activeId) ?? store.profiles[0]
}

export function switchActive(store: ProfileStore, id: string): ProfileStore {
  if (store.activeId === id || !store.profiles.some((e) => e.id === id)) return store
  return { ...store, activeId: id }
}

/** Adiciona um perfil (máx. 8), gera nome único quando omitido e passa a usá-lo como ativo. */
export function addProfile(
  store: ProfileStore,
  entry: { id: string; name?: unknown; createdAt?: string; profile: Profile },
): { store: ProfileStore; id: string } | null {
  if (store.profiles.length >= MAX_PROFILES) return null
  if (!entry.id || entry.id.length > 64 || store.profiles.some((e) => e.id === entry.id)) return null
  const desired =
    typeof entry.name === 'string' && entry.name.trim() ? entry.name : nextProfileName(store)
  const name = uniqueProfileName(store, desired)
  const next: ProfileEntry = {
    id: entry.id,
    name,
    createdAt: entry.createdAt ?? new Date().toISOString(),
    profile: entry.profile,
  }
  return {
    store: { ...store, profiles: [...store.profiles, next], activeId: entry.id },
    id: entry.id,
  }
}

/** Duplica um perfil (cópia profunda), com nome " (cópia)", e passa a usar a cópia como ativa. */
export function duplicateProfile(
  store: ProfileStore,
  id: string,
  newId: string,
  now = new Date().toISOString(),
): { store: ProfileStore; id: string } | null {
  if (store.profiles.length >= MAX_PROFILES) return null
  const src = store.profiles.find((e) => e.id === id)
  if (!src || !newId || newId.length > 64 || store.profiles.some((e) => e.id === newId)) return null
  const clone = JSON.parse(JSON.stringify(src.profile)) as Profile
  const name = uniqueProfileName(store, `${src.name} (cópia)`)
  const entry: ProfileEntry = { id: newId, name, createdAt: now, updatedAt: now, profile: clone }
  return {
    store: { ...store, profiles: [...store.profiles, entry], activeId: newId },
    id: newId,
  }
}

export function renameProfile(store: ProfileStore, id: string, name: unknown): ProfileStore {
  const entry = store.profiles.find((e) => e.id === id)
  if (!entry) return store
  const sanitized = sanitizeProfileName(name, entry.name)
  const nextName = uniqueProfileName(store, sanitized, id)
  if (nextName === entry.name) return store
  return {
    ...store,
    profiles: store.profiles.map((e) =>
      e.id === id ? { ...e, name: nextName, updatedAt: new Date().toISOString() } : e,
    ),
  }
}

/** Remove um perfil; nunca remove o último e, se remover o ativo, ativa o primeiro restante. */
export function removeProfile(store: ProfileStore, id: string): ProfileStore {
  if (store.profiles.length <= 1 || !store.profiles.some((e) => e.id === id)) return store
  const profiles = store.profiles.filter((e) => e.id !== id)
  const activeId = store.activeId === id ? profiles[0].id : store.activeId
  return { ...store, activeId, profiles }
}

/** Importa um backup como perfil novo (mantém os atuais), já configurado, e passa a usá-lo. */
export function importProfileAsNew(
  store: ProfileStore,
  profile: Profile,
  opts: { id: string; name?: unknown; now?: string },
): { store: ProfileStore; id: string } | null {
  return addProfile(store, {
    id: opts.id,
    name: typeof opts.name === 'string' && opts.name.trim() ? opts.name : 'Backup recebido',
    createdAt: opts.now,
    profile: { ...profile, setupDone: true },
  })
}

export function newProfileId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `p-${crypto.randomUUID()}`
  } catch {
    // fallback abaixo
  }
  return `p-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}
