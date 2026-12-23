/**
 * Lista leve das 96 espécies do catálogo de Fauna (61 animais de caça + 35 peixes).
 * Fica no bundle inicial (perfil/validação/contador automático); as fichas completas
 * ficam em `fauna.ts` (chunk lazy da aba Fauna, da busca e do mapa).
 */

/** Nomes em inglês dos 61 animais de caça (ordem do menu Progress > Animals > Hunting). */
export const FAUNA_ANIMAL_NAMES = [
  'Albino American Alligator',
  'American Alligator',
  'Albino Spectacled Caiman',
  'American Black Bear',
  'American Crocodile',
  'American Red Fox',
  'Black Fox',
  'Blue Axanthic Iguana',
  'Box Turtle',
  'Canada Goose',
  'Cane Toad',
  'Corn Snake',
  'Eastern Coral Snake',
  'Eastern Cottontail Rabbit',
  'Eastern Diamondback Rattlesnake',
  'Eastern Gray Squirrel',
  'Eastern Spotted Skunk',
  'Gloriana Opossum',
  'Golden Fox',
  'Gray Fox',
  'Green Iguana',
  'Gulf Coast Box Turtle',
  'Leonida Black Bobcat',
  'Leonida Bobcat',
  'Leonida Black Panther',
  'Leonida Cottonmouth',
  'Leonida Kingsnake',
  'Leonida Panther',
  'Leonida Wild Turkey',
  'Leonida Wild White Tom',
  'Marsh Rabbit',
  'Mosaic Mottled Duck',
  'Mottled Duck',
  'Nile Monitor',
  'Nine-Banded Armadillo',
  'North American River Otter',
  'Northern Albino Raccoon',
  'Northern Black Coyote',
  'Northern Coyote',
  'Northern Raccoon',
  'Northern Silver Coyote',
  'Nutria',
  'Piebald Whitetail Buck',
  'Round-Tailed Muskrat',
  'Snapping Turtle',
  'Softshell Turtle',
  'Soot-Spotted Cottontail Rabbit',
  'Spectacled Caiman',
  'Spotted Wild Boar',
  'Super Red Iguana',
  'White River Otter',
  'Whitetail Deer',
  'Wild Boar',
  'Unique Swamp Alligator',
  'Unique Black Bear',
  'Unique Wild Boar',
  'Unique Coyote',
  'Unique Crocodile',
  'Unique Buck',
  'Unique White Fox',
  'Unique Panther',
] as const

/** Nomes em inglês dos 35 peixes (ordem do menu Progress > Animals > Fishing). */
export const FAUNA_FISH_NAMES = [
  'American Eel',
  'Atlantic Spadefish',
  'Atlantic Spanish Mackerel',
  'Atlantic Tarpon',
  'Atlantic Thread Herring',
  'Black Drum',
  'Black Grouper',
  'Bluegill',
  'Bluestriped Grunt',
  'Candy Fish',
  'Channel Catfish',
  'Cobia',
  'Common Snook',
  'Great Barracuda',
  'Greater Amberjack',
  'Green Moray Eel',
  'Hogfish',
  'Lake Chubsucker',
  'Largemouth Bass',
  'Leonida Gar',
  'Littlehead Porgy',
  'Mahi-Mahi',
  'Northern Red Snapper',
  'Permit',
  'Red Lionfish',
  'Redbreast Sunfish',
  'Redfin Pickerel',
  'Rock Sea Bass',
  'Salt Fish',
  'Spotted Moray Eel',
  'Stoplight Parrotfish',
  'Striped Bass',
  'Tiger Grouper',
  'Yellowfin Tuna',
  'Yellowtail Snapper',
] as const

export function faunaSlug(en: string): string {
  return en
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Id estável de um animal no perfil (`fauna-animal-<slug>`). */
export function faunaAnimalId(en: string): string {
  return `fauna-animal-${faunaSlug(en)}`
}

/** Id estável de um peixe no perfil (`fauna-fish-<slug>`). */
export function faunaFishId(en: string): string {
  return `fauna-fish-${faunaSlug(en)}`
}

/** Ids dos 30 pontos de fauna/pesca no mapa (chaves de favoritos/notas do Mapa 3.0). */
export const FAUNA_SPOT_IDS = [
  'mount-kalaga',
  'capri',
  'hamlet',
  'hamlet-pesca',
  'grassrivers',
  'cottonmouth',
  'buckskin',
  'lake-leonida',
  'lake-tallaloko',
  'nehrling',
  'emerald',
  'gullet',
  'watson',
  'port-gellhorn',
  'okchiloha',
  'partridge',
  'draper',
  'millport',
  'leonida-bay',
  'straits-keylento',
  'straits-south',
  'atlantic-vice',
  'atlantic-south',
  'atlantic-leonard',
  'gulf-west',
  'gulf-south',
  'abismo',
  'shoeless',
  'riquezas',
  'vice-bay',
] as const

const SPOT_IDS = new Set<string>(FAUNA_SPOT_IDS)

export function isFaunaSpotId(id: string): boolean {
  return SPOT_IDS.has(id)
}

export const FAUNA_ANIMAL_TOTAL = FAUNA_ANIMAL_NAMES.length // 61
export const FAUNA_FISH_TOTAL = FAUNA_FISH_NAMES.length // 35
export const FAUNA_TOTAL = FAUNA_ANIMAL_TOTAL + FAUNA_FISH_TOTAL // 96

const ANIMAL_IDS = new Set<string>(FAUNA_ANIMAL_NAMES.map(faunaAnimalId))
const FISH_IDS = new Set<string>(FAUNA_FISH_NAMES.map(faunaFishId))
const ALL_IDS = new Set<string>([...ANIMAL_IDS, ...FISH_IDS])

/** Ids válidos do catálogo de Fauna (96). */
export const FAUNA_IDS: string[] = [...ALL_IDS]

export function isFaunaId(id: string): boolean {
  return ALL_IDS.has(id)
}

export function isFaunaAnimalId(id: string): boolean {
  return ANIMAL_IDS.has(id)
}

export function isFaunaFishId(id: string): boolean {
  return FISH_IDS.has(id)
}
