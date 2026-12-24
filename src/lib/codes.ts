import { safeCodeGroups, safeCodes } from '../data/extras'
import type { SafeCode, SafeCodeGroupId } from '../data/extras'

/** Minúsculas, sem acentos e com aspas/travessões normalizados (busca de códigos). */
export function normalizeCodeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

const groupById = new Map(safeCodeGroups.map((g) => [g.id, g]))

/** Texto pesquisável de um código: código, local, dica, badge, grupo e códigos/labels alternativos. */
export function safeCodeHaystack(s: SafeCode): string {
  const group = groupById.get(s.group)
  return [
    s.code,
    s.where,
    s.note ?? '',
    s.badge,
    s.group,
    group?.label ?? '',
    group?.short ?? '',
    ...(s.altCodes?.flatMap((a) => [a.label, a.code]) ?? []),
  ].join(' ')
}

/** true se o código casa com a busca (código, local, dica, grupo, badge ou código alternativo). */
export function matchesSafeCode(s: SafeCode, query: string): boolean {
  const q = normalizeCodeText(query)
  if (!q) return false
  return normalizeCodeText(safeCodeHaystack(s)).includes(q)
}

/** Lista filtrada de códigos para o menu rápido (busca vazia = todos os do grupo). */
export function filterSafeCodes(query = '', group: SafeCodeGroupId | 'all' = 'all'): SafeCode[] {
  const q = normalizeCodeText(query)
  return safeCodes.filter(
    (s) => (group === 'all' || s.group === group) && (!q || normalizeCodeText(safeCodeHaystack(s)).includes(q)),
  )
}
