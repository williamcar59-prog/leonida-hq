import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { allCarsById, isKnownCarId } from '../data/allCars'
import { isChallengeId } from '../data/challengesMeta'
import { isChoiceId } from '../data/choices'
import { isFaunaId } from '../data/faunaMeta'
import {
  HUNT_ANIMAL_DECK,
  HUNT_DECK_ANIMALS,
  HUNT_DECK_IDS,
  isHuntAnimalId,
  isHuntId,
  linkedHuntIds,
} from '../data/huntsMeta'
import { clampCounter } from '../data/progress100'
import { makeCleanProfile } from '../data/seed'
import type { ChoiceSide, HuntQuality, MissedStatus, MissionStatus, Profile, ProfileEntry, ProfileStore } from '../types'
import {
  activeEntry,
  addProfile,
  duplicateProfile as duplicateProfileInStore,
  importProfileAsNew,
  newProfileId,
  removeProfile,
  renameProfile as renameProfileInStore,
  switchActive,
} from '../lib/profiles'
import { applyMissionStatus, applyStepToggle } from '../lib/missionSync'
import { isMapEntityId } from '../lib/logic'
import { loadStore, saveStore } from '../lib/storage'

interface ProfileContextValue {
  profile: Profile
  profiles: ProfileEntry[]
  activeProfileId: string
  activeProfileName: string
  switchProfile: (id: string) => void
  createProfile: (name?: string) => void
  duplicateProfile: (id: string) => void
  renameProfile: (id: string, name: string) => void
  deleteProfile: (id: string) => void
  importProfile: (profile: Profile, name?: string) => void
  toggleStep: (key: string, done: boolean) => void
  addCar: (id: string) => void
  removeCar: (id: string) => void
  setBag: (carId: string, q: number) => void
  setBagValue: (carId: string, v: number) => void
  clearBag: (carId: string) => void
  clearAllBags: () => void
  setMission: (id: string, status: MissionStatus) => void
  setMissed: (id: string, status: MissedStatus) => void
  setMoney: (patch: Partial<Profile['money']>) => void
  setRelationship: (patch: Partial<Profile['relationship']>) => void
  addSave: (slot: string, note: string) => void
  removeSave: (id: string) => void
  setMapFound: (placeId: string, found: boolean) => void
  clearMapFound: () => void
  setMapFav: (id: string, fav: boolean) => void
  setMapNote: (id: string, note: string) => void
  setRandyDone: (id: string, done: boolean) => void
  setHuntDone: (id: string, done: boolean) => void
  setAnimalHunted: (animalId: string, done: boolean) => void
  setHuntQuality: (id: string, quality: HuntQuality | null) => void
  setFaunaDone: (id: string, done: boolean) => void
  setFaunaOther: (value: number) => void
  setChallengeDone: (id: string, done: boolean) => void
  setChecklistCounter: (id: string, value: number) => void
  setChecklistCheck: (id: string, done: boolean) => void
  setChoice: (id: string, side: ChoiceSide | null) => void
  setSeenVersion: (version: string) => void
  replaceProfile: (p: Profile) => void
  resetClean: () => void
}

const Ctx = createContext<ProfileContextValue | null>(null)

function sameSet(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false
  for (const v of a) if (!b.has(v)) return false
  return true
}

/**
 * Mantém os contadores automáticos do checklist de 100% iguais às outras abas:
 * “Caçadas do Bret” = decks concluídos; “Espécies estudadas” = catálogo de Fauna + outras.
 */
function syncAutoCounters(p: Profile, hunts: string[]): Profile {
  const deckDone = HUNT_DECK_IDS.filter((d) => linkedHuntIds(d).some((x) => hunts.includes(x))).length
  const speciesDone = Math.min(
    100,
    new Set(p.faunaDone ?? []).size + Math.max(0, Math.min(100, p.faunaOther ?? 0)),
  )
  const counters = { ...p.checklist.counters }
  if (deckDone > 0) counters['bret-hunts'] = deckDone
  else delete counters['bret-hunts']
  if (speciesDone > 0) counters['wildlife'] = speciesDone
  else delete counters['wildlife']
  return { ...p, checklist: { ...p.checklist, counters } }
}

