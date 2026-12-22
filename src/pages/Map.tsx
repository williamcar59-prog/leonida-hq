import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { Rich } from '../components/Rich'
import { MAP_CAT_META, MAP_CAT_ORDER, MAP_QUICK_PICKS, MAP_SERVICE_FILTERS } from '../data/mapMeta'
import { MAP_ATLAS, PLACES, PLACE_CATEGORIES, placeToAtlas } from '../data/places'
import type { Place, PlaceCategory } from '../data/places'
import { RANDY_CARS, randyById, randyKindLabel } from '../data/randy'
import type { RandyCar } from '../data/randy'
import { useProfile } from '../state/ProfileContext'

const W = MAP_ATLAS.width
const H = MAP_ATLAS.height
// Escala máxima em pixels da imagem por pixel CSS (a imagem tem 5374 px de largura, na
// resolução nativa do master: até 120% mantém o mapa nítido em telas 1×, ~6449 px de mundo).
const MAX_SCALE = 1.2
// Zoom aplicado ao escolher um lugar pela busca/atalho (antes de multiplicar pelo fit).
// 0.21 × 5374 ≈ 1129 px de mundo — mesmo enquadramento dos 0.28 × 4000 anteriores.
const SELECT_ZOOM = 0.21

interface View {
  scale: number
  tx: number
  ty: number
}

interface Size {
  w: number
  h: number
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function fitView(w: number, h: number): View {
  const scale = Math.min(w / W, h / H) * 0.985
  return { scale, tx: (w - W * scale) / 2, ty: (h - H * scale) / 2 }
}

function clampView(v: View, w: number, h: number, minScale: number): View {
  const scale = Math.max(minScale, Math.min(MAX_SCALE, v.scale))
  const sw = W * scale
  const sh = H * scale
  let tx = v.tx
  let ty = v.ty
  if (sw <= w) tx = (w - sw) / 2
  else tx = Math.min(0, Math.max(w - sw, tx))
  if (sh <= h) ty = (h - sh) / 2
  else ty = Math.min(0, Math.max(h - sh, ty))
  return { scale, tx, ty }
}

function zoomAt(v: View, factor: number, cx: number, cy: number, w: number, h: number, minScale: number): View {
  const target = Math.max(minScale, Math.min(MAX_SCALE, v.scale * factor))
  const k = target / v.scale
  return clampView({ scale: target, tx: cx - (cx - v.tx) * k, ty: cy - (cy - v.ty) * k }, w, h, minScale)
}

const placeById = new Map(PLACES.map((p) => [p.id, p]))
const placeAtlas = new Map(PLACES.map((p) => [p.id, placeToAtlas(p.x, p.y)]))
const randyAtlas = new Map(RANDY_CARS.map((c) => [c.id, placeToAtlas(c.x, c.y)]))

function haystack(p: Place): string {
  return normalize([p.n, p.a, p.l, p.s ?? '', MAP_CAT_META[p.c].label].join(' '))
}

interface MarkerLayerProps {
  places: Place[]
  found: Set<string>
  selectedId: string | null
  scale: number
}

const MarkerLayer = memo(function MarkerLayer({ places, found, selectedId, scale }: MarkerLayerProps) {
  // O clique é tratado no próprio SVG por delegação (data-id), então o componente não precisa de callbacks novos.
  const baseHit = 11 / scale
  const baseR = 3.1 / scale
  return (
    <svg
      className="map-svg"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      {places.map((p) => {
        const pos = placeAtlas.get(p.id)
        if (!pos) return null
        const isSel = p.id === selectedId
        const isFound = found.has(p.id)
        const color = MAP_CAT_META[p.c].color
        const r = isSel ? (baseR * 2.05) : baseR
        return (
          <g key={p.id} transform={`translate(${pos.u.toFixed(1)} ${pos.v.toFixed(1)})`}>
            <circle className="map-hit" data-place-id={p.id} r={baseHit} fill="transparent" />
            <circle
              r={r}
              fill={color}
              fillOpacity={isFound && !isSel ? 0.32 : 0.95}
              stroke={isSel ? '#ffffff' : 'rgba(8, 6, 15, 0.82)'}
              strokeWidth={(isSel ? 2.2 : 0.9) / scale}
              pointerEvents="none"
            />
            {isSel && (
              <circle
                r={baseR * 2.05 + 4.5 / scale}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.75}
                strokeWidth={1.4 / scale}
                pointerEvents="none"
              />
            )}
            {isFound && !isSel && <circle r={r * 0.42} fill="#08120f" pointerEvents="none" />}
          </g>
        )
      })}
    </svg>
  )
})

