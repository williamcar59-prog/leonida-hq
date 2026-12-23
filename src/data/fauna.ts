import { HUNT_ANIMALS, HUNT_WEAPONS, LEGENDARY_ANIMALS, TARGET_DECKS } from './hunts'
import type { WeaponKey } from './hunts'
import { faunaAnimalId, faunaFishId } from './faunaMeta'

export type FaunaKind = 'animal' | 'fish'
export type FaunaCategory =
  | 'big'
  | 'small'
  | 'birds'
  | 'gators'
  | 'iguanas'
  | 'snakes'
  | 'turtles'
  | 'amphibian'
  | 'unique'
export type LureSize = 'small' | 'medium' | 'large' | 'candy'
export type WaterKind = 'fresh' | 'salt'
export type FaunaSpotKind = 'land' | 'fresh' | 'salt'

export const FAUNA_CATEGORIES: { id: FaunaCategory; label: string; short: string }[] = [
  { id: 'big', label: 'Grandes e predadores', short: 'Grandes' },
  { id: 'small', label: 'Pequenos mamíferos', short: 'Pequenos' },
  { id: 'birds', label: 'Aves', short: 'Aves' },
  { id: 'gators', label: 'Jacarés, crocodilo e caimãs', short: 'Jacarés' },
  { id: 'iguanas', label: 'Iguanas e varano', short: 'Iguanas' },
  { id: 'snakes', label: 'Cobras', short: 'Cobras' },
  { id: 'turtles', label: 'Tartarugas', short: 'Tartarugas' },
  { id: 'amphibian', label: 'Anfíbio', short: 'Anfíbio' },
  { id: 'unique', label: 'Únicos (Snapmatic)', short: 'Únicos' },
]

export function faunaCategoryLabel(cat: FaunaCategory): string {
  return FAUNA_CATEGORIES.find((c) => c.id === cat)?.label ?? cat
}

export const LURE_LABELS: Record<LureSize, string> = {
  small: 'Pequena',
  medium: 'Média',
  large: 'Grande',
  candy: 'Candy Cane',
}

export const WATER_LABELS: Record<WaterKind, string> = {
  fresh: 'Água doce',
  salt: 'Água salgada',
}

export const SPOT_KIND_LABELS: Record<FaunaSpotKind, string> = {
  land: 'Terra',
  fresh: 'Água doce',
  salt: 'Mar',
}

/** Cores dos pinos de fauna no mapa por habitat. */
export const FAUNA_COLORS: Record<FaunaSpotKind, string> = {
  land: '#ffb454',
  fresh: '#4cc9f0',
  salt: '#2ee6a6',
}

/** Ícone de peixe (pinos de água doce/mar). Para terra usamos a pata (MAP_HUNT_ICON). */
export const MAP_FISH_ICON =
  'M2 12c3.8-4.8 9.6-5.8 14.4-2.2L20.5 6.5v11l-4.1-3.3C11.6 17.8 5.8 16.8 2 12zm12.6-2.9a1 1 0 100 2 1 1 0 000-2z'

/** Texto da isca por tamanho + água. */
export function lureLabel(size: LureSize, water?: WaterKind): string {
  if (size === 'candy') return 'Isca Candy Cane'
  const w = water === 'fresh' ? 'água doce' : 'água salgada'
  return `Isca ${LURE_LABELS[size].toLowerCase()} de ${w}`
}

export interface FaunaMapSpot {
  id: string
  kind: FaunaSpotKind
  kindLabel: string
  label: string
  /** Linha curta do balão (o que achar ali). */
  sub: string
  where: string
  x: number
  y: number
  href: string
}

