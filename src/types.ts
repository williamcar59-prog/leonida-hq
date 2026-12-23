export type MissionStatus = 'done' | 'open' | 'locked' | 'lost'
export type ProfileKind = 'Professional' | 'Hardened' | 'Violent' | 'Psycho'
export type MissedStatus = 'pending' | 'done' | 'lost'
export type Origin = 'autor' | 'proprio'
/** Lado de uma escolha catalogada no verificador de finais. */
export type ChoiceSide = 'clean' | 'harsh'
/** Melhor qualidade de carcaça registrada para uma caça: Pristine (perfeita) ou Good (boa). */
export type HuntQuality = 'pristine' | 'good'

export interface BagEntry {
  q: number
  v: number
}

export interface ManualSave {
  id: string
  slot: string
  note: string
  createdAt: string
}

export interface MoneyState {
  cash: number
  checking: number
  savings: number
  fee75Paid: boolean
  reserve150: boolean
}

export interface RelationshipState {
  level: 1 | 2 | 3 | 4
  itADateDone: boolean
  datesDone: boolean
  jasonProfile: ProfileKind
  luciaProfile: ProfileKind
}

export interface ChecklistState {
  /** Contadores do checklist de 100% (id → valor atual, limitado ao alvo). */
  counters: Record<string, number>
  /** Itens manuais marcados (ids de checks100). */
  checks: string[]
}

export interface Profile {
  version: 1
  /** 'autor' só existe em perfis antigos do save do autor; novos perfis são sempre 'proprio'. */
  origin: Origin
  /** true depois que a pessoa concluiu (ou pulou) o assistente “Configurar meu save”. */
  setupDone: boolean
  steps: Record<string, boolean>
  garage: Record<string, BagEntry>
  /** Ids dos carros na garagem do jogador (os 16 originais + catálogo extra). */
  myCars: string[]
  /** Ids dos lugares do mapa marcados como encontrados/visitados. */
  mapFound: string[]
  /** Ids favoritos do mapa (lugares L…, carros randy-…, caças deck-/leg-… e pontos de fauna). A ordem é a ordem da rota. */
  mapFav: string[]
  /** Notas pessoais por item do mapa (máx. 280 caracteres cada). */
  mapNotes: Record<string, string>
  /** Ids dos carros do Randy já entregues (prefixo randy-). */
  randyDone: string[]
  /** Ids dos Target Decks (deck-1…deck-15) e lendários (leg-…) já caçados. */
  huntsDone: string[]
  /** Ids dos animais individuais dos Target Decks já caçados (animal-…; 38 no total). */
  huntedAnimals: string[]
  /** Qualidade da carcaça registrada por animal (animal-…) ou lendário (leg-…): 'pristine' | 'good'. */
  huntQuality: Record<string, HuntQuality>
  /** Ids das espécies do catálogo de Fauna (61 animais de caça + 35 peixes) já estudadas. */
  faunaDone: string[]
  /** Outras espécies estudadas fora das listas (aves, mamíferos, pets…), 0–100, para fechar as 100 do contador. */
  faunaOther: number
  /** Ids dos 80 Desafios do jogo (ch-…, 8 categorias × 10) já concluídos. */
  challengesDone: string[]
  missions: Record<string, MissionStatus>
  missed: Record<string, MissedStatus>
  money: MoneyState
  relationship: RelationshipState
  saves: ManualSave[]
  /** Checklist de 100% (contadores e itens manuais). */
  checklist: ChecklistState
  /** Escolhas registradas no verificador de finais (id da decisão → lado limpo/duro). */
  choices: Record<string, ChoiceSide>
  /** Última versão do changelog que a pessoa marcou como vista (opcional em perfis antigos). */
  seenVersion?: string
}

/** Um perfil salvo neste navegador (nome + save completo). */
export interface ProfileEntry {
  id: string
  name: string
  createdAt: string
  updatedAt?: string
  profile: Profile
}

/** Container de perfis salvos em `leonida-hq:perfis:v1` (o ativo é espelhado em `leonida-hq:perfil:v1`). */
export interface ProfileStore {
  version: 1
  activeId: string
  profiles: ProfileEntry[]
}
