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

/** Animais de cada Target Deck (38 no total; ids gerados do nome em inglês). */
export const HUNT_DECK_ANIMALS: Record<string, string[]> = {
  'deck-1': ['animal-whitetail-buck', 'animal-whitetail-doe'],
  'deck-2': ['animal-leonida-wild-white-tom', 'animal-eastern-spotted-skunk', 'animal-wild-boar'],
  'deck-3': ['animal-cane-toad', 'animal-nutria', 'animal-nile-monitor'],
  'deck-4': ['animal-golden-fox', 'animal-eastern-diamondback-rattlesnake', 'animal-nine-banded-armadillo'],
  'deck-5': ['animal-northern-black-coyote', 'animal-black-fox', 'animal-leonida-black-panther'],
  'deck-6': ['animal-american-crocodile', 'animal-leonida-cottonmouth', 'animal-marsh-rabbit'],
  'deck-7': ['animal-northern-albino-raccoon', 'animal-canada-goose', 'animal-north-american-white-river-otter'],
  'deck-8': ['animal-gloriana-opossum', 'animal-spotted-wild-boar', 'animal-american-black-bear'],
  'deck-9': ['animal-gulf-coast-box-turtle', 'animal-blue-axanthic-iguana', 'animal-leonida-black-bobcat'],
  'deck-10': ['animal-round-tailed-muskrat', 'animal-albino-american-alligator', 'animal-mosaic-mottled-duck'],
  'deck-11': ['animal-super-red-iguana', 'animal-softshell-turtle', 'animal-piebald-whitetail-buck'],
  'deck-12': ['animal-northern-silver-coyote', 'animal-soot-spotted-cottontail-rabbit', 'animal-albino-spectacled-caiman'],
  'deck-13': ['animal-unique-panther'],
  'deck-14': ['animal-unique-coyote'],
  'deck-15': ['animal-unique-white-fox'],
}

export const HUNT_ANIMAL_DECK: Record<string, string> = Object.fromEntries(
  Object.entries(HUNT_DECK_ANIMALS).flatMap(([deck, ids]) => ids.map((id) => [id, deck])),
)

export const HUNT_ANIMAL_IDS: string[] = Object.keys(HUNT_ANIMAL_DECK)

export function isHuntAnimalId(id: string): boolean {
  return id in HUNT_ANIMAL_DECK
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