const SPOT_SEEDS: Omit<FaunaMapSpot, 'kindLabel' | 'href'>[] = [
  {
    id: 'mount-kalaga',
    kind: 'land',
    label: 'Mount Kalaga National Park',
    sub: 'Mata, montanha e campos — cervos, javalis, ursos, raposas, linces, esquilos e perus',
    where:
      'Parque Nacional Mount Kalaga, no condado de Lummox: estude cervos, javalis, ursos, raposas, linces, esquilos, coelhos, perus e cobras nas matas e campos.',
    x: -3430.5,
    y: 6370.6,
  },
  {
    id: 'capri',
    kind: 'land',
    label: 'Capri e Key Lento',
    sub: 'Costões e pedras — iguanas (verde, azul e vermelha) e varano do Nilo',
    where: 'Costões, pedras e margens de Capri e Key Lento: iguanas e o varano do Nilo tomam sol nas rochas.',
    x: -6508.3,
    y: 341,
  },
  {
    id: 'hamlet',
    kind: 'land',
    label: 'Hamlet e arredores',
    sub: 'Cidade e bordas de mata à noite — guaxinins, gambás e lince',
    where: 'Hamlet, no condado de Mariana: à noite, guaxinins (inclusive o albino) reviram lixo e mato; gambás e lince aparecem nas bordas de mata.',
    x: -2613,
    y: -3460,
  },
  {
    id: 'hamlet-pesca',
    kind: 'fresh',
    label: 'Hamlet · área de pesca',
    sub: 'Região úmida do Hamlet — Jacaré-Americano Albino',
    where: 'Área de pesca perto de Hamlet: o Jacaré-Americano Albino é um spawn raro nas margens dessa região úmida.',
    x: -2850,
    y: -3250,
  },
  {
    id: 'grassrivers',
    kind: 'fresh',
    label: 'The Grassrivers e Wetman Bay',
    sub: 'Pântano, lagoas e rios — jacarés, caimãs, cobras, lontras, aves e o Leonida Gar',
    where: 'The Grassrivers e Wetman Bay, condado de Mariana: jacarés, caimãs, cobra-d’água, lontras, marrecos, perus e iguanas, além do peixe Leonida Gar.',
    x: -2900,
    y: -4650,
  },
  {
    id: 'cottonmouth',
    kind: 'fresh',
    label: 'Lago Cottonmouth',
    sub: 'Lago e brejo — caimãs, tartarugas, nutria e a Enguia-Americana',
    where: 'Lago Cottonmouth, condado de Mariana: caimãs, tartarugas, nutria, rato-almiscareiro e a Enguia-Americana.',
    x: -3400,
    y: -4900,
  },
  {
    id: 'buckskin',
    kind: 'fresh',
    label: 'Buckskin Swamp',
    sub: 'Pântano de Kelly — jacarés, coelhos, tartarugas, Bagre do Canal e Pickerel',
    where: 'Pântano de Buckskin, sul do condado de Kelly: jacarés, caimãs, cobra-d’água, tartarugas, coelho-do-pântano, Bagre do Canal e Pickerel de Nadadeira Vermelha.',
    x: -3845.4,
    y: 1432.1,
  },
  {
    id: 'lake-leonida',
    kind: 'fresh',
    label: 'Lago Leonida',
    sub: 'Lago a nordeste de Ambrosia — Peixe-Doce e Peixe-Salgado',
    where: 'Lago Leonida, a nordeste de Ambrosia (condado de Leonard): Peixe-Doce (isca Candy Cane) e Peixe-Salgado.',
    x: -1975.2,
    y: 4731.9,
  },
  {
    id: 'lake-tallaloko',
    kind: 'fresh',
    label: 'Lago Tallaloko',
    sub: 'Lago no leste de Lummox — Sugador de Lago',
    where: 'Lago Tallaloko, leste do condado de Lummox: Sugador de Lago (Lake Chubsucker).',
    x: -1718.3,
    y: 7122.4,
  },
  {
    id: 'nehrling',
    kind: 'fresh',
    label: 'Rio Nehrling',
    sub: 'Rio no norte de Mariana — Perca-Sol Azul (Bluegill)',
    where: 'Rio Nehrling, norte do condado de Mariana: Perca-Sol Azul (Bluegill).',
    x: -6193.7,
    y: -442.2,
  },
  {
    id: 'emerald',
    kind: 'fresh',
    label: 'Rio Emerald',
    sub: 'Rio em Kelly County — Perca-Sol de Peito Vermelho',
    where: 'Norte do Rio Emerald, condado de Kelly (perto de Emerald Springs): Perca-Sol de Peito Vermelho.',
    x: -4435.1,
    y: 1967.1,
  },
  {
    id: 'gullet',
    kind: 'fresh',
    label: 'Gullet Marsh',
    sub: 'Brejo perto de Watson Bay — Achigã (Largemouth Bass)',
    where: 'Gullet Marsh, perto de Watson Bay: Achigã (Largemouth Bass).',
    x: -4700,
    y: -3300,
  },
  {
    id: 'watson',
    kind: 'salt',
    label: 'Watson Bay',
    sub: 'Baía — Robalo-de-Rocha (Rock Sea Bass)',
    where: 'A oeste de Watson Bay: Robalo-de-Rocha (Rock Sea Bass).',
    x: -5400,
    y: -3350,
  },
  {
    id: 'port-gellhorn',
    kind: 'salt',
    label: 'Port Gellhorn e Ilha Draper',
    sub: 'Costa noroeste — Tarpon do Atlântico',
    where: 'Noroeste de Port Gellhorn (Kelly County) e na ponte da Ilha Draper: Tarpon do Atlântico.',
    x: -7200,
    y: 4200,
  },
  {
    id: 'okchiloha',
    kind: 'salt',
    label: 'Baía de Okchiloha',
    sub: 'Noroeste de Lummox — Corvina-Negra (Black Drum)',
    where: 'Baía de Okchiloha, noroeste do condado de Lummox: Corvina-Negra (Black Drum).',
    x: -4500,
    y: 8800,
  },
  {
    id: 'partridge',
    kind: 'salt',
    label: 'Baía de Partridge',
    sub: 'Norte de Lummox — Robalo-Listrado (Striped Bass)',
    where: 'Baía de Partridge, norte do condado de Lummox: Robalo-Listrado (Striped Bass).',
    x: -2161.4,
    y: 8929.4,
  },
  {
    id: 'draper',
    kind: 'salt',
    label: 'Baía de Draper',
    sub: 'Oeste de Kelly — Garoupa-Tigre (Tiger Grouper)',
    where: 'Oeste da Baía de Draper, condado de Kelly: Garoupa-Tigre (Tiger Grouper).',
    x: -7600,
    y: 4500,
  },
  {
    id: 'millport',
    kind: 'salt',
    label: 'Bacia de Millport',
    sub: 'Costa leste de Lummox — Moreia-Verde (Green Moray Eel)',
    where: 'Bacia de Millport, costa leste do condado de Lummox: Moreia-Verde (Green Moray Eel).',
    x: -350,
    y: 6800,
  },
  {
    id: 'leonida-bay',
    kind: 'salt',
    label: 'Baía de Leonida',
    sub: 'Norte de Mile Zero — Garoupa-Negra e Cioba do Norte',
    where: 'Baía de Leonida: Garoupa-Negra ao norte do Mile Zero Air Station e Cioba do Norte no noroeste da baía, a sudoeste dos Grassrivers.',
    x: -5700,
    y: -5600,
  },
  {
    id: 'straits-keylento',
    kind: 'salt',
    label: 'Estreito de Leonida · Key Lento',
    sub: 'Cavala-Espanhola, Barracuda-Grande e Peixe-Porcino',
    where: 'Estreito de Leonida, ao sul e a nordeste de Key Lento: Cavala-Espanhola, Barracuda-Grande e Peixe-Porcino.',
    x: -3600,
    y: -6250,
  },
  {
    id: 'straits-south',
    kind: 'salt',
    label: 'Estreito de Leonida · sul',
    sub: 'Peixe-Enxada, Permit e Cioba de Cauda Amarela',
    where: 'Sul do Estreito de Leonida (de Mile Zero a Abismo Key): Peixe-Enxada do Atlântico, Permit e Cioba de Cauda Amarela.',
    x: -3200,
    y: -7300,
  },
  {
    id: 'atlantic-vice',
    kind: 'salt',
    label: 'Atlântico · Vice Beach',
    sub: 'Cobia e Sardinha-Fio do Atlântico',
    where: 'Oceano Atlântico, a leste e a nordeste de Vice Beach: Cobia e Sardinha-Fio do Atlântico.',
    x: 2900,
    y: 2250,
  },
  {
    id: 'atlantic-south',
    kind: 'salt',
    label: 'Atlântico · sudeste',
    sub: 'Sudeste de Dalton Island — Olhete-Grande',
    where: 'Oceano Atlântico, a sudeste da Ilha Dalton: Olhete-Grande (Greater Amberjack).',
    x: 2200,
    y: -2200,
  },
  {
    id: 'atlantic-leonard',
    kind: 'salt',
    label: 'Atlântico · leste de Leonard',
    sub: 'Leste do condado de Leonard — Moreia-Pintada',
    where: 'Oceano Atlântico, a leste do condado de Leonard: Moreia-Pintada (Spotted Moray Eel).',
    x: 800,
    y: 4200,
  },
  {
    id: 'gulf-west',
    kind: 'salt',
    label: 'Golfo de Leonida · oeste',
    sub: 'Peixe-Leão (oeste de Bobcat Key) e Atum-Amarelo',
    where: 'Golfo de Leonida, a oeste de Bobcat Key (Peixe-Leão) e a oeste da Baía de Tola em águas mais profundas (Atum-Amarelo).',
    x: -7600,
    y: -1400,
  },
  {
    id: 'gulf-south',
    kind: 'salt',
    label: 'Golfo de Leonida · sul',
    sub: 'Sul das Ilhas Crude — Pargo de Cabeça Pequena',
    where: 'Golfo de Leonida, ao sul das Ilhas Crude: Pargo de Cabeça Pequena (Littlehead Porgy).',
    x: -8300,
    y: 1750,
  },
  {
    id: 'abismo',
    kind: 'salt',
    label: 'Abismo Key',
    sub: 'Águas ao redor da ilha — Roncador de Listras Azuis',
    where: 'Águas ao redor de Abismo Key: Roncador de Listras Azuis (Bluestriped Grunt).',
    x: -4904.5,
    y: -7184.4,
  },
  {
    id: 'shoeless',
    kind: 'salt',
    label: 'Shoeless Keys',
    sub: 'A sudeste das Shoeless Keys — Peixe-Papagaio de Semáforo',
    where: 'A sudeste das Shoeless Keys: Peixe-Papagaio de Semáforo (Stoplight Parrotfish) — desafio do Cal #1 (acima de 2 lb).',
    x: -2413.8,
    y: -4859.3,
  },
  {
    id: 'riquezas',
    kind: 'salt',
    label: 'Riquezas Keys e Goose Key',
    sub: 'Recifes — Mahi-Mahi',
    where: 'Ao sul das Riquezas Keys e nos recifes a sudoeste de Goose Key: Mahi-Mahi.',
    x: -7900,
    y: -5800,
  },
  {
    id: 'vice-bay',
    kind: 'salt',
    label: 'Baía de Vice City',
    sub: 'Norte de Starfish e Waxman — Robalo-Flecha (Common Snook)',
    where: 'Ao norte das ilhas Waxman e Starfish, na baía de Vice City: Robalo-Flecha (Common Snook).',
    x: 1100,
    y: 1200,
  },
]

