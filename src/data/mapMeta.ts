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

/** Ícones (caminhos SVG, viewBox 0 0 24 24) exibidos dentro dos pinos do mapa por categoria. */
export const MAP_CAT_ICONS: Record<PlaceCategory, string> = {
  safehouse: 'M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3z',
  hotel:
    'M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z',
  food:
    'M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z',
  shop:
    'M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z',
  business:
    'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
  public: 'M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z',
  transport:
    'M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z',
  leisure: 'M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z',
  landmark: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  home:
    'M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z',
  other: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
}

/** Ícone de carro para os pinos do Randy (dourados). */
export const MAP_CAR_ICON =
  'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z'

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
