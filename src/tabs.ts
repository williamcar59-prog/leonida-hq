export type TabId =
  | 'inicio'
  | 'roteiro'
  | 'missoes'
  | 'perdiveis'
  | 'cem'
  | 'randy'
  | 'mapa'
  | 'garagem'
  | 'loot'
  | 'dinheiro'
  | 'final'
  | 'saves'
  | 'extras'
  | 'backup'

export interface TabDef {
  id: TabId
  label: string
  short: string
}

export const TABS: TabDef[] = [
  { id: 'inicio', label: 'Início', short: 'Início' },
  { id: 'roteiro', label: 'Roteiro', short: 'Roteiro' },
  { id: 'missoes', label: 'Missões', short: 'Missões' },
  { id: 'perdiveis', label: 'Perdíveis', short: 'Perdíveis' },
  { id: 'cem', label: '100%', short: '100%' },
  { id: 'randy', label: 'Randy', short: 'Randy' },
  { id: 'mapa', label: 'Mapa', short: 'Mapa' },
  { id: 'garagem', label: 'Garagem', short: 'Garagem' },
  { id: 'loot', label: 'Loot', short: 'Loot' },
  { id: 'dinheiro', label: 'Dinheiro', short: 'Dinheiro' },
  { id: 'final', label: 'Final', short: 'Final' },
  { id: 'saves', label: 'Saves', short: 'Saves' },
  { id: 'extras', label: 'Extras', short: 'Extras' },
  { id: 'backup', label: 'Backup', short: 'Backup' },
]

export function tabFromHash(hash: string): TabId {
  const id = hash.replace(/^#\/?/, '').split('?')[0] || 'inicio'
  return (TABS.find((t) => t.id === id)?.id ?? 'inicio') as TabId
}