export const FAUNA_SPOTS: FaunaMapSpot[] = SPOT_SEEDS.map((s) => ({
  ...s,
  kindLabel: SPOT_KIND_LABELS[s.kind],
  href: `#/fauna?spot=${s.id}`,
}))
export const FAUNA_SPOT_BY_ID = new Map(FAUNA_SPOTS.map((s) => [s.id, s]))

export interface FaunaEntry {
  id: string
  kind: FaunaKind
  name: string
  /** Nome original em inglês (também usado na busca). */
  en: string
  category: FaunaCategory | null
  categoryLabel: string
  rare?: boolean
  unique?: boolean
  /** Arma recomendada (animais; aproximada para os que não estão nos Target Decks). */
  weapon?: WeaponKey
  pay?: string
  region: string
  where: string
  tips: string[]
  /** Link para a ficha do Target Deck ou do lendário na aba Caças. */
  huntHref?: string
  /** Link direto do pino do lendário no mapa. */
  legendMapHref?: string
  /** Habitat/ponto aproximado no mapa (FAUNA_SPOTS). */
  spotId?: string
  /** Peixes: água, tamanho da isca, desafio do Cal. */
  water?: WaterKind
  lure?: LureSize
  dare?: string
}

interface AnimalSeed {
  en: string
  pt: string
  cat: FaunaCategory
  spot?: string
  rare?: boolean
  weapon?: WeaponKey
  /** Alias do lendário em `hunts.ts` (animais "Unique ..."). */
  legendAlias?: string
  /** Nome em inglês usado em `hunts.ts`, quando difere do nome do menu Progress. */
  huntEn?: string
  region?: string
  where?: string
  tip?: string
}

const HUNT_BY_EN = new Map(HUNT_ANIMALS.map((a) => [a.en, a]))
const DECK_BY_ID = new Map(TARGET_DECKS.map((d) => [d.id, d]))
const LEGEND_BY_ALIAS = new Map(LEGENDARY_ANIMALS.map((l) => [l.alias, l]))