interface RandyMarkerLayerProps {
  selectedRandyId: string | null
  scale: number
}

/** Pinos dourados dos 22 carros do Randy (losangos; tracejado = local aproximado). */
const RandyMarkerLayer = memo(function RandyMarkerLayer({ selectedRandyId, scale }: RandyMarkerLayerProps) {
  const hitR = 13 / scale
  const baseR = 4.4 / scale
  return (
    <svg
      className="map-svg map-svg--randy"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      {RANDY_CARS.map((c) => {
        const pos = randyAtlas.get(c.id)
        if (!pos) return null
        const isSel = c.id === selectedRandyId
        const r = isSel ? baseR * 1.3 : baseR
        return (
          <g key={c.id} transform={`translate(${pos.u.toFixed(1)} ${pos.v.toFixed(1)})`}>
            <circle className="randy-hit" data-randy-id={c.id} r={hitR} fill="transparent" />
            {isSel && (
              <circle
                r={r * 1.75 + 3.5 / scale}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.9}
                strokeWidth={1.5 / scale}
                pointerEvents="none"
              />
            )}
            <rect
              x={-r}
              y={-r}
              width={r * 2}
              height={r * 2}
              rx={r * 0.32}
              transform="rotate(45)"
              fill="#ffd166"
              stroke={isSel ? '#ffffff' : '#201503'}
              strokeWidth={(isSel ? 1.5 : 1.1) / scale}
              strokeDasharray={c.approx && !isSel ? `${2.4 / scale} ${1.8 / scale}` : undefined}
              pointerEvents="none"
            />
            <circle r={r * 0.26} fill="#201503" pointerEvents="none" />
          </g>
        )
      })}
    </svg>
  )
})

