/**
 * Metadados leves das caças do Bret (ids e vínculos deck ↔ lendário).
 * Fica separado de `hunts.ts` para o bundle inicial (perfil/validação) não carregar
 * as fichas, dicas e coordenadas — elas só entram na aba Caças, no Mapa e na Busca.
 */
export type WeaponKey = 'SM-69' | 'W-22' | 'Mediator'

export const HUNT_DECK_IDS = [
  'deck-1',
  'deck-2',
  'deck-3',
  'deck-4',
  'deck-5',
  'deck-6',
  'deck-7',
  'deck-8',
  'deck-9',
  'deck-10',
  'deck-11',
  'deck-12',
  'deck-13',
  'deck-14',
  'deck-15',
]

export const HUNT_LEGENDARY_IDS = [
  'leg-buck',
  'leg-swamp-gator',
  'leg-crocodile',
  'leg-golf-gator',
  'leg-boar',
  'leg-bear',
  'leg-panther',
  'leg-coyote',
  'leg-white-fox',
  'leg-karkinos',
  'leg-gang-panther',
]

const ALL_HUNT_IDS = new Set<string>([...HUNT_DECK_IDS, ...HUNT_LEGENDARY_IDS])

/** Animal lendário único que é o alvo dos decks 13–15. */
export const LEGENDARY_BY_DECK: Record<string, string> = {
  'deck-13': 'leg-panther',
  'deck-14': 'leg-coyote',
  'deck-15': 'leg-white-fox',
}

export function isHuntId(id: string): boolean {
  return ALL_HUNT_IDS.has(id)
}

/** Decks 13–15 e o lendário correspondente contam como o mesmo feito. */
export function linkedHuntIds(id: string): string[] {
  if (id in LEGENDARY_BY_DECK) return [id, LEGENDARY_BY_DECK[id]]
  const deck = Object.keys(LEGENDARY_BY_DECK).find((d) => LEGENDARY_BY_DECK[d] === id)
  if (deck) return [deck, id]
  return [id]
}

export function isHuntDone(done: readonly string[], id: string): boolean {
  return linkedHuntIds(id).some((x) => done.includes(x))
}
