import { CHALLENGES, challengeCategory } from '../data/challenges'
import { STORY_CHOICES } from '../data/choices'
import { safeCodeGroups, safeCodes } from '../data/extras'
import { FAUNA, lureLabel, WATER_LABELS } from '../data/fauna'
import { HUNT_WEAPONS, LEGENDARY_ANIMALS, TARGET_DECKS } from '../data/hunts'
import { MAP_CAT_META } from '../data/mapMeta'
import { allMissables } from '../data/missables'
import { missionNamePt, missionPt } from '../data/missionNames'
import { missionTips } from '../data/missionTips'
import { allMissions, missionKindLabels } from '../data/missions'
import { PLACES } from '../data/places'
import { randyKindLabel, RANDY_CARS } from '../data/randy'
import { roadmapChapters, roadmapPhases, roadmapSteps } from '../data/roadmap'

export type SearchKind = 'lugar' | 'randy' | 'caca' | 'fauna' | 'desafio' | 'missao' | 'perdivel' | 'passo' | 'cofre' | 'escolha'

export interface SearchResult {
  id: string
  kind: SearchKind
  kindLabel: string
  icon: string
  title: string
  subtitle: string
  href: string
}

interface SearchDoc extends SearchResult {
  titleNorm: string
  hayNorm: string
}

const KIND_META: Record<SearchKind, { label: string; icon: string }> = {
  lugar: { label: 'Lugar', icon: '📍' },
  randy: { label: 'Randy', icon: '🏁' },
  caca: { label: 'Caça', icon: '🏹' },
  fauna: { label: 'Fauna', icon: '🦌' },
  desafio: { label: 'Desafio', icon: '🏆' },
  missao: { label: 'Missão', icon: '🎯' },
  perdivel: { label: 'Perdível', icon: '⚠️' },
  passo: { label: 'Roteiro', icon: '🧭' },
  cofre: { label: 'Cofre', icon: '🔐' },
  escolha: { label: 'Escolha', icon: '⚖️' },
}

/** Minúsculas, sem acentos e com aspas/travessões tipográficos normalizados. */
export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Remove marcações simples (**negrito**, `código`) para exibir e buscar texto limpo. */
function plain(s: string): string {
  return s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim()
}

function addToIndex(docs: SearchDoc[], doc: Omit<SearchDoc, 'titleNorm' | 'hayNorm'>, extra = ''): void {
  const titleNorm = normalizeSearch(doc.title)
  const hayNorm = normalizeSearch([doc.title, doc.subtitle, extra].join(' '))
  docs.push({ ...doc, titleNorm, hayNorm })
}

let indexCache: SearchDoc[] | null = null

