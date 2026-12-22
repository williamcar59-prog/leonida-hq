import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { MAP_CAT_META, MAP_CAT_ORDER, MAP_QUICK_PICKS } from '../data/mapMeta'
import { MAP_ATLAS, PLACES, PLACE_CATEGORIES, placeToAtlas } from '../data/places'
import type { Place, PlaceCategory } from '../data/places'
import { useProfile } from '../state/ProfileContext'

const W = MAP_ATLAS.width
const H = MAP_ATLAS.height
// Escala máxima em pixels da imagem por pixel CSS (o pôster tem 2600 px de largura).
const MAX_SCALE = 1.55
// Zoom aplicado ao escolher um lugar pela busca/atalho (antes de multiplicar pelo fit).
const SELECT_ZOOM = 0.42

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

export function MapPage() {
  const { profile, setMapFound, clearMapFound } = useProfile()
  const [view, setView] = useState<View>({ scale: 0.3, tx: 0, ty: 0 })
  const [cat, setCat] = useState<PlaceCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef(view)
  viewRef.current = view
  const sizeRef = useRef<Size>({ w: 0, h: 0 })
  const fitRef = useRef<number>(0.3)
  const touchedRef = useRef(false)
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

  const visiblePlaces = useMemo(
    () => (cat === 'all' ? PLACES : PLACES.filter((p) => p.c === cat)),
    [cat],
  )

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

  const endPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId)
    const pts = [...pointersRef.current.values()]
    if (pts.length === 1) {
      gestureRef.current = { mode: 'pan', startX: pts[0].x, startY: pts[0].y, startView: viewRef.current }
    } else if (pts.length === 0) {
      gestureRef.current = null
      rectRef.current = null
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

  const selectAndCenter = useCallback((p: Place, reveal = false) => {
    setSelectedId(p.id)
    const pos = placeAtlas.get(p.id)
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
    // busca ou por um atalho, rola até o mapa para o ponto selecionado aparecer.
    if (reveal && typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches) {
      window.setTimeout(() => {
        viewportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }, [])

  // Clique nos marcadores por delegação (o SVG é memoizado e não recria handlers a cada pan).
  const onMarkerClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = (e.target as Element | null)?.closest?.('.map-hit') as Element | null
    const id = el?.getAttribute('data-place-id')
    if (!id) return
    const p = placeById.get(id)
    if (p) selectAndCenter(p)
  }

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
    if (cat !== 'all' && p.c !== cat) setCat('all')
    setSearchOpen(false)
    setQuery('')
    selectAndCenter(p, true)
  }

  const selected = selectedId ? (placeById.get(selectedId) ?? null) : null
  const selectedPos = selected ? placeAtlas.get(selected.id) : null
  const selectedFound = selected ? foundSet.has(selected.id) : false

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
          para dar zoom. Toque em um ponto para ver o nome, a região e marcar como encontrado. Busque pelo nome ou filtre
          por categoria.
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
            className={`chip chip--btn ${cat === 'all' ? 'is-active' : ''}`}
            onClick={() => setCat('all')}
            aria-pressed={cat === 'all'}
          >
            Todos ({PLACES.length})
          </button>
          {MAP_CAT_ORDER.map((c) => (
            <button
              type="button"
              key={c}
              className={`chip chip--btn ${cat === c ? 'is-active' : ''}`}
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
            >
              <span className="suggest__dot" style={{ background: MAP_CAT_META[c].color }} aria-hidden="true" />
              {MAP_CAT_META[c].label} ({catCounts[c] ?? 0})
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
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            onLostPointerCapture={endPointer}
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
                src={`${import.meta.env.BASE_URL}mapa/leonida-poster.webp`}
                alt="Mapa pôster de Leonida (The Great State of Leonida): Vice City, Vice Beach, Port Gellhorn, Grassrivers, Ambrosia, Mount Kalaga, Lummox County, Leonida Keys e mais"
                width={W}
                height={H}
                draggable={false}
                decoding="async"
              />
              <div className="map-markers" onClick={onMarkerClick}>
                <MarkerLayer
                  places={visiblePlaces}
                  found={foundSet}
                  selectedId={selectedId}
                  scale={view.scale}
                />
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
            {visiblePlaces.length} pontos · {Math.round(view.scale * 100)}% de zoom
          </div>
        </div>

        <div className="map-attrib small muted">
          Imagem de base: pôster <strong>“The Great State of Leonida”</strong> em alta resolução (arquivo fornecido pelo
          autor do projeto, 2600×3557). Pontos e coordenadas: <strong>GTA VI Landmarks Data (CC BY 4.0)</strong> —{' '}
          <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">
            map.gtadb.org
          </a>{' '}
          e GTA VI Mapping Community, via gta6-game.org; recorte, categorias em português, nomes de exibição e
          alinhamento ao pôster modificados pelo Leonida HQ.
        </div>
      </section>

      <section className="card map-detail" aria-live="polite">
        {selected ? (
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
              {selectedPos ? ` · pôster (${Math.round(selectedPos.u)}, ${Math.round(selectedPos.v)}) px` : ''}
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
              {selectedFound && (
                <span className="pill pill--ok">Marcado no seu mapa</span>
              )}
            </div>
          </>
        ) : (
          <p className="small muted" style={{ margin: 0 }}>
            Toque em um ponto do mapa ou busque um lugar para ver os detalhes. Marque lugares como encontrados para
            acompanhar sua exploração — <strong>{foundCount}</strong> de {PLACES.length} já marcados.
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
          {MAP_CAT_ORDER.map((c) => (
            <li key={c}>
              <span className="suggest__dot" style={{ background: MAP_CAT_META[c].color }} aria-hidden="true" />
              {MAP_CAT_META[c].label} <span className="muted">({catCounts[c] ?? 0})</span>
            </li>
          ))}
        </ul>
        <p className="small muted" style={{ marginTop: 10 }}>
          Pontos apagados com um centro escuro são os que você já marcou como encontrados. O ponto branco maior é o lugar
          selecionado. O mapa serve para localizar bairros, safehouses, hotéis, lojas e serviços; coordenadas e nomes vêm
          da comunidade de mapeamento e podem mudar com atualizações do jogo.
        </p>
      </section>
    </div>
  )
}