function buildAnimal(seed: AnimalSeed): FaunaEntry {
  const base: FaunaEntry = {
    id: faunaAnimalId(seed.en),
    kind: 'animal',
    name: seed.pt,
    en: seed.en,
    category: seed.cat,
    categoryLabel: faunaCategoryLabel(seed.cat),
    rare: !!seed.rare,
    unique: seed.cat === 'unique',
    spotId: seed.spot,
    region: seed.region ?? '',
    where: seed.where ?? '',
    tips: seed.tip ? [seed.tip] : [],
  }
  if (seed.legendAlias) {
    const l = LEGEND_BY_ALIAS.get(seed.legendAlias)
    if (l) {
      return {
        ...base,
        weapon: l.weapon,
        pay: l.pay,
        region: l.region,
        where: l.where,
        tips: [...l.tips, 'Caça única do Bret: só aparece depois da dica dele (Snapmatic) e não conta para os 38 animais dos Target Decks.'],
        huntHref: `#/cacas?hunt=${l.id}`,
        legendMapHref: `#/mapa?hunt=${l.id}`,
      }
    }
  }
  if (seed.en === 'Whitetail Deer') {
    const list = HUNT_ANIMALS.filter((a) => a.en === 'Whitetail Buck' || a.en === 'Whitetail Doe')
    const deck = list[0] ? DECK_BY_ID.get(list[0].deckId) : undefined
    if (deck) {
      return {
        ...base,
        weapon: 'SM-69',
        pay: 'US$ 380–505 P / US$ 220–290 G',
        region: deck.region,
        where: deck.where,
        tips: [
          ...deck.tips,
          'O deck #1 pede um macho (Buck) e uma fêmea (Doe); para o estudo com binóculos, qualquer um dos dois conta como Whitetail Deer.',
        ],
        huntHref: `#/cacas?deck=${deck.n}`,
      }
    }
  }
  const h = HUNT_BY_EN.get(seed.huntEn ?? seed.en)
  if (h) {
    const deck = DECK_BY_ID.get(h.deckId)
    if (deck) {
      return {
        ...base,
        weapon: h.weapon,
        pay: h.pay,
        region: deck.region,
        where: deck.where,
        tips: [...deck.tips],
        huntHref: `#/cacas?deck=${deck.n}`,
      }
    }
  }
  return {
    ...base,
    weapon: seed.weapon ?? 'W-22',
    region: seed.region ?? '',
    where: seed.where ?? '',
    tips: seed.tip ? [seed.tip] : [],
  }
}