/** Índice único de busca: lugares, Randy, missões, perdíveis, roteiro, cofres/senhas e escolhas. */
export function getSearchIndex(): SearchDoc[] {
  if (indexCache) return indexCache
  const docs: SearchDoc[] = []

  for (const p of PLACES) {
    const sub = [p.a, p.l].filter(Boolean).join(' · ') + (p.s ? ` · ${p.s}` : '')
    addToIndex(
      docs,
      {
        id: `lugar:${p.id}`,
        kind: 'lugar',
        kindLabel: KIND_META.lugar.label,
        icon: KIND_META.lugar.icon,
        title: p.n,
        subtitle: `${sub} · ${MAP_CAT_META[p.c].label}`,
        href: `#/mapa?place=${encodeURIComponent(p.id)}`,
      },
      `categoria ${MAP_CAT_META[p.c].label} servico ${p.s ?? ''}`,
    )
  }

  for (const c of RANDY_CARS) {
    addToIndex(
      docs,
      {
        id: `randy:${c.id}`,
        kind: 'randy',
        kindLabel: KIND_META.randy.label,
        icon: KIND_META.randy.icon,
        title: c.name,
        subtitle: `Carro do Randy · ${randyKindLabel[c.kind]} · ${plain(c.where)}`,
        href: `#/randy?car=${encodeURIComponent(c.id)}`,
      },
      `${c.official} ${plain(c.reward)} ${(c.tips ?? []).map(plain).join(' ')}`,
    )
  }

  for (const d of TARGET_DECKS) {
    addToIndex(
      docs,
      {
        id: `caca:${d.id}`,
        kind: 'caca',
        kindLabel: KIND_META.caca.label,
        icon: KIND_META.caca.icon,
        title: `Target Deck ${d.n} — ${d.namePt}`,
        subtitle: `Caça · ${d.region} · ${d.animals.map((a) => a.name).join(', ')}`,
        href: `#/cacas?deck=${d.n}`,
      },
      [d.name, d.where, d.reward, ...d.animals.flatMap((a) => [a.name, a.en, HUNT_WEAPONS[a.weapon].name]), ...d.tips].join(' '),
    )
  }

  for (const l of LEGENDARY_ANIMALS) {
    const deck = l.deckId ? TARGET_DECKS.find((d) => d.id === l.deckId) : null
    addToIndex(
      docs,
      {
        id: `caca:${l.id}`,
        kind: 'caca',
        kindLabel: KIND_META.caca.label,
        icon: KIND_META.caca.icon,
        title: `${l.name} (${l.alias})`,
        subtitle: `Caça lendária${l.secret ? ' secreta' : deck ? ` · Target Deck ${deck?.n}` : ''} · ${l.region}`,
        href: `#/cacas?hunt=${encodeURIComponent(l.id)}`,
      },
      [l.where, l.pay, HUNT_WEAPONS[l.weapon].name, ...l.tips].join(' '),
    )
  }

  for (const f of FAUNA) {
    const weaponShort = f.weapon ? (HUNT_WEAPONS[f.weapon]?.short ?? '') : ''
    addToIndex(
      docs,
      {
        id: `fauna:${f.id}`,
        kind: 'fauna',
        kindLabel: KIND_META.fauna.label,
        icon: KIND_META.fauna.icon,
        title: f.name,
        subtitle:
          f.kind === 'animal'
            ? `Animal de caça · ${f.categoryLabel}${f.unique ? ' · único' : f.rare ? ' · raro' : ''}${weaponShort ? ` · ${weaponShort}` : ''}`
            : `Peixe · ${f.water === 'fresh' ? 'água doce' : 'água salgada'} · ${lureLabel(f.lure ?? 'small', f.water)}`,
        href: `#/fauna?item=${encodeURIComponent(f.id)}`,
      },
      [
        f.en,
        f.region,
        f.where,
        f.pay ?? '',
        f.dare ?? '',
        ...f.tips,
        f.lure ? lureLabel(f.lure, f.water) : '',
        f.water ? WATER_LABELS[f.water] : '',
      ].join(' '),
    )
  }

  for (const c of CHALLENGES) {
    const cat = challengeCategory(c.category)
    addToIndex(
      docs,
      {
        id: `desafio:${c.id}`,
        kind: 'desafio',
        kindLabel: KIND_META.desafio.label,
        icon: KIND_META.desafio.icon,
        title: `${c.name} — ${c.namePt}`,
        subtitle: `Desafio · ${cat.label} #${c.n}${c.easy ? ' · fácil' : c.hard ? ' · difícil' : ''}`,
        href: `#/desafios?item=${encodeURIComponent(c.id)}`,
      },
      [cat.en, cat.label, c.requirement, c.how, c.easy ? 'facil' : '', c.hard ? 'dificil' : ''].join(' '),
    )
  }

  for (const m of allMissions) {
    const ch = m.chapter ?? 4
    const chTitle = roadmapChapters.find((c) => c.n === ch)?.title ?? ''
    const tips = m.tips ?? missionTips[m.id] ?? []
    addToIndex(
      docs,
      {
        id: `missao:${m.id}`,
        kind: 'missao',
        kindLabel: KIND_META.missao.label,
        icon: KIND_META.missao.icon,
        title: missionNamePt(m),
        subtitle: `Cap. ${ch} · ${missionKindLabels[m.kind]}${m.who ? ` · ${plain(m.who)}` : ''}`,
        href: `#/missoes?missao=${encodeURIComponent(m.id)}`,
      },
      [
        missionPt(m.id),
        chTitle,
        `capitulo ${ch} cap ${ch}`,
        m.detail ?? '',
        m.note ?? '',
        m.who ?? '',
        tips.map(plain).join(' '),
      ].join(' '),
    )
  }

  for (const m of allMissables) {
    const ch = m.chapter ?? 4
    addToIndex(
      docs,
      {
        id: `perdivel:${m.id}`,
        kind: 'perdivel',
        kindLabel: KIND_META.perdivel.label,
        icon: KIND_META.perdivel.icon,
        title: m.name,
        subtitle: `Cap. ${ch} · ${plain(m.where)} · Prazo: ${plain(m.deadline)}`,
        href: `#/perdiveis?item=${encodeURIComponent(m.id)}`,
      },
      `capitulo ${ch} perdivel`,
    )
  }

  const phaseTitle = new Map(roadmapPhases.map((p) => [p.id, p.title]))
  for (const s of roadmapSteps) {
    const chTitle = roadmapChapters.find((c) => c.n === s.chapter)?.title ?? ''
    addToIndex(
      docs,
      {
        id: `passo:${s.key}`,
        kind: 'passo',
        kindLabel: KIND_META.passo.label,
        icon: KIND_META.passo.icon,
        title: `${s.n}. ${s.title}`,
        subtitle: `Roteiro · Cap. ${s.chapter} · ${phaseTitle.get(s.phase) ?? chTitle}`,
        href: `#/roteiro?cap=${s.chapter}&passo=${encodeURIComponent(s.key)}`,
      },
      `${chTitle} capitulo ${s.chapter} cap ${s.chapter} ${plain(s.detail)} ${s.tag?.label ?? ''}`,
    )
  }

  const safeCodeGroupLabel = new Map(safeCodeGroups.map((g) => [g.id, g.label]))
  safeCodes.forEach((s, i) => {
    const groupLabel = safeCodeGroupLabel.get(s.group) ?? ''
    const alts = (s.altCodes ?? []).map((a) => `${a.label} ${a.code}`).join(' ')
    addToIndex(
      docs,
      {
        id: `cofre:${i}:${s.code}`,
        kind: 'cofre',
        kindLabel: KIND_META.cofre.label,
        icon: KIND_META.cofre.icon,
        title: `${s.code} — ${plain(s.where)}`,
        subtitle: `${groupLabel}${s.reported ? ' · † reportado' : ''} — ${plain(
          s.note ?? (s.kind === 'clue' ? 'Ler a dica no jogo' : s.kind === 'action' ? 'Ação no local' : 'Cofre / senha'),
        )}`,
        href: `#/extras?secao=cofres&q=${encodeURIComponent(s.code)}`,
      },
      [
        groupLabel,
        s.badge,
        s.kind ?? '',
        s.reported ? 'reportado codigo variavel' : '',
        alts,
        'cofre senha keypad codigo porta',
      ].join(' '),
    )
  })

  for (const c of STORY_CHOICES) {
    addToIndex(
      docs,
      {
        id: `escolha:${c.id}`,
        kind: 'escolha',
        kindLabel: KIND_META.escolha.label,
        icon: KIND_META.escolha.icon,
        title: c.title,
        subtitle: `Final · Cap. ${c.chapter} · ${c.area === 'perfil' ? 'Perfil Criminal' : 'Escolha de história'}`,
        href: `#/final?escolha=${encodeURIComponent(c.id)}`,
      },
      [c.question, c.clean, c.harsh, c.cleanEffect, c.harshEffect, c.missionName, missionPt(c.mission)].join(' '),
    )
  }

  indexCache = docs
  return docs
}

