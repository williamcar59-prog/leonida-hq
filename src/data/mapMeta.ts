import type { Place, PlaceCategory } from './places'

export interface MapCategoryMeta {
  label: string
  color: string
}

/** Metadados de exibição das categorias de lugares do mapa (nomes em pt-BR e cores). */
export const MAP_CAT_META: Record<PlaceCategory, MapCategoryMeta> = {
  safehouse: { label: 'Safehouses', color: '#43e0a0' },
  hotel: { label: 'Hotéis', color: '#ff4fb8' },
  food: { label: 'Comida e bares', color: '#ffc857' },
  shop: { label: 'Lojas e serviços', color: '#25e6cf' },
  business: { label: 'Comércios', color: '#9b7bff' },
  public: { label: 'Serviços públicos', color: '#7fb2ff' },
  transport: { label: 'Transporte', color: '#d6d0e8' },
  leisure: { label: 'Lazer', color: '#ff9a5c' },
  landmark: { label: 'Pontos turísticos', color: '#f4f1ff' },
  home: { label: 'Residências', color: '#d8a6ff' },
  other: { label: 'Outros', color: '#8d86a6' },
}

/** Ordem das categorias nos filtros do mapa (as mais úteis para o jogador primeiro). */
export const MAP_CAT_ORDER: PlaceCategory[] = [
  'safehouse',
  'hotel',
  'food',
  'shop',
  'business',
  'public',
  'leisure',
  'landmark',
  'transport',
  'home',
  'other',
]

/** Atalhos de lugares importantes para o guia (ids do gtadb). */
export const MAP_QUICK_PICKS: { id: string; label: string }[] = [
  { id: 'L16', label: 'Y Vice City' },
  { id: 'L524', label: 'BuckMe' },
  { id: 'L304', label: 'Starlet Motel' },
  { id: 'L345', label: 'Aeroporto (VCIA)' },
  { id: 'L208', label: 'Megamundo' },
  { id: 'L431', label: 'Leaf Links' },
  { id: 'L1074', label: 'Ammu-Nation' },
]

export interface MapServiceFilter {
  id: string
  label: string
  match: (p: Place) => boolean
}

const OFFICE_SERVICES = new Set(["Pay 'n' Spray", 'Auto / mod shop', 'Mod shop', 'Car wash'])

/** Filtros rápidos de serviço (usam o campo `service` do gtadb + nomes conhecidos). */
export const MAP_SERVICE_FILTERS: MapServiceFilter[] = [
  {
    id: 'oficinas',
    label: 'Oficinas / Pay ’n’ Spray',
    match: (p) => OFFICE_SERVICES.has(p.s ?? '') || /pay\s*[’']?n[’']?\s*spray/i.test(p.n),
  },
  {
    id: 'armas',
    label: 'Armas (Ammu-Nation)',
    match: (p) => p.s === 'Gun store' || /ammu[- ]?nation/i.test(p.n),
  },
  {
    id: 'bancos',
    label: 'Bancos / BuckMe',
    match: (p) => /\b(buckme|buck me|atm|bank)\b/i.test(p.n) && !/riverbank/i.test(p.n),
  },
  {
    id: 'garagens',
    label: 'Garagens e pátios',
    match: (p) => p.s === 'Garage / fence' || (/garage|impound/i.test(p.n) && !/parking/i.test(p.n)),
  },
  {
    id: 'lojas',
    label: 'Roupas, barbearia e tatuagem',
    match: (p) => ['Clothing', 'Barber / salon', 'Tattoo parlor'].includes(p.s ?? ''),
  },
  {
    id: 'policia',
    label: 'Polícia',
    match: (p) => p.s === 'Police' || /police|sheriff/i.test(p.n),
  },
  {
    id: 'hospitais',
    label: 'Hospitais e clínicas',
    match: (p) => p.s === 'Hospital' || /hospital|medical|clinic/i.test(p.n),
  },
  {
    id: 'receptadores',
    label: 'Receptadores / penhores',
    match: (p) =>
      ['Pawn / fence', 'Garage / fence'].includes(p.s ?? '') || (/pawn/i.test(p.n) && p.s !== 'Gun store'),
  },
]
