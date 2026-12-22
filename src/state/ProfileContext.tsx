import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { carsById } from '../data/cars'
import { makeAuthorProfile, makeCleanProfile } from '../data/seed'
import type { MissedStatus, MissionStatus, Profile } from '../types'
import { loadProfile, saveProfile } from '../lib/storage'

interface ProfileContextValue {
  profile: Profile
  toggleStep: (n: number, done: boolean) => void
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
  replaceProfile: (p: Profile) => void
  resetClean: () => void
  resetAuthor: () => void
}

const Ctx = createContext<ProfileContextValue | null>(null)

function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {
    // fallback abaixo
  }
  return `s-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(() => loadProfile())

  useEffect(() => {
    saveProfile(profile)
  }, [profile])

  const toggleStep = useCallback((n: number, done: boolean) => {
    setProfile((p) => {
      const steps = { ...p.steps }
      if (done) steps[String(n)] = true
      else delete steps[String(n)]
      return { ...p, origin: 'proprio', steps }
    })
  }, [])

  const setBag = useCallback((carId: string, q: number) => {
    const cap = carsById[carId]?.capacity ?? 0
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
    setProfile((p) => ({
      ...p,
      origin: 'proprio',
      missions: { ...p.missions, [id]: status },
    }))
  }, [])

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

  const replaceProfile = useCallback((p: Profile) => {
    setProfile(p)
  }, [])

  const resetClean = useCallback(() => {
    setProfile(makeCleanProfile())
  }, [])

  const resetAuthor = useCallback(() => {
    setProfile(makeAuthorProfile())
  }, [])

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      toggleStep,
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
      replaceProfile,
      resetClean,
      resetAuthor,
    }),
    [
      profile,
      toggleStep,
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
      replaceProfile,
      resetClean,
      resetAuthor,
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