const ANIMAL_SEEDS: AnimalSeed[] = [
  // ---------- Grandes e predadores (16) ----------
  {
    en: 'Whitetail Deer',
    pt: 'Cariacu (Macho e Fêmea)',
    cat: 'big',
    spot: 'mount-kalaga',
  },
  {
    en: 'Piebald Whitetail Buck',
    pt: 'Cariacu Malhado',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Wild Boar',
    pt: 'Javali',
    cat: 'big',
    spot: 'mount-kalaga',
  },
  {
    en: 'Spotted Wild Boar',
    pt: 'Javali Malhado',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'American Black Bear',
    pt: 'Urso-Negro Americano',
    cat: 'big',
    spot: 'mount-kalaga',
  },
  {
    en: 'Leonida Panther',
    pt: 'Pantera de Leonida',
    cat: 'big',
    spot: 'mount-kalaga',
    weapon: 'SM-69',
    region: 'Mata fechada de Mount Kalaga e interior de Lummox',
    where:
      'Mata fechada de Mount Kalaga e arredores de Lummox County; animal raro e mais ativo à noite, avistado sobretudo nas bordas da floresta.',
    tip: 'Estude de longe com os binóculos; se for caçar, use SM-69 com Focus e tiro único na cabeça/coração para Pristine.',
  },
  {
    en: 'Leonida Black Panther',
    pt: 'Pantera Negra de Leonida',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Northern Coyote',
    pt: 'Coiote do Norte',
    cat: 'big',
    spot: 'mount-kalaga',
    weapon: 'Mediator',
    region: 'Campos e estradas rurais (Kelly, Lummox e Mount Kalaga)',
    where: 'Campos abertos, pastagens e beiras de estrada à noite, principalmente em Kelly County e Lummox.',
    tip: 'Aparece mais à noite e costuma andar sozinho; use o Mediator para um tiro limpo.',
  },
  {
    en: 'Northern Black Coyote',
    pt: 'Coiote Negro do Norte',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Northern Silver Coyote',
    pt: 'Coiote Prateado do Norte',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Leonida Bobcat',
    pt: 'Lince de Leonida',
    cat: 'big',
    spot: 'mount-kalaga',
    weapon: 'Mediator',
    region: 'Bordas de mata (Mount Kalaga e Kelly County)',
    where: 'Mata fechada e bordas de estrada à noite, em Mount Kalaga e no interior de Kelly County; solitário e arisco.',
    tip: 'Mediator de longe com Focus; se fugir, durma para o próximo dia e tente outro horário.',
  },
  {
    en: 'Leonida Black Bobcat',
    pt: 'Lince-Negro de Leonida',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'American Red Fox',
    pt: 'Raposa-Vermelha Americana',
    cat: 'big',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Matas e campos de Mount Kalaga',
    where: 'Matas, campos e beiras de estrada de Mount Kalaga National Park e do interior; mais ativa ao amanhecer e à noite.',
    tip: 'A raposa é pequena: use o W-22 para não estragar a carcaça.',
  },
  {
    en: 'Gray Fox',
    pt: 'Raposa-Cinzenta',
    cat: 'big',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Matas e campos (Mount Kalaga e Kelly County)',
    where: 'Matas e campos à noite; menor e mais acinzentada que as raposas vermelha e dourada.',
    tip: 'W-22 de longe; costuma aparecer perto de árvores e arbustos.',
  },
  {
    en: 'Golden Fox',
    pt: 'Raposa Dourada',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Black Fox',
    pt: 'Raposa Negra',
    cat: 'big',
    spot: 'mount-kalaga',
    rare: true,
  },
  // ---------- Pequenos mamíferos (13) ----------
  {
    en: 'Eastern Cottontail Rabbit',
    pt: 'Coelho-Algodão Oriental',
    cat: 'small',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Campos e clareiras de Mount Kalaga',
    where: 'Campos, clareiras e bordas de mata em Mount Kalaga e arredores rurais; sai cedo pela manhã e no fim da tarde.',
    tip: 'W-22; espere ele parar e mire com Focus para Pristine.',
  },
  {
    en: 'Soot-Spotted Cottontail Rabbit',
    pt: 'Coelho Pintado de Fuligem',
    cat: 'small',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Marsh Rabbit',
    pt: 'Coelho-do-Pântano',
    cat: 'small',
    spot: 'grassrivers',
  },
  {
    en: 'Eastern Gray Squirrel',
    pt: 'Esquilo-Cinzento Oriental',
    cat: 'small',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Árvores de Mount Kalaga',
    where: 'Troncos e galhos das matas de Mount Kalaga National Park e de áreas arborizadas do interior.',
    tip: 'W-22; use os binóculos para achar o esquilo no alto antes de atirar.',
  },
  {
    en: 'Eastern Spotted Skunk',
    pt: 'Gambá Malhado Oriental',
    cat: 'small',
    spot: 'mount-kalaga',
  },
  {
    en: 'Gloriana Opossum',
    pt: 'Gambá da Gloriana',
    cat: 'small',
    spot: 'hamlet',
  },
  {
    en: 'Nine-Banded Armadillo',
    pt: 'Tatu de Nove Bandas',
    cat: 'small',
    spot: 'mount-kalaga',
  },
  {
    en: 'North American River Otter',
    pt: 'Lontra-Norte-Americana',
    cat: 'small',
    spot: 'grassrivers',
    weapon: 'W-22',
    region: 'Margens de rios e lagos (Emerald River e Cottonmouth Lake)',
    where: 'Margens de rios e lagos, principalmente no Emerald River e perto do lago Cottonmouth; também aparece nos Grassrivers.',
    tip: 'W-22; a lontra nada rápido — estude com binóculos enquanto ela boia perto da margem.',
  },
  {
    en: 'White River Otter',
    pt: 'Lontra-Branca Norte-Americana',
    cat: 'small',
    spot: 'grassrivers',
    rare: true,
    huntEn: 'North American White River Otter',
  },
  {
    en: 'Northern Raccoon',
    pt: 'Guaxinim do Norte',
    cat: 'small',
    spot: 'hamlet',
    weapon: 'W-22',
    region: 'Cidades e matas à noite',
    where: 'Becos, lixeiras e ruas de Hamlet e outras cidades à noite; também em matas perto de água.',
    tip: 'W-22; o guaxinim comum é frequente, mas o albino é bem mais difícil de achar.',
  },
  {
    en: 'Northern Albino Raccoon',
    pt: 'Guaxinim Albino do Norte',
    cat: 'small',
    spot: 'hamlet',
    rare: true,
  },
  {
    en: 'Nutria',
    pt: 'Nutria',
    cat: 'small',
    spot: 'cottonmouth',
  },
  {
    en: 'Round-Tailed Muskrat',
    pt: 'Rato-Almiscareiro de Cauda Redonda',
    cat: 'small',
    spot: 'cottonmouth',
  },
  // ---------- Aves (5) ----------
  {
    en: 'Canada Goose',
    pt: 'Ganso-do-Canadá',
    cat: 'birds',
    spot: 'grassrivers',
  },
  {
    en: 'Leonida Wild Turkey',
    pt: 'Peru Selvagem de Leonida',
    cat: 'birds',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Bordas de mata (Mount Kalaga e Kelly County)',
    where: 'Bordas de mata e campos de Mount Kalaga e Kelly County; costuma andar em pequenos bandos.',
    tip: 'W-22; mire no corpo e use Focus para não precisar de um segundo tiro.',
  },
  {
    en: 'Leonida Wild White Tom',
    pt: 'Peru Branco Selvagem de Leonida',
    cat: 'birds',
    spot: 'mount-kalaga',
    rare: true,
  },
  {
    en: 'Mottled Duck',
    pt: 'Marreco Malhado',
    cat: 'birds',
    spot: 'grassrivers',
    weapon: 'W-22',
    region: 'Lagos, lagoas e brejos de água doce',
    where: 'Lagos, lagoas e brejos de água doce espalhados por Leonida; nada perto da margem ou em águas abertas.',
    tip: 'W-22; estude com binóculos da margem e atire de longe.',
  },
  {
    en: 'Mosaic Mottled Duck',
    pt: 'Marreco Mosaico',
    cat: 'birds',
    spot: 'grassrivers',
    rare: true,
  },
  // ---------- Jacarés, crocodilo e caimãs (5) ----------
  {
    en: 'American Alligator',
    pt: 'Jacaré-Americano',
    cat: 'gators',
    spot: 'grassrivers',
    weapon: 'SM-69',
    region: 'Grassrivers, Cottonmouth Lake e Buckskin Swamp',
    where: 'Pântanos e margens de água doce dos Grassrivers, do lago Cottonmouth e de Buckskin Swamp; comum no sul do estado.',
    tip: 'SM-69; veja da margem com os binóculos e atire no ponto vermelho do Focus.',
  },
  {
    en: 'Albino American Alligator',
    pt: 'Jacaré-Americano Albino',
    cat: 'gators',
    spot: 'hamlet-pesca',
    rare: true,
  },
  {
    en: 'American Crocodile',
    pt: 'Crocodilo Americano',
    cat: 'gators',
    spot: 'grassrivers',
  },
  {
    en: 'Spectacled Caiman',
    pt: 'Jacaré-de-Óculos',
    cat: 'gators',
    spot: 'cottonmouth',
    weapon: 'SM-69',
    region: 'Grassrivers e Cottonmouth Lake',
    where: 'Margens e brejos dos Grassrivers e do lago Cottonmouth; menor que o jacaré e fica parado nas margens.',
    tip: 'SM-69 para Pristine; não confunda com o caimã albino, que é raro.',
  },
  {
    en: 'Albino Spectacled Caiman',
    pt: 'Jacaré-de-Óculos Albino',
    cat: 'gators',
    spot: 'cottonmouth',
    rare: true,
  },
  // ---------- Iguanas e varano (4) ----------
  {
    en: 'Green Iguana',
    pt: 'Iguana-Verde',
    cat: 'iguanas',
    spot: 'capri',
    weapon: 'W-22',
    region: 'Costões de Key Lento e Capri',
    where: 'Pedras, muros e costões de Key Lento e Capri; toma sol pela manhã e fica imóvel, fácil de estudar.',
    tip: 'W-22; as iguanas raras (azul e vermelha) aparecem na mesma região.',
  },
  {
    en: 'Blue Axanthic Iguana',
    pt: 'Iguana Azul Axântica',
    cat: 'iguanas',
    spot: 'capri',
    rare: true,
  },
  {
    en: 'Super Red Iguana',
    pt: 'Iguana Vermelha',
    cat: 'iguanas',
    spot: 'capri',
    rare: true,
  },
  {
    en: 'Nile Monitor',
    pt: 'Varano do Nilo',
    cat: 'iguanas',
    spot: 'grassrivers',
  },
  // ---------- Cobras (5) ----------
  {
    en: 'Corn Snake',
    pt: 'Cobra-do-Milho',
    cat: 'snakes',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Campos e bordas de mata do interior',
    where: 'Chão e arbustos em campos e bordas de mata do interior, principalmente em Mount Kalaga e no cinturão rural.',
    tip: 'W-22; cobra pequena e inofensiva — os binóculos resolvem sem precisar atirar.',
  },
  {
    en: 'Eastern Coral Snake',
    pt: 'Cobra-Coral Oriental',
    cat: 'snakes',
    spot: 'mount-kalaga',
    weapon: 'W-22',
    region: 'Serapilheira de áreas úmidas',
    where: 'Folhas secas e serapilheira de áreas úmidas e matas do interior; listrada de vermelho, preto e amarelo.',
    tip: 'W-22; é pequena e peçonhenta — estude de longe e não pise perto.',
  },
  {
    en: 'Eastern Diamondback Rattlesnake',
    pt: 'Cascavel-Diamante Oriental',
    cat: 'snakes',
    spot: 'grassrivers',
  },
  {
    en: 'Leonida Cottonmouth',
    pt: 'Cobra-d’Água de Leonida',
    cat: 'snakes',
    spot: 'grassrivers',
  },
  {
    en: 'Leonida Kingsnake',
    pt: 'Cobra-Rei de Leonida',
    cat: 'snakes',
    spot: 'grassrivers',
    weapon: 'W-22',
    region: 'Pântanos e campos do interior',
    where: 'Pântanos, campos e troncos caídos do interior; preta com anéis claros, imita a coral.',
    tip: 'W-22; procure em troncos e folhas perto da água.',
  },
  // ---------- Tartarugas (4) ----------
  {
    en: 'Box Turtle',
    pt: 'Tartaruga-de-Caixa',
    cat: 'turtles',
    spot: 'grassrivers',
    weapon: 'W-22',
    region: 'Pântanos e margens de rios',
    where: 'Chão de pântanos e margens de rios e lagos, entre folhas e troncos; anda devagar.',
    tip: 'W-22; fácil de estudar com os binóculos — não precisa matar.',
  },
  {
    en: 'Gulf Coast Box Turtle',
    pt: 'Tartaruga de Caixa da Costa do Golfo',
    cat: 'turtles',
    spot: 'grassrivers',
  },
  {
    en: 'Snapping Turtle',
    pt: 'Tartaruga-Mordedora',
    cat: 'turtles',
    spot: 'cottonmouth',
    weapon: 'W-22',
    region: 'Fundo e margens de lagoas de água doce',
    where: 'Lagoas, brejos e rios de água doce; aparece nas margens para botar ovos ou boiando na superfície.',
    tip: 'W-22; cuidado ao chegar perto — ela morde.',
  },
  {
    en: 'Softshell Turtle',
    pt: 'Tartaruga-de-Casco-Mole',
    cat: 'turtles',
    spot: 'grassrivers',
  },
  // ---------- Anfíbio (1) ----------
  {
    en: 'Cane Toad',
    pt: 'Sapo-Cururu',
    cat: 'amphibian',
    spot: 'grassrivers',
  },
  // ---------- Únicos / Snapmatic (8) ----------
  {
    en: 'Unique Swamp Alligator',
    pt: 'Jacaré Pantanoso Notável',
    cat: 'unique',
    legendAlias: 'Snapmatic Swamp Alligator',
  },
  {
    en: 'Unique Black Bear',
    pt: 'Urso-Negro Notável',
    cat: 'unique',
    legendAlias: 'Snapmatic Black Bear',
  },
  {
    en: 'Unique Wild Boar',
    pt: 'Javali Selvagem Notável',
    cat: 'unique',
    legendAlias: 'Snapmatic Wild Boar',
  },
  {
    en: 'Unique Coyote',
    pt: 'Coiote Único',
    cat: 'unique',
    legendAlias: 'Snapmatic Coyote',
  },
  {
    en: 'Unique Crocodile',
    pt: 'Crocodilo Notável',
    cat: 'unique',
    legendAlias: 'Snapmatic Crocodile',
  },
  {
    en: 'Unique Buck',
    pt: 'Cariacu Macho Notável',
    cat: 'unique',
    legendAlias: 'Snapmatic Buck',
  },
  {
    en: 'Unique White Fox',
    pt: 'Raposa Branca Única',
    cat: 'unique',
    legendAlias: 'Snapmatic White Fox',
  },
  {
    en: 'Unique Panther',
    pt: 'Pantera Única',
    cat: 'unique',
    legendAlias: 'Snapmatic Panther',
  },
]

