import { isKnownCarId } from '../data/allCars'
import { roadmapSteps } from '../data/roadmap'
import type { MoneyState, Profile, ProfileKind, RelationshipState } from '../types'

/** Respostas do assistente “Configurar meu save”. */
export interface SetupConfig {
  chapter: number
  /** Último passo concluído dentro do capítulo escolhido (null = nenhum passo dele ainda). */
  lastStepKey: string | null
  myCars: string[]
  money: MoneyState
  relationship: RelationshipState
}

const PROFILE_KINDS: ProfileKind[] = ['Professional', 'Hardened', 'Violent', 'Psycho']

/**
 * Marca como concluídos todos os passos dos capítulos anteriores e, no capítulo escolhido,
 * os passos até `lastStepKey` (inclusive). O resto fica pendente.
 */
export function stepsUpTo(chapter: number, lastStepKey: string | null): Record<string, boolean> {
  const done: Record<string, boolean> = {}
  const validLast =
    lastStepKey && roadmapSteps.some((s) => s.chapter === chapter && s.key === lastStepKey) ? lastStepKey : null
  for (const s of roadmapSteps) {
    if (s.chapter < chapter) {
      done[s.key] = true
    } else if (s.chapter === chapter) {
      if (!validLast) break
      done[s.key] = true
      if (s.key === validLast) break
    } else {
      break
    }
  }
  return done
}

function cleanMoney(src: Partial<MoneyState> | undefined): MoneyState {
  const n = (v: unknown) => {
    const x = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(x) && x > 0 ? Math.min(999_999_999, Math.floor(x)) : 0
  }
  return {
    cash: n(src?.cash),
    checking: n(src?.checking),
    savings: n(src?.savings),
    fee75Paid: src?.fee75Paid === true,
    reserve150: src?.reserve150 === true,
  }
}

function cleanRelationship(src: Partial<RelationshipState> | undefined, base: RelationshipState): RelationshipState {
  const raw = Number(src?.level)
  const level = (raw === 2 || raw === 3 || raw === 4 ? raw : 1) as 1 | 2 | 3 | 4
  const jp = PROFILE_KINDS.includes(src?.jasonProfile as ProfileKind)
    ? (src!.jasonProfile as ProfileKind)
    : base.jasonProfile
  const lp = PROFILE_KINDS.includes(src?.luciaProfile as ProfileKind)
    ? (src!.luciaProfile as ProfileKind)
    : base.luciaProfile
  return {
    level,
    itADateDone: src?.itADateDone ?? base.itADateDone,
    datesDone: src?.datesDone ?? base.datesDone,
    jasonProfile: jp,
    luciaProfile: lp,
  }
}

/**
 * Monta o perfil final a partir do perfil base + respostas do assistente.
 * Preserva missões/perdíveis do Cap. 4, diário de saves e lugares marcados no mapa;
 * substitui roteiro, garagem (mantendo bolsas dos carros que continuarem), dinheiro e final.
 */
export function buildSetupProfile(base: Profile, cfg: SetupConfig): Profile {
  const myCars: string[] = []
  for (const id of cfg.myCars) {
    if (isKnownCarId(id) && !myCars.includes(id)) myCars.push(id)
  }
  const garage: Profile['garage'] = {}
  for (const [id, entry] of Object.entries(base.garage)) {
    if (myCars.includes(id)) garage[id] = entry
  }
  const rawChapter = Math.floor(Number(cfg.chapter))
  const chapter = Number.isFinite(rawChapter) ? Math.min(5, Math.max(1, rawChapter)) : 1
  return {
    ...base,
    version: 1,
    origin: 'proprio',
    setupDone: true,
    steps: stepsUpTo(chapter, cfg.lastStepKey),
    myCars,
    garage,
    money: cleanMoney(cfg.money),
    relationship: cleanRelationship(cfg.relationship, base.relationship),
  }
}

/** Lê o estado atual do perfil para pré-preencher o assistente (modo “editar configuração”). */
export function initialSetupFromProfile(p: Profile): SetupConfig {
  let lastDone: (typeof roadmapSteps)[number] | null = null
  for (const s of roadmapSteps) if (p.steps[s.key]) lastDone = s
  const chapter = lastDone ? lastDone.chapter : 1
  return {
    chapter,
    lastStepKey: lastDone && lastDone.chapter === chapter ? lastDone.key : null,
    myCars: [...p.myCars],
    money: { ...p.money },
    relationship: { ...p.relationship },
  }
}
