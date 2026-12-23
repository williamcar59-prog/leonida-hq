export type TabId =
  | 'inicio'
  | 'roteiro'
  | 'missoes'
  | 'perdiveis'
  | 'cem'
  | 'desafios'
  | 'randy'
  | 'cacas'
  | 'fauna'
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
  { id: 'desafios', label: 'Desafios', short: 'Desafios' },
  { id: 'randy', label: 'Randy', short: 'Randy' },
  { id: 'cacas', label: 'Caças', short: 'Caças' },
  { id: 'fauna', label: 'Fauna', short: 'Fauna' },
  { id: 'mapa', label: 'Mapa', short: 'Mapa' },
  { id: 'garagem', label: 'Garagem', short: 'Garagem' },
  { id: 'loot', label: 'Loot', short: 'Loot' },
  { id: 'dinheiro', label: 'Dinheiro', short: 'Dinheiro' },
  { id: 'final', label: 'Final', short: 'Final' },
  { id: 'saves', label: 'Saves', short: 'Saves' },
  { id: 'extras', label: 'Extras', short: 'Extras' },
  { id: 'backup', label: 'Configurações', short: 'Config.' },
]

// Rota interna continua `#/backup` (links de transferência `#/backup?perfil=…` e
// `#/backup?secao=perfis` já compartilhados seguem funcionando); aceita também
// `#/config`, `#/configuracoes` e `#/ajustes` como atalhos para a mesma aba.
const TAB_ALIASES: Record<string, TabId> = {
  config: 'backup',
  configuracoes: 'backup',
  ajustes: 'backup',
  caca: 'cacas',
  hunts: 'cacas',
  peixes: 'fauna',
  animais: 'fauna',
  wildlife: 'fauna',
  desafio: 'desafios',
  challenges: 'desafios',
  challenge: 'desafios',
}

export function tabFromHash(hash: string): TabId {
  const raw = hash.replace(/^#\/?/, '').split('?')[0] || 'inicio'
  const id = TAB_ALIASES[raw] ?? raw
  return (TABS.find((t) => t.id === id)?.id ?? 'inicio') as TabId
}