interface FishSeed {
  en: string
  pt: string
  size: LureSize
  water: WaterKind
  spot: string
  region: string
  where: string
  dare?: string
}

const FISH_SEEDS: FishSeed[] = [
  {
    en: 'American Eel',
    pt: 'Enguia-Americana',
    size: 'medium',
    water: 'fresh',
    spot: 'cottonmouth',
    region: 'Lago Cottonmouth · Mariana',
    where: 'Lago Cottonmouth, no condado de Mariana.',
  },
  {
    en: 'Atlantic Spadefish',
    pt: 'Peixe-Enxada do Atlântico',
    size: 'medium',
    water: 'salt',
    spot: 'straits-south',
    region: 'Estreito de Leonida · Mariana',
    where: 'Estreito de Leonida, ao sul do condado de Mariana.',
    dare: 'Desafio do Cal #2: pegar um exemplar acima de 6 lb.',
  },
  {
    en: 'Atlantic Spanish Mackerel',
    pt: 'Cavala-Espanhola do Atlântico',
    size: 'small',
    water: 'salt',
    spot: 'straits-keylento',
    region: 'Estreito de Leonida · Key Lento',
    where: 'Estreito de Leonida, ao sul de Key Lento.',
  },
  {
    en: 'Atlantic Tarpon',
    pt: 'Tarpon do Atlântico',
    size: 'large',
    water: 'salt',
    spot: 'port-gellhorn',
    region: 'Port Gellhorn · Ilha Draper',
    where: 'Noroeste de Port Gellhorn (Kelly County) e na ponte da Ilha Draper.',
  },
  {
    en: 'Atlantic Thread Herring',
    pt: 'Sardinha-Fio do Atlântico',
    size: 'large',
    water: 'salt',
    spot: 'atlantic-vice',
    region: 'Atlântico · Vice Beach',
    where: 'Oceano Atlântico, a nordeste de Vice Beach.',
  },
  {
    en: 'Black Drum',
    pt: 'Corvina-Negra',
    size: 'large',
    water: 'salt',
    spot: 'okchiloha',
    region: 'Baía de Okchiloha · Lummox',
    where: 'Baía de Okchiloha, noroeste do condado de Lummox.',
  },
  {
    en: 'Black Grouper',
    pt: 'Garoupa-Negra',
    size: 'medium',
    water: 'salt',
    spot: 'leonida-bay',
    region: 'Baía de Leonida · Mile Zero',
    where: 'Baía de Leonida, ao norte do Mile Zero Air Station.',
  },
  {
    en: 'Bluegill',
    pt: 'Perca-Sol Azul',
    size: 'small',
    water: 'fresh',
    spot: 'nehrling',
    region: 'Rio Nehrling · Mariana',
    where: 'Rio Nehrling, norte do condado de Mariana.',
  },
  {
    en: 'Bluestriped Grunt',
    pt: 'Roncador de Listras Azuis',
    size: 'small',
    water: 'salt',
    spot: 'abismo',
    region: 'Abismo Key',
    where: 'Nas águas ao redor de Abismo Key.',
  },
  {
    en: 'Candy Fish',
    pt: 'Peixe-Doce',
    size: 'candy',
    water: 'fresh',
    spot: 'lake-leonida',
    region: 'Lago Leonida · Ambrosia',
    where: 'Lago Leonida, a nordeste de Ambrosia.',
    dare: 'Isca exclusiva: Candy Cane Lure, achada na bancada da garagem da Anti Sugar Residence (sudoeste de Ambrosia).',
  },
  {
    en: 'Channel Catfish',
    pt: 'Bagre do Canal',
    size: 'medium',
    water: 'fresh',
    spot: 'buckskin',
    region: 'Buckskin Swamp · Kelly',
    where: 'Pântano de Buckskin, sul do condado de Kelly.',
    dare: 'Desafio do Cal #3: pegar com a isca média de água doce.',
  },
  {
    en: 'Cobia',
    pt: 'Cobia',
    size: 'large',
    water: 'salt',
    spot: 'atlantic-vice',
    region: 'Atlântico · Vice Beach',
    where: 'Oceano Atlântico, a leste de Vice Beach.',
  },
  {
    en: 'Common Snook',
    pt: 'Robalo-Flecha',
    size: 'medium',
    water: 'salt',
    spot: 'vice-bay',
    region: 'Baía de Vice City · Starfish',
    where: 'Ao norte das ilhas Waxman e Starfish.',
  },
  {
    en: 'Great Barracuda',
    pt: 'Barracuda-Grande',
    size: 'large',
    water: 'salt',
    spot: 'straits-keylento',
    region: 'Estreito de Leonida · Key Lento',
    where: 'Estreito de Leonida, perto de Key Lento.',
  },
  {
    en: 'Greater Amberjack',
    pt: 'Olhete-Grande',
    size: 'small',
    water: 'salt',
    spot: 'atlantic-south',
    region: 'Atlântico · sudeste',
    where: 'Oceano Atlântico, a sudeste da Ilha Dalton.',
  },
  {
    en: 'Green Moray Eel',
    pt: 'Moreia-Verde',
    size: 'large',
    water: 'salt',
    spot: 'millport',
    region: 'Bacia de Millport · Lummox',
    where: 'Bacia de Millport, na costa leste do condado de Lummox.',
  },
  {
    en: 'Hogfish',
    pt: 'Peixe-Porcino',
    size: 'medium',
    water: 'salt',
    spot: 'straits-keylento',
    region: 'Estreito de Leonida · Key Lento',
    where: 'Estreito de Leonida, a nordeste de Key Lento.',
  },
  {
    en: 'Lake Chubsucker',
    pt: 'Sugador de Lago',
    size: 'small',
    water: 'fresh',
    spot: 'lake-tallaloko',
    region: 'Lago Tallaloko · Lummox',
    where: 'Lago Tallaloko, leste do condado de Lummox.',
  },
  {
    en: 'Largemouth Bass',
    pt: 'Achigã',
    size: 'small',
    water: 'fresh',
    spot: 'gullet',
    region: 'Gullet Marsh · Watson Bay',
    where: 'Gullet Marsh, perto de Watson Bay.',
  },
  {
    en: 'Leonida Gar',
    pt: 'Gar de Leonida',
    size: 'medium',
    water: 'fresh',
    spot: 'grassrivers',
    region: 'Grassrivers · Hamlet',
    where: 'The Grassrivers, a oeste de Hamlet.',
  },
  {
    en: 'Littlehead Porgy',
    pt: 'Pargo de Cabeça Pequena',
    size: 'small',
    water: 'salt',
    spot: 'gulf-south',
    region: 'Golfo de Leonida · Ilhas Crude',
    where: 'Golfo de Leonida, ao sul das Ilhas Crude.',
  },
  {
    en: 'Mahi-Mahi',
    pt: 'Mahi-Mahi',
    size: 'large',
    water: 'salt',
    spot: 'riquezas',
    region: 'Riquezas Keys · Goose Key',
    where: 'Ao sul das Riquezas Keys e nos recifes a sudoeste de Goose Key.',
  },
  {
    en: 'Northern Red Snapper',
    pt: 'Cioba do Norte',
    size: 'medium',
    water: 'salt',
    spot: 'leonida-bay',
    region: 'Baía de Leonida · Grassrivers',
    where: 'Noroeste da Baía de Leonida, a sudoeste dos Grassrivers.',
  },
  {
    en: 'Permit',
    pt: 'Permit',
    size: 'large',
    water: 'salt',
    spot: 'straits-south',
    region: 'Estreito de Leonida · Vice-Dale',
    where: 'Estreito de Leonida, ao sul do condado de Vice-Dale.',
  },
  {
    en: 'Red Lionfish',
    pt: 'Peixe-Leão-Vermelho',
    size: 'medium',
    water: 'salt',
    spot: 'gulf-west',
    region: 'Golfo de Leonida · Bobcat Key',
    where: 'Golfo de Leonida, a oeste de Bobcat Key.',
  },
  {
    en: 'Redbreast Sunfish',
    pt: 'Perca-Sol de Peito Vermelho',
    size: 'small',
    water: 'fresh',
    spot: 'emerald',
    region: 'Rio Emerald · Kelly',
    where: 'Norte do Rio Emerald, condado de Kelly.',
  },
  {
    en: 'Redfin Pickerel',
    pt: 'Pickerel de Nadadeira Vermelha',
    size: 'small',
    water: 'fresh',
    spot: 'buckskin',
    region: 'Buckskin Swamp · Kelly',
    where: 'Sudoeste do sul do condado de Kelly, junto ao pântano de Buckskin.',
  },
  {
    en: 'Rock Sea Bass',
    pt: 'Robalo-de-Rocha',
    size: 'small',
    water: 'salt',
    spot: 'watson',
    region: 'Watson Bay',
    where: 'A oeste de Watson Bay.',
  },
  {
    en: 'Salt Fish',
    pt: 'Peixe-Salgado',
    size: 'medium',
    water: 'fresh',
    spot: 'lake-leonida',
    region: 'Lago Leonida',
    where: 'Lago Leonida.',
  },
  {
    en: 'Spotted Moray Eel',
    pt: 'Moreia-Pintada',
    size: 'medium',
    water: 'salt',
    spot: 'atlantic-leonard',
    region: 'Atlântico · Leonard County',
    where: 'Oceano Atlântico, a leste do condado de Leonard.',
  },
  {
    en: 'Stoplight Parrotfish',
    pt: 'Peixe-Papagaio de Semáforo',
    size: 'small',
    water: 'salt',
    spot: 'shoeless',
    region: 'Shoeless Keys',
    where: 'A sudeste das Shoeless Keys.',
    dare: 'Desafio do Cal #1: pegar um exemplar acima de 2 lb.',
  },
  {
    en: 'Striped Bass',
    pt: 'Robalo-Listrado',
    size: 'medium',
    water: 'salt',
    spot: 'partridge',
    region: 'Baía de Partridge · Lummox',
    where: 'Baía de Partridge, norte do condado de Lummox.',
  },
  {
    en: 'Tiger Grouper',
    pt: 'Garoupa-Tigre',
    size: 'medium',
    water: 'salt',
    spot: 'draper',
    region: 'Baía de Draper · Kelly',
    where: 'Oeste da Baía de Draper, condado de Kelly.',
  },
  {
    en: 'Yellowfin Tuna',
    pt: 'Atum-Amarelo',
    size: 'large',
    water: 'salt',
    spot: 'gulf-west',
    region: 'Golfo de Leonida · Tola Bay',
    where: 'Golfo de Leonida, a oeste da Baía de Tola, e em águas mais profundas mais a oeste.',
  },
  {
    en: 'Yellowtail Snapper',
    pt: 'Cioba de Cauda Amarela',
    size: 'small',
    water: 'salt',
    spot: 'straits-south',
    region: 'Estreito de Leonida · Mile Zero/Abismo',
    where: 'Estreito de Leonida, de Mile Zero até Abismo Key.',
  },
]

