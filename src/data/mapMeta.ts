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

/** Ícone do filtro “Todos” (grade de 4 quadrados). */
export const MAP_ALL_ICON = 'M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z'

/** Ícone do filtro “Só não encontrados / Só não entregues” (olho cortado). */
export const MAP_HIDE_ICON =
  'M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z'

/**
 * Ícones dos filtros de serviço (mesmos caminhos SVG 24×24 usados nos chips do mapa).
 * Chaves = ids de MAP_SERVICE_FILTERS (o campo `icon` de cada filtro referencia estes caminhos).
 */
export const MAP_SERVICE_ICONS: Record<string, string> = {
  // chave inglesa (oficinas / Pay ’n’ Spray)
  oficinas:
    'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
  // mira (armas / Ammu-Nation)
  armas:
    'M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z',
  // cartão (bancos / BuckMe)
  bancos:
    'M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
  // estacionamento (garagens e pátios)
  garagens:
    'M13 3H6v18h4v-6h3c3.31 0 6-2.69 6-6s-2.69-6-6-6zm.2 8H10V7h3.2c1.1 0 2 .9 2 2s-.9 2-2 2z',
  // cabide (roupas, barbearia e tatuagem)
  lojas:
    'M21.6 18.2 13 11.75v-.7c1.16-.41 2-1.52 2-2.8C15 6.45 13.55 5 11.75 5S8.5 6.45 8.5 8.25h2c0-.69.56-1.25 1.25-1.25s1.25.56 1.25 1.25c0 .69-.56 1.25-1.25 1.25h-.5v2.25L2.4 18.2c-.53.4-.64 1.15-.24 1.68.4.53 1.15.64 1.68.24l8.16-6.12 8.16 6.12c.53.4 1.28.29 1.68-.24.4-.53.29-1.28-.24-1.68z',
  // escudo (polícia)
  policia:
    'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z',
  // cruz (hospitais e clínicas)
  hospitais:
    'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
  // etiqueta (receptadores / penhores)
  receptadores:
    'M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z',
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
  /** Caminho SVG 24×24 exibido no chip do filtro. */
  icon: string
  match: (p: Place) => boolean
}

const OFFICE_SERVICES = new Set(["Pay 'n' Spray", 'Auto / mod shop', 'Mod shop', 'Car wash'])

/** Filtros rápidos de serviço (usam o campo `service` do gtadb + nomes conhecidos). */
export const MAP_SERVICE_FILTERS: MapServiceFilter[] = [
  {
    id: 'oficinas',
    label: 'Oficinas / Pay ’n’ Spray',
    icon: MAP_SERVICE_ICONS.oficinas,
    match: (p) => OFFICE_SERVICES.has(p.s ?? '') || /pay\s*[’']?n[’']?\s*spray/i.test(p.n),
  },
  {
    id: 'armas',
    label: 'Armas (Ammu-Nation)',
    icon: MAP_SERVICE_ICONS.armas,
    match: (p) => p.s === 'Gun store' || /ammu[- ]?nation/i.test(p.n),
  },
  {
    id: 'bancos',
    label: 'Bancos / BuckMe',
    icon: MAP_SERVICE_ICONS.bancos,
    match: (p) => /\b(buckme|buck me|atm|bank)\b/i.test(p.n) && !/riverbank/i.test(p.n),
  },
  {
    id: 'garagens',
    label: 'Garagens e pátios',
    icon: MAP_SERVICE_ICONS.garagens,
    match: (p) => p.s === 'Garage / fence' || (/garage|impound/i.test(p.n) && !/parking/i.test(p.n)),
  },
  {
    id: 'lojas',
    label: 'Roupas, barbearia e tatuagem',
    icon: MAP_SERVICE_ICONS.lojas,
    match: (p) => ['Clothing', 'Barber / salon', 'Tattoo parlor'].includes(p.s ?? ''),
  },
  {
    id: 'policia',
    label: 'Polícia',
    icon: MAP_SERVICE_ICONS.policia,
    match: (p) => p.s === 'Police' || /police|sheriff/i.test(p.n),
  },
  {
    id: 'hospitais',
    label: 'Hospitais e clínicas',
    icon: MAP_SERVICE_ICONS.hospitais,
    match: (p) => p.s === 'Hospital' || /hospital|medical|clinic/i.test(p.n),
  },
  {
    id: 'receptadores',
    label: 'Receptadores / penhores',
    icon: MAP_SERVICE_ICONS.receptadores,
    match: (p) =>
      ['Pawn / fence', 'Garage / fence'].includes(p.s ?? '') || (/pawn/i.test(p.n) && p.s !== 'Gun store'),
  },
]

/**
 * Cor própria de cada serviço: a mesma no pino do mapa, no chip do filtro, no balão e nos detalhes.
 * O desenho é sempre o do filtro (`MAP_SERVICE_ICONS`), para o pino ser reconhecido de longe.
 */
export const MAP_SERVICE_COLORS: Record<string, string> = {
  oficinas: '#ffb454', // laranja (chave)
  armas: '#ff7b7b', // vermelho (mira)
  bancos: '#ffd166', // dourado (cartão)
  garagens: '#a8b8ff', // azul claro (P)
  lojas: '#ff9ad5', // rosa (cabide)
  policia: '#5fb3ff', // azul (escudo)
  hospitais: '#43e0a0', // verde (cruz)
  receptadores: '#c9a66b', // bronze (etiqueta)
}

export interface PlaceVisual {
  /** Id do serviço quando o ícone/cor vem de um filtro de serviço; null = ícone/cor da categoria. */
  service: string | null
  /** Caminho SVG 24×24 exibido dentro do pino (igual ao do chip do filtro). */
  icon: string
  color: string
}

/** Serviço do lugar: o primeiro filtro de serviço que casa com ele (null = só a categoria). */
export function placeService(p: Place): MapServiceFilter | null {
  return MAP_SERVICE_FILTERS.find((f) => f.match(p)) ?? null
}

/**
 * Ícone e cor do pino/balão/detalhe de um lugar: filtro de serviço ativo (override) >
 * serviço próprio do lugar > categoria. Assim o pino mostra o mesmo desenho do filtro.
 */
export function placeVisual(p: Place, activeService?: MapServiceFilter | null): PlaceVisual {
  const svc = activeService ?? placeService(p)
  if (svc) {
    return {
      service: svc.id,
      icon: MAP_SERVICE_ICONS[svc.id] ?? svc.icon,
      color: MAP_SERVICE_COLORS[svc.id] ?? MAP_CAT_META[p.c].color,
    }
  }
  return { service: null, icon: MAP_CAT_ICONS[p.c], color: MAP_CAT_META[p.c].color }
}