/** Busca global (mínimo de 2 caracteres). Ordena por relevância no título e depois no conteúdo. */
export function searchAll(rawQuery: string, limit = 24, kind: SearchKind | 'all' = 'all'): SearchResult[] {
  const q = normalizeSearch(rawQuery)
  if (q.length < 2) return []
  const cap = Math.max(1, Math.min(60, Math.floor(limit) || 24))
  const scored: { doc: SearchDoc; score: number }[] = []

  for (const doc of getSearchIndex()) {
    if (kind !== 'all' && doc.kind !== kind) continue
    const t = doc.titleNorm
    let score = 0
    if (t === q) score = 1200
    else if (t.startsWith(q)) score = 900
    else if (t.includes(` ${q}`)) score = 760
    else if (t.includes(q)) score = 620
    else {
      const h = doc.hayNorm
      if (h.includes(` ${q}`)) score = 260
      else if (h.includes(q)) score = 160
      else continue
    }
    if (t.startsWith(q)) score += 40
    if (doc.kind === 'lugar' || doc.kind === 'missao') score += 10
    scored.push({ doc, score })
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.doc.title.length - b.doc.title.length ||
      a.doc.title.localeCompare(b.doc.title, 'pt-BR'),
  )

  return scored.slice(0, cap).map(({ doc }) => ({
    id: doc.id,
    kind: doc.kind,
    kindLabel: doc.kindLabel,
    icon: doc.icon,
    title: doc.title,
    subtitle: doc.subtitle,
    href: doc.href,
  }))
}