function buildFish(seed: FishSeed): FaunaEntry {
  const lure = lureLabel(seed.size, seed.water)
  return {
    id: faunaFishId(seed.en),
    kind: 'fish',
    name: seed.pt,
    en: seed.en,
    category: null,
    categoryLabel: 'Peixe',
    region: seed.region,
    where: seed.where,
    tips: [
      'Estudar: mergulhe perto do cardume e segure R1/RB — não precisa pescar para contar no Progresso.',
      `Pescar: equipe a ${lure} e arremesse na região; recolha quando o peixe fisgar.`,
      ...(seed.dare ? [seed.dare] : []),
    ],
    spotId: seed.spot,
    water: seed.water,
    lure: seed.size,
    dare: seed.dare,
  }
}

export const FAUNA_ANIMALS: FaunaEntry[] = ANIMAL_SEEDS.map(buildAnimal)
export const FAUNA_FISH: FaunaEntry[] = FISH_SEEDS.map(buildFish)
export const FAUNA: FaunaEntry[] = [...FAUNA_ANIMALS, ...FAUNA_FISH]
export const FAUNA_BY_ID = new Map(FAUNA.map((e) => [e.id, e]))

export const FAUNA_COUNTS = {
  animals: FAUNA_ANIMALS.length,
  fish: FAUNA_FISH.length,
  total: FAUNA.length,
  rare: FAUNA_ANIMALS.filter((a) => a.rare).length,
  unique: FAUNA_ANIMALS.filter((a) => a.unique).length,
  fresh: FAUNA_FISH.filter((f) => f.water === 'fresh').length,
  salt: FAUNA_FISH.filter((f) => f.water === 'salt').length,
  small: FAUNA_FISH.filter((f) => f.lure === 'small').length,
  medium: FAUNA_FISH.filter((f) => f.lure === 'medium').length,
  large: FAUNA_FISH.filter((f) => f.lure === 'large').length,
  candy: FAUNA_FISH.filter((f) => f.lure === 'candy').length,
}

/** Espécies associadas a um ponto do mapa (para o balão e a busca do mapa). */
export function faunaAtSpot(spotId: string): FaunaEntry[] {
  return FAUNA.filter((e) => e.spotId === spotId)
}

export function faunaWeaponLabel(e: FaunaEntry): string {
  return e.weapon ? HUNT_WEAPONS[e.weapon].name : ''
}

export const FAUNA_SOURCE_NOTE =
  'Listas e locais compilados de PowerPyx (All Hunting Animals, All Fish, All Unique Snapmatic Animals), GTA VI Tracker, GTA Boss, u7buy e GTA6.hunt/DamnModz. As 96 espécies das listas oficiais do Progresso (61 animais de caça + 35 peixes) contam para as 100 espécies estudadas; qualquer outra das 255 do jogo também vale. Coordenadas dos pontos no mapa são aproximadas por região.'