export function MapPage() {
  const { profile, setMapFound, clearMapFound, setRandyDone } = useProfile()
  const [view, setView] = useState<View>({ scale: 0.3, tx: 0, ty: 0 })
  const [cat, setCat] = useState<PlaceCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedRandyId, setSelectedRandyId] = useState<string | null>(null)
  const [randyOnly, setRandyOnly] = useState(false)
  const [service, setService] = useState<string | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef(view)
  viewRef.current = view
  const sizeRef = useRef<Size>({ w: 0, h: 0 })
  const fitRef = useRef<number>(0.3)
  const touchedRef = useRef(false)
  const movedRef = useRef(false)
  const tapRef = useRef<{ kind: 'place' | 'randy'; id: string } | null>(null)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const rectRef = useRef<DOMRect | null>(null)
  const gestureRef = useRef<
    | { mode: 'pan'; startX: number; startY: number; startView: View }
    | { mode: 'pinch'; startDist: number; startCenter: { x: number; y: number }; startView: View }
    | null
  >(null)

  const foundSet = useMemo(() => new Set(profile.mapFound), [profile.mapFound])
  const foundCount = useMemo(() => {
    let n = 0
    for (const p of PLACES) if (foundSet.has(p.id)) n++
    return n
  }, [foundSet])

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { all: PLACES.length }
    for (const c of PLACE_CATEGORIES) counts[c] = 0
    for (const p of PLACES) counts[p.c] = (counts[p.c] ?? 0) + 1
    return counts
  }, [])

  const randyFound = useMemo(() => new Set(profile.randyDone), [profile.randyDone])

  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const f of MAP_SERVICE_FILTERS) counts[f.id] = PLACES.filter(f.match).length
    return counts
  }, [])

  const visiblePlaces = useMemo(() => {
    if (randyOnly) return []
    let list = cat === 'all' ? PLACES : PLACES.filter((p) => p.c === cat)
    if (service) {
      const f = MAP_SERVICE_FILTERS.find((x) => x.id === service)
      if (f) list = list.filter(f.match)
    }
    return list
  }, [cat, randyOnly, service])

  const serviceLabel = service ? (MAP_SERVICE_FILTERS.find((f) => f.id === service)?.label ?? null) : null

  useEffect(() => {
    setCopiedLink(false)
  }, [selectedId, selectedRandyId])

  // Dimensiona o mapa ao viewport e reage a redimensionamentos.
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const applyFit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (w < 10 || h < 10) return
      sizeRef.current = { w, h }
      const fit = fitView(w, h)
      fitRef.current = fit.scale
      if (!touchedRef.current || viewRef.current.scale <= fit.scale * 1.02) {
        setView(fit)
      } else {
        setView((v) => clampView(v, w, h, fit.scale))
      }
    }
    applyFit()
    const ro = new ResizeObserver(applyFit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Roda do mouse com preventDefault (para não rolar a página enquanto dá zoom).
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const { w, h } = sizeRef.current
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      const factor = Math.exp(-e.deltaY * 0.0016)
      touchedRef.current = true
      setView((v) => zoomAt(v, factor, cx, cy, w, h, fitRef.current))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const pointFromEvent = (clientX: number, clientY: number) => {
    const rect = rectRef.current ?? viewportRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const target = e.target as Element | null
    if (target && target.closest && target.closest('.map-ctrl')) return
    const el = e.currentTarget
    rectRef.current = el.getBoundingClientRect()
    // O toque num marcador é resolvido no pointerup (com captura de ponteiro o evento
    // "click" teria como alvo o viewport, não o marcador). Guardamos qual marcador foi
    // pressionado e só selecionamos se o dedo/mouse não tiver arrastado.
    let tap: { kind: 'place' | 'randy'; id: string } | null = null
    const markEl = target && target.closest ? (target.closest('.randy-hit') || target.closest('.map-hit')) : null
    if (markEl) {
      const rid = markEl.getAttribute('data-randy-id')
      const pid = markEl.getAttribute('data-place-id')
      if (rid) tap = { kind: 'randy', id: rid }
      else if (pid) tap = { kind: 'place', id: pid }
    }
    if (pointersRef.current.size === 0) {
      movedRef.current = false
      tapRef.current = tap
    }
    try {
      el.setPointerCapture(e.pointerId)
    } catch {
      // alguns navegadores podem recusar; o gesto continua funcionando sem captura
    }
    const pos = pointFromEvent(e.clientX, e.clientY)
    pointersRef.current.set(e.pointerId, pos)
    touchedRef.current = true
    const pts = [...pointersRef.current.values()]
    if (pts.length === 1) {
      gestureRef.current = { mode: 'pan', startX: pos.x, startY: pos.y, startView: viewRef.current }
    } else if (pts.length === 2) {
      movedRef.current = true
      tapRef.current = null
      const dx = pts[0].x - pts[1].x
      const dy = pts[0].y - pts[1].y
      gestureRef.current = {
        mode: 'pinch',
        startDist: Math.max(1, Math.hypot(dx, dy)),
        startCenter: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
        startView: viewRef.current,
      }
    }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return
    const pos = pointFromEvent(e.clientX, e.clientY)
    pointersRef.current.set(e.pointerId, pos)
    const gesture = gestureRef.current
    const { w, h } = sizeRef.current
    if (!gesture) return
    const minScale = fitRef.current
    if (gesture.mode === 'pinch' && pointersRef.current.size >= 2) {
      movedRef.current = true
      const pts = [...pointersRef.current.values()]
      const dx = pts[0].x - pts[1].x
      const dy = pts[0].y - pts[1].y
      const dist = Math.max(1, Math.hypot(dx, dy))
      const center = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }
      const target = Math.max(
        minScale,
        Math.min(MAX_SCALE, gesture.startView.scale * (dist / gesture.startDist)),
      )
      const wx = (gesture.startCenter.x - gesture.startView.tx) / gesture.startView.scale
      const wy = (gesture.startCenter.y - gesture.startView.ty) / gesture.startView.scale
      const nv = { scale: target, tx: center.x - wx * target, ty: center.y - wy * target }
      setView(clampView(nv, w, h, minScale))
    } else if (gesture.mode === 'pan' && pointersRef.current.size === 1) {
      const dx = pos.x - gesture.startX
      const dy = pos.y - gesture.startY
      if (Math.hypot(dx, dy) > 6) movedRef.current = true
      setView(
        clampView(
          { scale: gesture.startView.scale, tx: gesture.startView.tx + dx, ty: gesture.startView.ty + dy },
          w,
          h,
          minScale,
        ),
      )
    }
  }

  const fitToScreen = useCallback(() => {
    const { w, h } = sizeRef.current
    if (w > 0 && h > 0) {
      const fit = fitView(w, h)
      fitRef.current = fit.scale
      setView(fit)
    }
    touchedRef.current = false
  }, [])

  const zoomBy = useCallback((factor: number) => {
    const { w, h } = sizeRef.current
    touchedRef.current = true
    setView((v) => zoomAt(v, factor, w / 2, h / 2, w, h, fitRef.current))
  }, [])

  const centerOnPos = useCallback((pos: { u: number; v: number } | undefined, reveal = false) => {
    const { w, h } = sizeRef.current
    if (pos && w > 0 && h > 0) {
      touchedRef.current = true
      setView((prev) => {
        const minScale = fitRef.current
        const target = Math.min(MAX_SCALE, Math.max(prev.scale, Math.max(minScale * 2.6, SELECT_ZOOM)))
        const nv = { scale: target, tx: w / 2 - pos.u * target, ty: h / 2 - pos.v * target }
        return clampView(nv, w, h, minScale)
      })
    }
    // No celular, o cartão de busca/filtros empurra o mapa para baixo: ao escolher pela
    // busca/atalho (ou por link direto), rola até o mapa para o ponto selecionado aparecer.
    if (reveal && typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches) {
      window.setTimeout(() => {
        viewportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }, [])

  const selectAndCenter = useCallback(
    (p: Place, reveal = false) => {
      setSelectedId(p.id)
      setSelectedRandyId(null)
      centerOnPos(placeAtlas.get(p.id), reveal)
    },
    [centerOnPos],
  )

  const selectRandy = useCallback(
    (id: string, reveal = false) => {
      if (!randyById[id]) return
      setSelectedRandyId(id)
      setSelectedId(null)
      centerOnPos(randyAtlas.get(id), reveal)
    },
    [centerOnPos],
  )

  const endPointer = (e: ReactPointerEvent<HTMLDivElement>, allowTap: boolean) => {
    const had = pointersRef.current.delete(e.pointerId)
    const pts = [...pointersRef.current.values()]
    if (pts.length === 1) {
      gestureRef.current = { mode: 'pan', startX: pts[0].x, startY: pts[0].y, startView: viewRef.current }
      return
    }
    if (pts.length === 0) {
      gestureRef.current = null
      rectRef.current = null
      const tap = tapRef.current
      tapRef.current = null
      if (had && allowTap && !movedRef.current && tap) {
        if (tap.kind === 'randy') {
          selectRandy(tap.id)
        } else {
          const p = placeById.get(tap.id)
          if (p) selectAndCenter(p)
        }
      }
    }
  }

  // Links diretos: #/mapa?pin=randy-thrax (abre e centraliza o carro do Randy),
  // #/mapa?place=L16 (abre um lugar pelo id) e #/mapa?randy=1 (mostra só os carros
  // do Randy). Reage também a mudanças de hash enquanto o mapa já está aberto.
  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash
      const pinMatch = /[?&]pin=([^&]+)/.exec(h)
      const pin = pinMatch ? decodeURIComponent(pinMatch[1]) : null
      if (pin && randyById[pin]) {
        selectRandy(pin, true)
        return
      }
      const placeMatch = /[?&]place=([^&]+)/.exec(h)
      const placeId = placeMatch ? decodeURIComponent(placeMatch[1]) : null
      const place = placeId ? placeById.get(placeId) : null
      if (place) {
        setRandyOnly(false)
        setService(null)
        setCat((prev) => (prev !== 'all' && place.c !== prev ? 'all' : prev))
        selectAndCenter(place, true)
        return
      }
      if (/[?&]randy=1/.test(h)) {
        setRandyOnly(true)
        setService(null)
        return
      }
      // Link “Mapa” comum (sem filtro na URL): volta a mostrar todos os lugares.
      setRandyOnly(false)
      setService(null)
    }
    // Na montagem, espera o layout/ResizeObserver para ter o tamanho do viewport.
    const t = window.setTimeout(applyHash, 350)
    window.addEventListener('hashchange', applyHash)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('hashchange', applyHash)
    }
  }, [selectAndCenter, selectRandy])

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const { w, h } = sizeRef.current
    const minScale = fitRef.current
    const step = 70
    if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      zoomBy(1.6)
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault()
      zoomBy(1 / 1.6)
    } else if (e.key === '0') {
      e.preventDefault()
      fitToScreen()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      touchedRef.current = true
      const dx = e.key === 'ArrowLeft' ? step : e.key === 'ArrowRight' ? -step : 0
      const dy = e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0
      setView((v) => clampView({ scale: v.scale, tx: v.tx + dx, ty: v.ty + dy }, w, h, minScale))
    }
  }

  const suggestions = useMemo(() => {
    const qn = normalize(query.trim())
    if (qn.length < 2) return []
    return PLACES.filter((p) => haystack(p).includes(qn)).slice(0, 14)
  }, [query])

  const chooseSuggestion = (p: Place) => {
    if (randyOnly) setRandyOnly(false)
    if (service) setService(null)
    if (cat !== 'all' && p.c !== cat) setCat('all')
    setSearchOpen(false)
    setQuery('')
    selectAndCenter(p, true)
  }

  const copyMapLink = async (param: string) => {
    const url = `${window.location.origin}${window.location.pathname}#/mapa?${param}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 1600)
    } catch {
      window.prompt('Copie o link:', url)
    }
  }

  const selected = selectedId ? (placeById.get(selectedId) ?? null) : null
  const selectedPos = selected ? placeAtlas.get(selected.id) : null
  const selectedFound = selected ? foundSet.has(selected.id) : false
  const selectedRandy: RandyCar | null = selectedRandyId ? (randyById[selectedRandyId] ?? null) : null
  const selectedRandyPos = selectedRandy ? randyAtlas.get(selectedRandy.id) : null
  const selectedRandyFound = selectedRandy ? randyFound.has(selectedRandy.id) : false

  const quickPicks = MAP_QUICK_PICKS.map((qp) => ({ ...qp, place: placeById.get(qp.id) })).filter(
    (qp): qp is { id: string; label: string; place: Place } => !!qp.place,
  )

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Leonida interativo</p>
            <h1 className="h1">Mapa</h1>
          </div>
          <span className="pill pill--info">{PLACES.length} lugares</span>
        </div>
        <p className="small muted">
          Explore Leonida: arraste para mover, use a roda do mouse, os botões <strong>+ / −</strong> ou o gesto de pinça
          para dar zoom. Toque em um ponto para ver o nome, a região e marcar como encontrado. Busque pelo nome, filtre
          por categoria ou por <strong>serviço</strong> (oficinas, armas, bancos, garagens…) e use{' '}
          <strong>Copiar link</strong> para compartilhar um lugar. Os <strong>losangos dourados</strong> são os{' '}
          {RANDY_CARS.length} carros do Randy — toque neles para ver onde ficam e abrir as dicas de roubo.
        </p>

        <div className="map-search">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (suggestions[0]) chooseSuggestion(suggestions[0])
            }}
            role="search"
          >
            <input
              className="search"
              type="search"
              placeholder="Buscar lugar: Y Vice City, Lombank, Starlet Motel, Ammu-Nation…"
              aria-label="Buscar lugar no mapa"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => window.setTimeout(() => setSearchOpen(false), 150)}
              autoComplete="off"
            />
          </form>
          {searchOpen && query.trim().length >= 2 && (
            <ul className="suggest" role="listbox" aria-label="Sugestões de lugares">
              {suggestions.length === 0 ? (
                <li className="suggest__empty small muted">Nenhum lugar encontrado para “{query.trim()}”.</li>
              ) : (
                suggestions.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="suggest__item"
                      role="option"
                      aria-selected={p.id === selectedId}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => chooseSuggestion(p)}
                    >
                      <span className="suggest__dot" style={{ background: MAP_CAT_META[p.c].color }} aria-hidden="true" />
                      <span className="suggest__txt">
                        <strong>{p.n}</strong>
                        <span>
                          {[p.a, p.l].filter(Boolean).join(' · ')} · {MAP_CAT_META[p.c].label}
                        </span>
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        <div className="chips chips--scroll" style={{ marginTop: 10 }} role="group" aria-label="Filtrar lugares por categoria">
          <button
            type="button"
            className={`chip chip--btn ${cat === 'all' && !randyOnly && !service ? 'is-active' : ''}`}
            onClick={() => {
              setCat('all')
              setRandyOnly(false)
              setService(null)
            }}
            aria-pressed={cat === 'all' && !randyOnly && !service}
          >
            Todos ({PLACES.length})
          </button>
          <button
            type="button"
            className={`chip chip--btn randy-chip ${randyOnly ? 'is-active' : ''}`}
            onClick={() => {
              setRandyOnly(true)
              setCat('all')
              setService(null)
              setSelectedId(null)
            }}
            aria-pressed={randyOnly}
          >
            <span className="randy-pin-dot" aria-hidden="true" />
            Carros do Randy ({RANDY_CARS.length})
          </button>
          {MAP_CAT_ORDER.map((c) => (
            <button
              type="button"
              key={c}
              className={`chip chip--btn ${!randyOnly && !service && cat === c ? 'is-active' : ''}`}
              onClick={() => {
                setRandyOnly(false)
                setService(null)
                setCat(c)
              }}
              aria-pressed={!randyOnly && !service && cat === c}
            >
              <span className="suggest__dot" style={{ background: MAP_CAT_META[c].color }} aria-hidden="true" />
              {MAP_CAT_META[c].label} ({catCounts[c] ?? 0})
            </button>
          ))}
        </div>

        <div className="chips chips--scroll" style={{ marginTop: 8 }} role="group" aria-label="Filtrar lugares por serviço">
          <span className="small chips__label">Serviços:</span>
          {MAP_SERVICE_FILTERS.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`chip chip--btn ${service === f.id ? 'is-active' : ''}`}
              onClick={() => {
                setRandyOnly(false)
                setCat('all')
                setService(service === f.id ? null : f.id)
              }}
              aria-pressed={service === f.id}
              title={`${serviceCounts[f.id]} lugares com esse serviço`}
            >
              {f.label} ({serviceCounts[f.id]})
            </button>
          ))}
        </div>

        <div className="chips chips--scroll" style={{ marginTop: 8 }} role="group" aria-label="Atalhos de lugares do guia">
          <span className="small chips__label">Atalhos:</span>
          {quickPicks.map((qp) => (
            <button
              type="button"
              key={qp.id}
              className="chip chip--btn"
              onClick={() => {
                setRandyOnly(false)
                setService(null)
                if (cat !== 'all' && qp.place.c !== cat) setCat('all')
                selectAndCenter(qp.place, true)
              }}
            >
              {qp.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card map-card">
        <div className="map-wrap">
          <div
            ref={viewportRef}
            className="map-viewport"
            tabIndex={0}
            role="application"
            aria-label="Mapa interativo de Leonida. Arraste para mover, use + e − para zoom ou as setas do teclado."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endPointer(e, true)}
            onPointerCancel={(e) => endPointer(e, false)}
            onLostPointerCapture={(e) => endPointer(e, false)}
            onDoubleClick={(e) => {
              const rect = viewportRef.current?.getBoundingClientRect()
              if (!rect) return
              const { w, h } = sizeRef.current
              touchedRef.current = true
              setView((v) => zoomAt(v, 1.8, e.clientX - rect.left, e.clientY - rect.top, w, h, fitRef.current))
            }}
            onKeyDown={onKeyDown}
          >
            <div
              className="map-world"
              style={{
                width: W,
                height: H,
                transform: `translate3d(${view.tx}px, ${view.ty}px, 0) scale(${view.scale})`,
              }}
            >
              <img
                className="map-img"
                src={`${import.meta.env.BASE_URL}mapa/leonida-mapa.webp`}
                alt="Mapa de Leonida em alta resolução: Vice City, Vice Beach, Port Gellhorn, Grassrivers, Ambrosia, Mount Kalaga, Lummox County, Leonida Keys e mais"
                width={W}
                height={H}
                draggable={false}
                decoding="async"
              />
              <div className="map-markers">
                <MarkerLayer
                  places={visiblePlaces}
                  found={foundSet}
                  selectedId={selectedId}
                  scale={view.scale}
                />
                <RandyMarkerLayer selectedRandyId={selectedRandyId} scale={view.scale} />
              </div>
            </div>
          </div>
          <div className="map-ctrls" role="group" aria-label="Controles do mapa">
            <button type="button" className="map-ctrl" onClick={() => zoomBy(1.6)} aria-label="Aumentar zoom">
              +
            </button>
            <button type="button" className="map-ctrl" onClick={() => zoomBy(1 / 1.6)} aria-label="Diminuir zoom">
              −
            </button>
            <button type="button" className="map-ctrl map-ctrl--wide" onClick={fitToScreen} aria-label="Ver o mapa inteiro">
              ⤢
            </button>
          </div>
          <div className="map-hint" aria-hidden="true">
            {randyOnly
              ? `${RANDY_CARS.length} carros do Randy`
              : `${visiblePlaces.length} pontos${serviceLabel ? ` · ${serviceLabel}` : ''} + ${RANDY_CARS.length} carros do Randy`}{' '}
            · {Math.round(view.scale * 100)}% de zoom
          </div>
        </div>

        <div className="map-attrib small muted">
          Imagem de base: mapa de Leonida em alta resolução (pôster <strong>“The Great State of Leonida”</strong>,
          tratado: moldura, grade, legenda, selo, título e bússola removidos; 5374×7498, resolução nativa do master).
          Pontos e coordenadas:{' '}
          <strong>GTA VI Landmarks Data (CC BY 4.0)</strong> —{' '}
          <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">
            map.gtadb.org
          </a>{' '}
          e GTA VI Mapping Community, via gta6-game.org; recorte, categorias em português, nomes de exibição e
          alinhamento ao mapa modificados pelo Leonida HQ.
        </div>
      </section>

      <section className="card map-detail" aria-live="polite">
        {selectedRandy ? (
          <>
            <div className="sec-head" style={{ marginBottom: 6 }}>
              <div>
                <p className="map-detail__cat" style={{ color: '#ffd166' }}>
                  <span className="randy-pin-dot" aria-hidden="true" />
                  Carro do Randy · {randyKindLabel[selectedRandy.kind]}
                  {selectedRandy.approx ? ' · pino aproximado' : ''}
                </p>
                <h2 className="h2" style={{ margin: 0 }}>
                  {selectedRandy.name}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => setSelectedRandyId(null)}
                aria-label="Fechar detalhes do carro do Randy"
              >
                ✕
              </button>
            </div>
            <p className="small" style={{ marginBottom: 6 }}>
              <strong>📍 Onde encontrar:</strong> <Rich text={selectedRandy.where} />
            </p>
            <p className="small muted" style={{ marginBottom: 10 }}>
              💰 {selectedRandy.reward}
              {selectedRandyPos
                ? ` · mapa: X ${Math.round(selectedRandy.x)} m · Y ${Math.round(selectedRandy.y)} m`
                : ''}
            </p>
            <div className="row wrap">
              <a className="btn btn--sm btn--brand" href={`#/randy?car=${selectedRandy.id}`}>
                💡 Ver dicas de roubo na aba Randy →
              </a>
              <button
                type="button"
                className={`btn btn--sm ${selectedRandyFound ? 'btn--ok' : ''}`}
                onClick={() => setRandyDone(selectedRandy.id, !selectedRandyFound)}
              >
                {selectedRandyFound ? '✓ Entregue — desmarcar' : 'Marcar como entregue'}
              </button>
              <button type="button" className="btn btn--sm" onClick={() => selectRandy(selectedRandy.id)}>
                Centralizar
              </button>
              <button
                type="button"
                className={`btn btn--sm ${copiedLink ? 'btn--ok' : ''}`}
                onClick={() => copyMapLink(`pin=${selectedRandy.id}`)}
                aria-label={`Copiar link do carro ${selectedRandy.name} no mapa`}
              >
                {copiedLink ? '✓ Link copiado' : '🔗 Copiar link'}
              </button>
            </div>
          </>
        ) : selected ? (
          <>
            <div className="sec-head" style={{ marginBottom: 6 }}>
              <div>
                <p className="map-detail__cat" style={{ color: MAP_CAT_META[selected.c].color }}>
                  <span className="suggest__dot" style={{ background: MAP_CAT_META[selected.c].color }} aria-hidden="true" />
                  {MAP_CAT_META[selected.c].label}
                  {selected.f?.includes('u') ? ' · nome não confirmado' : ''}
                </p>
                <h2 className="h2" style={{ margin: 0 }}>
                  {selected.n}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => setSelectedId(null)}
                aria-label="Fechar detalhes do lugar"
              >
                ✕
              </button>
            </div>
            <p className="small muted" style={{ marginBottom: 6 }}>
              {[selected.a, selected.l].filter(Boolean).join(' · ') || 'Leonida'}
              {selected.s ? ` · ${selected.s}` : ''}
            </p>
            <p className="small muted" style={{ marginBottom: 10 }}>
              Coordenadas no mapa: X {Math.round(selected.x)} m (leste) · Y {Math.round(selected.y)} m (norte)
              {selectedPos ? ` · mapa (${Math.round(selectedPos.u)}, ${Math.round(selectedPos.v)}) px` : ''}
            </p>
            <div className="row wrap">
              <button
                type="button"
                className={`btn btn--sm ${selectedFound ? 'btn--ok' : 'btn--brand'}`}
                onClick={() => setMapFound(selected.id, !selectedFound)}
              >
                {selectedFound ? '✓ Encontrado — desmarcar' : 'Marcar como encontrado'}
              </button>
              <button type="button" className="btn btn--sm" onClick={() => selectAndCenter(selected)}>
                Centralizar
              </button>
              <button
                type="button"
                className={`btn btn--sm ${copiedLink ? 'btn--ok' : ''}`}
                onClick={() => copyMapLink(`place=${selected.id}`)}
                aria-label={`Copiar link do lugar ${selected.n} no mapa`}
              >
                {copiedLink ? '✓ Link copiado' : '🔗 Copiar link'}
              </button>
              {selectedFound && (
                <span className="pill pill--ok">Marcado no seu mapa</span>
              )}
            </div>
          </>
        ) : (
          <p className="small muted" style={{ margin: 0 }}>
            Toque em um ponto do mapa, busque um lugar ou toque em um <strong>losango dourado</strong> para ver um carro
            do Randy. Marque lugares como encontrados para acompanhar sua exploração — <strong>{foundCount}</strong> de{' '}
            {PLACES.length} já marcados.
          </p>
        )}
        {foundCount > 0 && (
          <div className="row wrap" style={{ marginTop: 10, justifyContent: 'space-between' }}>
            <span className="small muted">
              Exploração: <strong>{foundCount}</strong> de {PLACES.length} lugares marcados como encontrados.
            </span>
            <button
              type="button"
              className="linkbtn"
              onClick={() => {
                if (window.confirm('Limpar todas as marcações de lugares encontrados no mapa?')) clearMapFound()
              }}
            >
              Limpar marcações
            </button>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="h2">Legenda do mapa</h2>
        <ul className="legend">
          <li>
            <span className="randy-pin-dot" aria-hidden="true" />
            Carros do Randy <span className="muted">({RANDY_CARS.length})</span>
          </li>
          {MAP_CAT_ORDER.map((c) => (
            <li key={c}>
              <span className="suggest__dot" style={{ background: MAP_CAT_META[c].color }} aria-hidden="true" />
              {MAP_CAT_META[c].label} <span className="muted">({catCounts[c] ?? 0})</span>
            </li>
          ))}
        </ul>
        <p className="small muted" style={{ marginTop: 10 }}>
          Pontos apagados com um centro escuro são os que você já marcou como encontrados. O ponto branco maior é o lugar
          selecionado. <strong>Losangos dourados</strong> são os carros do Randy — tracejado quando o pino é uma região
          aproximada. O mapa serve para localizar bairros, safehouses, hotéis, lojas e serviços; coordenadas e nomes vêm
          da comunidade de mapeamento e podem mudar com atualizações do jogo.
        </p>
      </section>
    </div>
  )
}
