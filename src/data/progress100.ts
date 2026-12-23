/**
 * Checklist de 100% (contadores e itens manuais).
 * Números citados nos guias: 200 scans do WAiNK, 100 espécies, 18 meditações, 30 legíveis,
 * 8 garagens compráveis, 15 caçadas do Bret, 8 strands (troféu de prata) e 8 cofres de banco.
 */

export interface CounterItem {
  id: string
  label: string
  target: number
  hint: string
  /** Preenchido automaticamente por outra tela (ex.: bret-hunts pela aba Caças). */
  auto?: boolean
  link?: { href: string; label: string }
}

export interface CheckItem {
  id: string
  label: string
  hint: string
}

export const counters100: CounterItem[] = [
  {
    id: 'waink',
    label: 'Carros escaneados no WAiNK',
    target: 200,
    hint: 'Abra o celular (D-pad ↑) e use o WAiNK (R1/RB) em carros. Dá para começar no Cap. 1; 200 scans contam para 100%.',
    link: { href: '#/roteiro?cap=1', label: 'Ver dica no Cap. 1' },
  },
  {
    id: 'wildlife',
    label: 'Espécies estudadas (binóculos)',
    target: 100,
    auto: true,
    hint: 'Observe 100 espécies com os binóculos (R1/RB com zoom). Animais de caça e peixes do catálogo da aba Fauna (61 + 35 = 96) contam sozinhos; complete com as outras espécies do jogo (aves, mamíferos, pets, aquáticos…).',
    link: { href: '#/fauna', label: 'Ver fauna e peixes' },
  },
  {
    id: 'meditations',
    label: 'Meditações',
    target: 18,
    hint: '18 pontos no total. A meditação da varanda da Lucia (Cap. 1) é a única com prazo — veja Perdíveis.',
    link: { href: '#/perdiveis', label: 'Ver perdíveis' },
  },
  {
    id: 'readables',
    label: 'Livros e revistas lidos (legíveis)',
    target: 30,
    hint: '30 legíveis espalhados por Leonida. Ashes of Glory, na casa do Jason (Cap. 1), é um deles.',
  },
  {
    id: 'garages',
    label: 'Garagens compradas',
    target: 8,
    hint: '8 garagens do app Vice City Real Estate (US$ 160 mil no total), liberadas em Daily Driver — troféu Little Boxes.',
    link: { href: '#/roteiro?cap=2', label: 'Ver Daily Driver' },
  },
  {
    id: 'bret-hunts',
    label: 'Caçadas do Bret (Target Decks)',
    target: 15,
    auto: true,
    hint: '15 caçadas da strand Veteran Hunted (Fair Game) - recompensa a variante Killtelligence SM-69. Contador automático: marque os Target Decks (ou os 38 animais) na aba Caças; aqui ele só acompanha.',
    link: { href: '#/cacas', label: 'Ver caças lendárias' },
  },
  {
    id: 'strands',
    label: 'Strands concluídas',
    target: 8,
    hint: 'Meta do troféu de prata das 8 strands (ex.: Kyle, Bret, Yago, Randy…).',
    link: { href: '#/missoes', label: 'Ver missões' },
  },
  {
    id: 'bank-vaults',
    label: 'Cofres de banco assaltados (Cap. 4)',
    target: 8,
    hint: '8 cofres liberados em That’s Where the Money Is… (Café Orquídea, após VCIA Takedown). Cada um paga ≈ US$ 65–205 mil.',
    link: { href: '#/extras', label: 'Ver cofres e dicas' },
  },
]

export const checks100: CheckItem[] = [
  {
    id: 'postgame',
    label: 'Zerei o Capítulo 5 (The End of the Road)',
    hint: 'Libera o pós-jogo: free roam com os dois protagonistas e o jogo volta para antes do ponto sem volta.',
  },
  {
    id: 'cheats',
    label: '61 cheats liberados no menu Progresso → Cheats',
    hint: 'Os cheats aparecem depois dos créditos.',
  },
  {
    id: 'long-road',
    label: 'Checklist de 100% “A Long Road” concluído no jogo',
    hint: 'Em Progresso → Stats, liberado depois de zerar a história.',
  },
  {
    id: 'platinum',
    label: 'Platina / 1000G conquistada',
    hint: 'Todos os troféus/conquistas do jogo.',
  },
]

const counterById = new Map(counters100.map((c) => [c.id, c]))
const checkById = new Map(checks100.map((c) => [c.id, c]))

export function isCounterId(id: string): boolean {
  return counterById.has(id)
}

export function isCheckId(id: string): boolean {
  return checkById.has(id)
}

export function counterTarget(id: string): number {
  return counterById.get(id)?.target ?? 0
}

/** Limita o valor de um contador entre 0 e o alvo. */
export function clampCounter(id: string, value: number): number {
  const target = counterTarget(id)
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(target, Math.floor(value)))
}

export interface ChecklistProgress {
  /** Itens (contadores + checks) com progresso total. */
  doneItems: number
  totalItems: number
  countersDone: number
  checksDone: number
  pct: number
}

/**
 * Cada contador e cada check vale 1 "item" do checklist; o contador contribui
 * proporcionalmente (valor/alvo). O percentual geral é a média simples dos itens.
 */
export function checklistProgress(counters: Record<string, number>, checks: string[]): ChecklistProgress {
  let sum = 0
  let countersDone = 0
  for (const c of counters100) {
    const v = clampCounter(c.id, counters[c.id] ?? 0)
    const frac = c.target > 0 ? v / c.target : 0
    sum += frac
    if (frac >= 1) countersDone++
  }
  const checkSet = new Set(checks.filter((id) => isCheckId(id)))
  const checksDone = checkSet.size
  sum += checksDone
  const totalItems = counters100.length + checks100.length
  return {
    doneItems: countersDone + checksDone,
    totalItems,
    countersDone,
    checksDone,
    pct: totalItems > 0 ? Math.round((sum / totalItems) * 100) : 0,
  }
}