function sameQuality(a: Record<string, HuntQuality>, b: Record<string, HuntQuality>): boolean {
  const ak = Object.keys(a)
  const bk = Object.keys(b)
  return ak.length === bk.length && ak.every((k) => a[k] === b[k])
}

/** Marca/desmarca deck ou lendário (vínculos 13–15 ↔ lendário); desmarcar limpa a qualidade dos animais afetados. */
function applyHuntDone(p: Profile, id: string, done: boolean): Profile {
  if (!isHuntId(id)) return p
  const cur = new Set(p.huntsDone ?? [])
  const animals = new Set(p.huntedAnimals ?? [])
  const q: Record<string, HuntQuality> = { ...(p.huntQuality ?? {}) }
  const initH = new Set(cur)
  const initA = new Set(animals)
  const initQ = { ...q }
  for (const linked of linkedHuntIds(id)) {
    if (done) cur.add(linked)
    else cur.delete(linked)
    if (linked.startsWith('deck-')) {
      for (const x of linkedHuntIds(linked)) {
        if (done) cur.add(x)
        else cur.delete(x)
      }
      for (const a of HUNT_DECK_ANIMALS[linked] ?? []) {
        if (done) animals.add(a)
        else {
          animals.delete(a)
          delete q[a]
        }
      }
    } else if (!done) {
      delete q[linked]
    }
  }
  if (!done && !id.startsWith('deck-')) delete q[id]
  if (sameSet(cur, initH) && sameSet(animals, initA) && sameQuality(q, initQ)) return p
  const huntsNext = [...cur]
  return syncAutoCounters(
    { ...p, origin: 'proprio', huntsDone: huntsNext, huntedAnimals: [...animals], huntQuality: q },
    huntsNext,
  )
}

/** Marca/desmarca um animal individual do deck; desmarcar limpa a qualidade dele e reabre o deck. */
function applyAnimalHunted(p: Profile, animalId: string, done: boolean): Profile {
  const deck = HUNT_ANIMAL_DECK[animalId]
  if (!deck) return p
  const cur = new Set(p.huntsDone ?? [])
  const animals = new Set(p.huntedAnimals ?? [])
  const q: Record<string, HuntQuality> = { ...(p.huntQuality ?? {}) }
  const initH = new Set(cur)
  const initA = new Set(animals)
  const initQ = { ...q }
  if (done) animals.add(animalId)
  else {
    animals.delete(animalId)
    delete q[animalId]
  }
  const ids = HUNT_DECK_ANIMALS[deck] ?? []
  const complete = ids.length > 0 && ids.every((a) => animals.has(a))
  if (complete && done) {
    for (const x of linkedHuntIds(deck)) cur.add(x)
  } else {
    for (const x of linkedHuntIds(deck)) cur.delete(x)
  }
  if (sameSet(cur, initH) && sameSet(animals, initA) && sameQuality(q, initQ)) return p
  const huntsNext = [...cur]
  return syncAutoCounters(
    { ...p, origin: 'proprio', huntsDone: huntsNext, huntedAnimals: [...animals], huntQuality: q },
    huntsNext,
  )
}

function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {
    // fallback abaixo
  }
  return `s-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<ProfileStore>(() => loadStore())
  const active = activeEntry(store)
  const profile = active.profile
  const profiles = store.profiles

  useEffect(() => {
    saveStore(store)
  }, [store])

  // Atualiza o perfil ativo (mesma assinatura do antigo setState) e marca updatedAt.
  const setProfile = useCallback((updater: Profile | ((p: Profile) => Profile)) => {
    setStore((s) => {
      const idx = s.profiles.findIndex((e) => e.id === s.activeId)
      if (idx < 0) return s
      const cur = s.profiles[idx]
      const next =
        typeof updater === 'function' ? (updater as (p: Profile) => Profile)(cur.profile) : updater
      if (next === cur.profile) return s
      const nextProfiles = s.profiles.slice()
      nextProfiles[idx] = { ...cur, profile: next, updatedAt: new Date().toISOString() }
      return { ...s, profiles: nextProfiles }
    })
  }, [])

  // Passos e missões ligados (ROADMAP_STEP_MISSIONS) andam juntos: ver src/lib/missionSync.ts.
  const toggleStep = useCallback((key: string, done: boolean) => {
    setProfile((p) => ({ ...applyStepToggle(p, key, done), origin: 'proprio' }))
  }, [setProfile])

  const addCar = useCallback((id: string) => {
    if (!isKnownCarId(id)) return
    setProfile((p) => {
      if (p.myCars.includes(id)) return p
      return { ...p, origin: 'proprio', myCars: [...p.myCars, id] }
    })
  }, [])

  const removeCar = useCallback((id: string) => {
    setProfile((p) => {
      if (!p.myCars.includes(id) && !p.garage[id]) return p
      const garage = { ...p.garage }
      delete garage[id]
      return { ...p, origin: 'proprio', myCars: p.myCars.filter((c) => c !== id), garage }
    })
  }, [])

  const setBag = useCallback((carId: string, q: number) => {
    const cap = allCarsById[carId]?.capacity ?? 0
    if (cap <= 0) return
    setProfile((p) => {
      const next = Math.max(0, Math.min(cap, Math.floor(q)))
      const prev = p.garage[carId] ?? { q: 0, v: 0 }
      const garage = { ...p.garage }
      if (next <= 0) delete garage[carId]
      else garage[carId] = { q: next, v: prev.v }
      return { ...p, origin: 'proprio', garage }
    })
  }, [])

  const setBagValue = useCallback((carId: string, v: number) => {
    setProfile((p) => {
      const entry = p.garage[carId]
      if (!entry || entry.q <= 0) return p
      const val = Math.max(0, Math.min(999_999_999, Math.floor(Number.isFinite(v) ? v : 0)))
      if (val === entry.v) return p
      return { ...p, origin: 'proprio', garage: { ...p.garage, [carId]: { ...entry, v: val } } }
    })
  }, [])

  const clearBag = useCallback((carId: string) => {
    setProfile((p) => {
      if (!p.garage[carId]) return p
      const garage = { ...p.garage }
      delete garage[carId]
      return { ...p, origin: 'proprio', garage }
    })
  }, [])

  const clearAllBags = useCallback(() => {
    setProfile((p) => ({ ...p, origin: 'proprio', garage: {} }))
  }, [])

  const setMission = useCallback((id: string, status: MissionStatus) => {
    setProfile((p) => ({ ...applyMissionStatus(p, id, status), origin: 'proprio' }))
  }, [setProfile])

  const setMissed = useCallback((id: string, status: MissedStatus) => {
    setProfile((p) => ({
      ...p,
      origin: 'proprio',
      missed: { ...p.missed, [id]: status },
    }))
  }, [])

  const setMoney = useCallback((patch: Partial<Profile['money']>) => {
    setProfile((p) => ({ ...p, origin: 'proprio', money: { ...p.money, ...patch } }))
  }, [])

  const setRelationship = useCallback((patch: Partial<Profile['relationship']>) => {
    setProfile((p) => ({
      ...p,
      origin: 'proprio',
      relationship: { ...p.relationship, ...patch },
    }))
  }, [])

  const addSave = useCallback((slot: string, note: string) => {
    const s = slot.trim().slice(0, 80)
    if (!s) return
    setProfile((p) => ({
      ...p,
      origin: 'proprio',
      saves: [
        { id: newId(), slot: s, note: note.trim().slice(0, 280), createdAt: new Date().toISOString() },
        ...p.saves,
      ],
    }))
  }, [])

  const removeSave = useCallback((id: string) => {
    setProfile((p) => ({ ...p, origin: 'proprio', saves: p.saves.filter((s) => s.id !== id) }))
  }, [])

  const setMapFound = useCallback((placeId: string, found: boolean) => {
    setProfile((p) => {
      const has = p.mapFound.includes(placeId)
      if (found === has) return p
      return {
        ...p,
        origin: 'proprio',
        mapFound: found ? [...p.mapFound, placeId] : p.mapFound.filter((id) => id !== placeId),
      }
    })
  }, [])

  const clearMapFound = useCallback(() => {
    setProfile((p) => (p.mapFound.length === 0 ? p : { ...p, origin: 'proprio', mapFound: [] }))
  }, [])

  const setMapFav = useCallback((id: string, fav: boolean) => {
    if (!isMapEntityId(id)) return
    setProfile((p) => {
      const cur = p.mapFav ?? []
      const has = cur.includes(id)
      if (fav === has) return p
      return {
        ...p,
        origin: 'proprio',
        mapFav: fav ? [...cur, id] : cur.filter((x) => x !== id),
      }
    })
  }, [setProfile])

  const setMapNote = useCallback((id: string, note: string) => {
    if (!isMapEntityId(id)) return
    setProfile((p) => {
      const clean = note.replace(/\r/g, '').trim().slice(0, 280)
      const notes = { ...(p.mapNotes ?? {}) }
      const prev = notes[id] ?? ''
      if (clean === prev) return p
      if (clean) notes[id] = clean
      else delete notes[id]
      return { ...p, origin: 'proprio', mapNotes: notes }
    })
  }, [setProfile])

  const setRandyDone = useCallback((id: string, done: boolean) => {
    setProfile((p) => {
      const has = p.randyDone.includes(id)
      if (done === has) return p
      return {
        ...p,
        origin: 'proprio',
        randyDone: done ? [...p.randyDone, id] : p.randyDone.filter((x) => x !== id),
      }
    })
  }, [])

  const setHuntDone = useCallback((id: string, done: boolean) => {
    if (!isHuntId(id)) return
    setProfile((p) => applyHuntDone(p, id, done))
  }, [setProfile])

  const setAnimalHunted = useCallback((animalId: string, done: boolean) => {
    if (!isHuntAnimalId(animalId)) return
    setProfile((p) => applyAnimalHunted(p, animalId, done))
  }, [setProfile])

  const setHuntQuality = useCallback((id: string, quality: HuntQuality | null) => {
    const isAnimal = isHuntAnimalId(id)
    const isLegend = id.startsWith('leg-') && isHuntId(id)
    if (!isAnimal && !isLegend) return
    setProfile((p) => {
      const curQ = p.huntQuality ?? {}
      const prev = curQ[id] ?? null
      const alreadyHunted = isAnimal ? (p.huntedAnimals ?? []).includes(id) : (p.huntsDone ?? []).includes(id)
      if (prev === quality && (quality === null || alreadyHunted)) return p
      const q: Record<string, HuntQuality> = { ...curQ }
      if (quality === null) delete q[id]
      else q[id] = quality
      let next: Profile = { ...p, origin: 'proprio', huntQuality: q }
      // Registrar a qualidade (P ou G) também marca a caça como feita (e conclui o deck se for o último animal).
      if (quality !== null) next = isAnimal ? applyAnimalHunted(next, id, true) : applyHuntDone(next, id, true)
      return next
    })
  }, [setProfile])

  const setFaunaDone = useCallback((id: string, done: boolean) => {
    if (!isFaunaId(id)) return
    setProfile((p) => {
      const cur = new Set(p.faunaDone ?? [])
      if (done === cur.has(id)) return p
      if (done) cur.add(id)
      else cur.delete(id)
      return syncAutoCounters({ ...p, origin: 'proprio', faunaDone: [...cur] }, p.huntsDone ?? [])
    })
  }, [setProfile])

  const setFaunaOther = useCallback((value: number) => {
    setProfile((p) => {
      const next = Math.max(0, Math.min(100, Math.floor(Number.isFinite(value) ? value : 0)))
      if (next === (p.faunaOther ?? 0)) return p
      return syncAutoCounters({ ...p, origin: 'proprio', faunaOther: next }, p.huntsDone ?? [])
    })
  }, [setProfile])

  const setChallengeDone = useCallback((id: string, done: boolean) => {
    if (!isChallengeId(id)) return
    setProfile((p) => {
      const cur = p.challengesDone ?? []
      const has = cur.includes(id)
      if (done === has) return p
      return {
        ...p,
        origin: 'proprio',
        challengesDone: done ? [...cur, id] : cur.filter((x) => x !== id),
      }
    })
  }, [setProfile])

  const setChecklistCounter = useCallback((id: string, value: number) => {
    // “Caçadas do Bret” e “Espécies estudadas” são automáticos (abas Caças e Fauna); não aceitam edição manual.
    if (id === 'bret-hunts' || id === 'wildlife') return
    setProfile((p) => {
      const next = clampCounter(id, value)
      const prev = p.checklist.counters[id] ?? 0
      if (next === prev) return p
      const counters = { ...p.checklist.counters }
      if (next <= 0) delete counters[id]
      else counters[id] = next
      return { ...p, origin: 'proprio', checklist: { ...p.checklist, counters } }
    })
  }, [])

  const setChecklistCheck = useCallback((id: string, done: boolean) => {
    setProfile((p) => {
      const has = p.checklist.checks.includes(id)
      if (done === has) return p
      return {
        ...p,
        origin: 'proprio',
        checklist: {
          ...p.checklist,
          checks: done ? [...p.checklist.checks, id] : p.checklist.checks.filter((x) => x !== id),
        },
      }
    })
  }, [])

  const setChoice = useCallback((id: string, side: ChoiceSide | null) => {
    if (!isChoiceId(id)) return
    setProfile((p) => {
      const cur = p.choices[id]
      if (side === null) {
        if (!cur) return p
        const choices = { ...p.choices }
        delete choices[id]
        return { ...p, origin: 'proprio', choices }
      }
      if (cur === side) return p
      return { ...p, origin: 'proprio', choices: { ...p.choices, [id]: side } }
    })
  }, [setProfile])

  const setSeenVersion = useCallback((version: string) => {
    setProfile((p) => (p.seenVersion === version ? p : { ...p, seenVersion: version }))
  }, [setProfile])

  const replaceProfile = useCallback((p: Profile) => {
    setProfile(p)
  }, [])

  const resetClean = useCallback(() => {
    setProfile(makeCleanProfile())
  }, [setProfile])

  const switchProfile = useCallback((id: string) => {
    setStore((s) => switchActive(s, id))
  }, [])

  const createProfile = useCallback((name?: string) => {
    const id = newProfileId()
    setStore((s) => {
      const res = addProfile(s, { id, name, profile: makeCleanProfile() })
      return res ? res.store : s
    })
  }, [])

  const duplicateProfile = useCallback((id: string) => {
    const newId = newProfileId()
    setStore((s) => {
      const res = duplicateProfileInStore(s, id, newId)
      return res ? res.store : s
    })
  }, [])

  const renameProfile = useCallback((id: string, name: string) => {
    setStore((s) => renameProfileInStore(s, id, name))
  }, [])

  const deleteProfile = useCallback((id: string) => {
    setStore((s) => removeProfile(s, id))
  }, [])

  const importProfile = useCallback((p: Profile, name?: string) => {
    const id = newProfileId()
    setStore((s) => {
      const res = importProfileAsNew(s, p, { id, name })
      return res ? res.store : s
    })
  }, [])

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      profiles,
      activeProfileId: active.id,
      activeProfileName: active.name,
      switchProfile,
      createProfile,
      duplicateProfile,
      renameProfile,
      deleteProfile,
      importProfile,
      toggleStep,
      addCar,
      removeCar,
      setBag,
      setBagValue,
      clearBag,
      clearAllBags,
      setMission,
      setMissed,
      setMoney,
      setRelationship,
      addSave,
      removeSave,
      setMapFound,
      clearMapFound,
      setMapFav,
      setMapNote,
      setRandyDone,
      setHuntDone,
      setAnimalHunted,
      setHuntQuality,
      setFaunaDone,
      setFaunaOther,
      setChallengeDone,
      setChecklistCounter,
      setChecklistCheck,
      setChoice,
      setSeenVersion,
      replaceProfile,
      resetClean,
    }),
    [
      profile,
      profiles,
      active,
      switchProfile,
      createProfile,
      duplicateProfile,
      renameProfile,
      deleteProfile,
      importProfile,
      setProfile,
      toggleStep,
      addCar,
      removeCar,
      setBag,
      setBagValue,
      clearBag,
      clearAllBags,
      setMission,
      setMissed,
      setMoney,
      setRelationship,
      addSave,
      removeSave,
      setMapFound,
      clearMapFound,
      setMapFav,
      setMapNote,
      setRandyDone,
      setHuntDone,
      setAnimalHunted,
      setHuntQuality,
      setFaunaDone,
      setFaunaOther,
      setChallengeDone,
      setChecklistCounter,
      setChecklistCheck,
      setChoice,
      setSeenVersion,
      replaceProfile,
      resetClean,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProfile(): ProfileContextValue {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useProfile precisa estar dentro de <ProfileProvider>')
  return ctx
}
