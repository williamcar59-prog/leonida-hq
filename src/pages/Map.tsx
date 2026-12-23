import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { Rich } from '../components/Rich'
import {
  MAP_ALL_ICON,
  MAP_CAR_ICON,
  MAP_CAT_ICONS,
  MAP_CAT_META,
  MAP_CAT_ORDER,
  MAP_HIDE_ICON,
  MAP_QUICK_PICKS,
  MAP_SERVICE_COLORS,
  MAP_SERVICE_FILTERS,
  placeVisual,
} from '../data/mapMeta'
import type { MapServiceFilter } from '../data/mapMeta'
import { MAP_ATLAS, PLACES, PLACE_CATEGORIES, placeToAtlas } from '../data/places'
import type { Place, PlaceCategory } from '../data/places'
import { RANDY_CARS, randyById, randyKindLabel } from '../data/randy'
import type { RandyCar } from '../data/randy'
import {
  HUNT_COLORS,
  HUNT_MAP_SPOTS,
  HUNT_SPOT_BY_ID,
  HUNT_ZONE_RADIUS,
  MAP_HUNT_ICON,
  isHuntDone,
} from '../data/hunts'
import type { HuntMapSpot } from '../data/hunts'
import {
  FAUNA,
  FAUNA_COLORS,
  FAUNA_COUNTS,
  FAUNA_SPOTS,
  FAUNA_SPOT_BY_ID,
  MAP_FISH_ICON,
  faunaAtSpot,
} from '../data/fauna'
import type { FaunaMapSpot } from '../data/fauna'
import { useProfile } from '../state/ProfileContext'

const W = MAP_ATLAS.width
const H = MAP_ATLAS.height
// Escala máxima em pixels da imagem por pixel CSS (a imagem tem 5374 px de largura, na
// resolução nativa do master). Até 120% fica nítido em telas 1×; acima disso é overzoom
// (até 250%, ~13.435 px de mundo) para aproximar quadras e ruas quando precisar.
const MAX_SCALE = 2.5
const ZOOM_STEP = 1.8
// Zoom aplicado ao escolher um lugar pela busca/atalho (antes de multiplicar pelo fit).
// 0.3 × 5374 ≈ 1612 px de mundo — mostra o bairro ao redor do pino escolhido.
const SELECT_ZOOM = 0.3

// UI do mapa (filtros, câmera) lembrada por aba/sessão: ao sair para outra aba e voltar,
// o mapa reabre como você deixou (o progresso continua no perfil; isto é só a câmera).
const MAP_UI_KEY = 'leonida-hq:mapa:ui:v1'

interface StoredMapUi {
  cat?: PlaceCategory | 'all'
  service?: string | null
  hideFound?: boolean
  randyOnly?: boolean
  view?: { scale: number; cu: number; cv: number }
}

function loadStoredMapUi(): StoredMapUi {
  try {
    const raw = window.sessionStorage.getItem(MAP_UI_KEY)
    if (!raw) return {}
    const obj = JSON.parse(raw) as StoredMapUi
    if (!obj || typeof obj !== 'object') return {}
    const out: StoredMapUi = {}
    if (obj.cat === 'all' || (typeof obj.cat === 'string' && PLACE_CATEGORIES.includes(obj.cat as PlaceCategory))) {
      out.cat = obj.cat
    }
    if (obj.service === null || (typeof obj.service === 'string' && MAP_SERVICE_FILTERS.some((f) => f.id === obj.service))) {
      out.service = obj.service
    }
    if (typeof obj.hideFound === 'boolean') out.hideFound = obj.hideFound
    if (typeof obj.randyOnly === 'boolean') out.randyOnly = obj.randyOnly
    const v = obj.view
    if (
      v &&
      typeof v.scale === 'number' &&
      Number.isFinite(v.scale) &&
      v.scale > 0 &&
      typeof v.cu === 'number' &&
      Number.isFinite(v.cu) &&
      typeof v.cv === 'number' &&
      Number.isFinite(v.cv)
    ) {
      out.view = { scale: v.scale, cu: v.cu, cv: v.cv }
    }
    return out
  } catch {
    return {}
  }
}

type MapSuggestion =
  | { kind: 'place'; place: Place }
  | { kind: 'randy'; car: RandyCar }
  | { kind: 'hunt'; spot: HuntMapSpot }
  | { kind: 'fauna'; spot: FaunaMapSpot }

// Pinos com ícone da categoria (18–21 px): aparecem quando a lista visível é pequena
// (filtro de categoria/serviço/Randy) ou a partir deste zoom; antes disso ficam pontos
// coloridos compactos para não amontoar os 981 lugares no mapa inteiro.
const ICON_ZOOM = 0.42
const ICON_MAX_PLACES = 260
const RANDY_ICON_ZOOM = 0.3
const PLACE_DOT_R = 3.2
const PLACE_ICON_R = 8.6
const PLACE_ICON_SEL_R = 10.6
const RANDY_DOT_R = 4.4
const RANDY_ICON_R = 7.0
const RANDY_ICON_SEL_R = 8.2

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
const huntAtlas = new Map(HUNT_MAP_SPOTS.map((s) => [s.id, placeToAtlas(s.x, s.y)]))
const faunaAtlas = new Map(FAUNA_SPOTS.map((s) => [s.id, placeToAtlas(s.x, s.y)]))

function haystack(p: Place): string {
  return normalize([p.n, p.a, p.l, p.s ?? '', MAP_CAT_META[p.c].label].join(' '))
}

interface MarkerLayerProps {
  places: Place[]
  found: Set<string>
  selectedId: string | null
  scale: number
  showIcons: boolean
  /** Filtro de serviço ativo: os pinos visíveis usam o mesmo ícone/cor do chip do filtro. */
  serviceOverride: MapServiceFilter | null
}

const MarkerLayer = memo(function MarkerLayer({
  places,
  found,
  selectedId,
  scale,
  showIcons,
  serviceOverride,
}: MarkerLayerProps) {
  // O clique é tratado no próprio SVG por delegação (data-id), então o componente não precisa de callbacks novos.
  const px = (v: number) => v / scale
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
        // Pino com ícone/cor do serviço (filtro ativo > serviço do lugar > categoria).
        const visual = placeVisual(p, serviceOverride)
        const color = visual.color
        const withIcon = showIcons || isSel
        const r = px(
          isSel
            ? withIcon
              ? PLACE_ICON_SEL_R
              : PLACE_DOT_R * 2.05
            : withIcon
              ? PLACE_ICON_R
              : PLACE_DOT_R,
        )
        const hit = px(withIcon ? 13 : 11)
        const iconBox = r * 1.56
        return (
          <g
            key={p.id}
            className={`map-marker ${withIcon ? 'map-marker--icon' : ''}`}
            data-cat={p.c}
            data-svc={visual.service ?? ''}
            data-icon={visual.service ? `service:${visual.service}` : `category:${p.c}`}
            transform={`translate(${pos.u.toFixed(1)} ${pos.v.toFixed(1)})`}
          >
            <circle className="map-hit" data-place-id={p.id} r={hit} fill="transparent" />
            <circle
              r={r}
              fill={color}
              fillOpacity={isFound && !isSel ? 0.36 : 0.96}
              stroke={isSel ? '#ffffff' : 'rgba(8, 6, 15, 0.86)'}
              strokeWidth={px(isSel ? 2.2 : withIcon ? 1.15 : 0.9)}
              pointerEvents="none"
            />
            {withIcon && (
              <g
                transform={`translate(${-iconBox / 2} ${-iconBox / 2}) scale(${iconBox / 24})`}
                opacity={isFound && !isSel ? 0.55 : 1}
                pointerEvents="none"
              >
                <path d={visual.icon} fill="#0b1220" />
              </g>
            )}
            {!withIcon && isFound && !isSel && (
              <circle r={r * 0.42} fill="#08120f" pointerEvents="none" />
            )}
            {isSel && (
              <circle
                r={r + px(4.5)}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.78}
                strokeWidth={px(1.4)}
                pointerEvents="none"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
})

interface RandyMarkerLayerProps {
  cars: RandyCar[]
  selectedRandyId: string | null
  scale: number
  showIcons: boolean
}

/** Pinos dourados dos 22 carros do Randy (losangos; tracejado = local aproximado). */
const RandyMarkerLayer = memo(function RandyMarkerLayer({
  cars,
  selectedRandyId,
  scale,
  showIcons,
}: RandyMarkerLayerProps) {
  const px = (v: number) => v / scale
  return (
    <svg
      className="map-svg map-svg--randy"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      {cars.map((c) => {
        const pos = randyAtlas.get(c.id)
        if (!pos) return null
        const isSel = c.id === selectedRandyId
        const withIcon = showIcons || isSel
        const r = px(
          isSel
            ? withIcon
              ? RANDY_ICON_SEL_R
              : RANDY_DOT_R * 1.3
            : withIcon
              ? RANDY_ICON_R
              : RANDY_DOT_R,
        )
        const hit = px(withIcon ? 13 : 11)
        const iconBox = r * 1.42
        return (
          <g
            key={c.id}
            className={`map-marker map-marker--randy ${withIcon ? 'map-marker--icon' : ''}`}
            transform={`translate(${pos.u.toFixed(1)} ${pos.v.toFixed(1)})`}
          >
            <circle className="randy-hit" data-randy-id={c.id} r={hit} fill="transparent" />
            {isSel && (
              <circle
                r={r * 1.7 + px(3.5)}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.9}
                strokeWidth={px(1.5)}
                pointerEvents="none"
              />
            )}
            <rect
              x={-r}
              y={-r}
              width={r * 2}
              height={r * 2}
              rx={r * 0.3}
              transform="rotate(45)"
              fill="#ffd166"
              stroke={isSel ? '#ffffff' : '#201503'}
              strokeWidth={px(isSel ? 1.5 : 1.15)}
              strokeDasharray={c.approx && !isSel ? `${px(2.4)} ${px(1.8)}` : undefined}
              pointerEvents="none"
            />
            {withIcon ? (
              <g
                transform={`translate(${-iconBox / 2} ${-iconBox / 2}) scale(${iconBox / 24})`}
                pointerEvents="none"
              >
                <path d={MAP_CAR_ICON} fill="#201503" />
              </g>
            ) : (
              <circle r={r * 0.28} fill="#201503" pointerEvents="none" />
            )}
          </g>
        )
      })}
    </svg>
  )
})

interface HuntMarkerLayerProps {
  spots: HuntMapSpot[]
  done: Set<string>
  selectedHuntId: string | null
  scale: number
}

/** Camada das caças do Bret: área aproximada (círculo tracejado) + pata sobre círculo. */
const HuntMarkerLayer = memo(function HuntMarkerLayer({
  spots,
  done,
  selectedHuntId,
  scale,
}: HuntMarkerLayerProps) {
  const px = (v: number) => v / scale
  return (
    <svg
      className="map-svg map-svg--hunts"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      <g className="hunt-zones" aria-hidden="true">
        {spots.map((s) => {
          const pos = huntAtlas.get(s.id)
          if (!pos) return null
          const isSel = s.id === selectedHuntId
          const isDone = done.has(s.id)
          const color = HUNT_COLORS[s.kind]
          return (
            <circle
              key={`zone-${s.id}`}
              className="hunt-zone"
              data-zone-for={s.id}
              cx={pos.u}
              cy={pos.v}
              r={HUNT_ZONE_RADIUS[s.kind]}
              fill={color}
              fillOpacity={isDone ? 0.04 : isSel ? 0.16 : 0.09}
              stroke={color}
              strokeOpacity={isDone ? 0.3 : isSel ? 1 : 0.66}
              strokeWidth={isSel ? 5 : 3}
              strokeDasharray={isSel ? undefined : '11 9'}
              pointerEvents="none"
            />
          )
        })}
      </g>
      {spots.map((s) => {
        const pos = huntAtlas.get(s.id)
        if (!pos) return null
        const isSel = s.id === selectedHuntId
        const isDone = done.has(s.id)
        const color = HUNT_COLORS[s.kind]
        const r = px(isSel ? 11.2 : 8.4)
        const hit = px(14)
        const iconBox = r * 1.46
        return (
          <g
            key={s.id}
            className={`map-marker map-marker--hunt map-marker--hunt-${s.kind} ${isSel ? 'is-selected' : ''}`}
            data-hunt-kind={s.kind}
            transform={`translate(${pos.u.toFixed(1)} ${pos.v.toFixed(1)})`}
          >
            <circle className="hunt-hit" data-hunt-id={s.id} r={hit} fill="transparent" />
            <circle
              r={r}
              fill={color}
              fillOpacity={isDone && !isSel ? 0.34 : 0.96}
              stroke={isSel ? '#ffffff' : 'rgba(8, 6, 15, 0.86)'}
              strokeWidth={px(isSel ? 2.2 : 1.15)}
              pointerEvents="none"
            />
            <g
              transform={`translate(${-iconBox / 2} ${-iconBox / 2}) scale(${iconBox / 24})`}
              opacity={isDone && !isSel ? 0.55 : 1}
              pointerEvents="none"
            >
              <path d={MAP_HUNT_ICON} fill={s.kind === 'legendary' ? '#0b2a12' : '#201503'} />
            </g>
            {isSel && (
              <circle
                r={r + px(4.5)}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.8}
                strokeWidth={px(1.4)}
                pointerEvents="none"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
})

interface FaunaMarkerLayerProps {
  spots: FaunaMapSpot[]
  selectedFaunaId: string | null
  scale: number
}

/** Camada de fauna e pesca: pinos por habitat (terra = pata laranja; água doce = peixe azul; mar = peixe verde). */
const FaunaMarkerLayer = memo(function FaunaMarkerLayer({
  spots,
  selectedFaunaId,
  scale,
}: FaunaMarkerLayerProps) {
  const px = (v: number) => v / scale
  return (
    <svg
      className="map-svg map-svg--fauna"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      {spots.map((s) => {
        const pos = faunaAtlas.get(s.id)
        if (!pos) return null
        const isSel = s.id === selectedFaunaId
        const color = FAUNA_COLORS[s.kind]
        const r = px(isSel ? 10.8 : 8.2)
        const hit = px(14)
        const iconBox = r * 1.48
        const icon = s.kind === 'land' ? MAP_HUNT_ICON : MAP_FISH_ICON
        return (
          <g
            key={s.id}
            className={`map-marker map-marker--fauna map-marker--fauna-${s.kind} ${isSel ? 'is-selected' : ''}`}
            data-fauna-spot={s.id}
            data-fauna-kind={s.kind}
            transform={`translate(${pos.u.toFixed(1)} ${pos.v.toFixed(1)})`}
          >
            <circle className="fauna-hit" data-fauna-id={s.id} r={hit} fill="transparent" />
            <circle
              r={r + px(3.6)}
              fill={color}
              fillOpacity={isSel ? 0.22 : 0.12}
              pointerEvents="none"
            />
            <circle
              r={r}
              fill={color}
              stroke={isSel ? '#ffffff' : 'rgba(8, 6, 15, 0.86)'}
              strokeWidth={px(isSel ? 2.2 : 1.15)}
              pointerEvents="none"
            />
            <g
              transform={`translate(${-iconBox / 2} ${-iconBox / 2}) scale(${iconBox / 24})`}
              pointerEvents="none"
            >
              <path d={icon} fill="#0b1220" />
            </g>
            {isSel && (
              <circle
                r={r + px(4.5)}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.8}
                strokeWidth={px(1.4)}
                pointerEvents="none"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
})

const MAP_FAV_ICON = 'M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.5l6.1-.7z'
const MAP_CLUSTER_ICON = 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z'
const CLUSTER_ZOOM = 0.2
const CLUSTER_FILL = '#8b7bff'
const MAP_IMG_SRC = `${import.meta.env.BASE_URL}mapa/leonida-mapa.webp`

interface MapCluster {
  area: string
  count: number
  u: number
  v: number
}

/** Agrupamento por região (área/bairro) no zoom afastado: um círculo com a contagem de pinos. */
const ClusterLayer = memo(function ClusterLayer({
  clusters,
  scale,
}: {
  clusters: MapCluster[]
  scale: number
}) {
  const px = (v: number) => v / scale
  return (
    <svg
      className="map-svg map-svg--clusters"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      {clusters.map((c) => {
        const r = px(11 + Math.min(15, Math.sqrt(c.count) * 1.1))
        const hit = r + px(5)
        return (
          <g
            key={c.area}
            className="map-cluster"
            data-cluster-area={c.area}
            data-cluster-count={c.count}
            transform={`translate(${c.u.toFixed(1)} ${c.v.toFixed(1)})`}
          >
            <circle className="cluster-hit" data-cluster-area={c.area} r={hit} fill="transparent" />
            <circle
              r={r}
              fill={CLUSTER_FILL}
              fillOpacity={0.94}
              stroke="rgba(8, 6, 15, 0.9)"
              strokeWidth={px(1.5)}
              pointerEvents="none"
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={px(11)}
              fontWeight="850"
              fill="#ffffff"
              pointerEvents="none"
            >
              {c.count}
            </text>
          </g>
        )
      })}
    </svg>
  )
})

interface FavPoint {
  id: string
  label: string
  sub: string
  kind: 'place' | 'randy' | 'hunt' | 'fauna'
  pos: { u: number; v: number }
}

/** Rota dos favoritos: liga os pontos na ordem em que foram favoritados e numera cada parada. */
const FavoritesRouteLayer = memo(function FavoritesRouteLayer({
  points,
  scale,
}: {
  points: FavPoint[]
  scale: number
}) {
  const px = (v: number) => v / scale
  return (
    <svg
      className="map-svg map-svg--favroute"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      focusable="false"
    >
      {points.length >= 2 && (
        <polyline
          className="fav-route__line"
          points={points.map((p) => `${p.pos.u.toFixed(1)},${p.pos.v.toFixed(1)}`).join(' ')}
          fill="none"
          stroke="#ffd166"
          strokeWidth={px(2.4)}
          strokeDasharray={`${px(9)} ${px(7)}`}
          strokeLinecap="round"
          strokeLinejoin="round"
          pointerEvents="none"
        />
      )}
      {points.map((p, i) => (
        <g
          key={p.id}
          className="fav-route__stop"
          data-fav-stop={p.id}
          transform={`translate(${p.pos.u.toFixed(1)} ${p.pos.v.toFixed(1)})`}
          pointerEvents="none"
        >
          <circle r={px(8.5)} fill="#ffd166" stroke="#201503" strokeWidth={px(1.2)} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={px(9.5)} fontWeight="850" fill="#201503">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  )
})

const MAP_THUMB_W = 440
const MAP_THUMB_H = 220

/** Miniatura do mapa (canvas) ao redor de um ponto: recorte do master já carregado no mapa. */
function MapThumb({
  u,
  v,
  color,
  label,
  crop = 640,
}: {
  u: number
  v: number
  color: string
  label: string
  crop?: number
}) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    delete c.dataset.drawn
    let cancelled = false
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (cancelled) return
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      const cw = Math.min(iw, crop)
      const ch = Math.min(ih, cw / 2)
      const sx = Math.max(0, Math.min(iw - cw, u - cw / 2))
      const sy = Math.max(0, Math.min(ih - ch, v - ch / 2))
      ctx.clearRect(0, 0, MAP_THUMB_W, MAP_THUMB_H)
      ctx.drawImage(img, sx, sy, cw, ch, 0, 0, MAP_THUMB_W, MAP_THUMB_H)
      const x = ((u - sx) / cw) * MAP_THUMB_W
      const y = ((v - sy) / ch) * MAP_THUMB_H
      const grad = ctx.createLinearGradient(0, MAP_THUMB_H - 34, 0, MAP_THUMB_H)
      grad.addColorStop(0, 'rgba(8, 6, 15, 0)')
      grad.addColorStop(1, 'rgba(8, 6, 15, 0.72)')
      ctx.fillStyle = grad
      ctx.fillRect(0, MAP_THUMB_H - 34, MAP_THUMB_W, 34)
      ctx.beginPath()
      ctx.arc(x, y, 20, 0, Math.PI * 2)
      ctx.fillStyle = `${color}55`
      ctx.fill()
      ctx.beginPath()
      ctx.arc(x, y, 11, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.lineWidth = 2.5
      ctx.strokeStyle = '#ffffff'
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, y, 3.2, 0, Math.PI * 2)
      ctx.fillStyle = '#0b1220'
      ctx.fill()
      c.dataset.drawn = '1'
    }
    img.onerror = () => {
      // sem imagem: mantém o fundo escuro do canvas
    }
    img.src = MAP_IMG_SRC
    return () => {
      cancelled = true
      img.onload = null
      img.onerror = null
    }
  }, [u, v, color, crop])
  return (
    <span className="map-thumb-wrap">
      <canvas
        ref={ref}
        className="map-thumb"
        width={MAP_THUMB_W}
        height={MAP_THUMB_H}
        role="img"
        aria-label={label}
      />
      <span className="map-thumb__cap">Local aproximado · mapa Leonida</span>
    </span>
  )
}

export function MapPage() {
  const {
    profile,
    setMapFound,
    clearMapFound,
    setRandyDone,
    setHuntDone,
    setMapFav,
    setMapNote,
  } = useProfile()
  const [initialUi] = useState<StoredMapUi>(loadStoredMapUi)
  const [view, setView] = useState<View>({ scale: initialUi.view?.scale ?? 0.3, tx: 0, ty: 0 })
  const [cat, setCat] = useState<PlaceCategory | 'all'>(initialUi.cat ?? 'all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchActive, setSearchActive] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedRandyId, setSelectedRandyId] = useState<string | null>(null)
  const [selectedHuntId, setSelectedHuntId] = useState<string | null>(null)
  const [selectedFaunaId, setSelectedFaunaId] = useState<string | null>(null)
  const [randyOnly, setRandyOnly] = useState(false)
  const [huntsOnly, setHuntsOnly] = useState(false)
  const [faunaOnly, setFaunaOnly] = useState(false)
  const [favOnly, setFavOnly] = useState(false)
  const [clusterEnabled, setClusterEnabled] = useState(false)
  const [noteDraft, setNoteDraft] = useState('')
  const [service, setService] = useState<string | null>(initialUi.service ?? null)
  const [hideFound, setHideFound] = useState(initialUi.hideFound ?? false)
  const [fullscreen, setFullscreen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 721px)').matches,
  )
  const [copiedLink, setCopiedLink] = useState(false)

  const restoreRef = useRef<{ scale: number; cu: number; cv: number } | null>(initialUi.view ?? null)
  const fullscreenRef = useRef(false)
  fullscreenRef.current = fullscreen

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef(view)
  viewRef.current = view
  const sizeRef = useRef<Size>({ w: 0, h: 0 })
  const fitRef = useRef<number>(0.3)
  const touchedRef = useRef(false)
  const movedRef = useRef(false)
  const tapRef = useRef<{ kind: 'place' | 'randy' | 'hunt' | 'fauna' | 'cluster'; id: string } | null>(null)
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

  // Ids de caças feitas (dec/legend linkados contam juntos via isHuntDone).
  const huntsDoneSet = useMemo(() => {
    const raw = profile.huntsDone ?? []
    const s = new Set(raw)
    for (const spot of HUNT_MAP_SPOTS) if (isHuntDone(raw, spot.id)) s.add(spot.id)
    return s
  }, [profile.huntsDone])
  const huntsDoneCount = useMemo(() => HUNT_MAP_SPOTS.filter((s) => huntsDoneSet.has(s.id)).length, [huntsDoneSet])

  // Fauna e peixes: espécies estudadas (catálogo de 96) e pontos com pendências.
  const faunaDoneSet = useMemo(() => new Set(profile.faunaDone ?? []), [profile.faunaDone])
  const faunaDoneCount = useMemo(() => FAUNA.filter((e) => faunaDoneSet.has(e.id)).length, [faunaDoneSet])
  const faunaPendingSpots = useMemo(
    () => FAUNA_SPOTS.filter((s) => faunaAtSpot(s.id).some((e) => !faunaDoneSet.has(e.id))).length,
    [faunaDoneSet],
  )

  // Mapa 3.0: favoritos (ordem = rota), notas pessoais e pontos resolvidos para a rota.
  const favOrder = useMemo(() => profile.mapFav ?? [], [profile.mapFav])
  const favSet = useMemo(() => new Set(favOrder), [favOrder])
  const mapNotes = useMemo(() => profile.mapNotes ?? {}, [profile.mapNotes])
  const favPoints = useMemo<FavPoint[]>(() => {
    const out: FavPoint[] = []
    for (const id of favOrder) {
      const p = placeById.get(id)
      if (p) {
        const pos = placeAtlas.get(id)
        if (pos) out.push({ id, label: p.n, sub: p.a || MAP_CAT_META[p.c].label, kind: 'place', pos })
        continue
      }
      const c = randyById[id]
      if (c) {
        const pos = randyAtlas.get(id)
        if (pos) out.push({ id, label: c.name, sub: 'Carro do Randy', kind: 'randy', pos })
        continue
      }
      const h = HUNT_SPOT_BY_ID.get(id)
      if (h) {
        const pos = huntAtlas.get(id)
        if (pos) out.push({ id, label: h.label, sub: h.kind === 'legendary' ? 'Caça lendária' : 'Target Deck', kind: 'hunt', pos })
        continue
      }
      const f = FAUNA_SPOT_BY_ID.get(id)
      if (f) {
        const pos = faunaAtlas.get(id)
        if (pos) out.push({ id, label: f.label, sub: `Fauna · ${f.kindLabel}`, kind: 'fauna', pos })
      }
    }
    return out
  }, [favOrder])
  const favPendingCount = useMemo(
    () =>
      favPoints.filter((p) => {
        if (p.kind === 'place') return !foundSet.has(p.id)
        if (p.kind === 'randy') return !randyFound.has(p.id)
        if (p.kind === 'hunt') return !huntsDoneSet.has(p.id)
        return faunaAtSpot(p.id).some((e) => !faunaDoneSet.has(e.id))
      }).length,
    [favPoints, foundSet, randyFound, huntsDoneSet, faunaDoneSet],
  )

  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const f of MAP_SERVICE_FILTERS) counts[f.id] = PLACES.filter(f.match).length
    return counts
  }, [])

  const basePlaces = useMemo(() => {
    let list = cat === 'all' ? PLACES : PLACES.filter((p) => p.c === cat)
    if (service) {
      const f = MAP_SERVICE_FILTERS.find((x) => x.id === service)
      if (f) list = list.filter(f.match)
    }
    return list
  }, [cat, service])

  const visiblePlaces = useMemo(() => {
    if (randyOnly || huntsOnly || faunaOnly) return []
    if (favOnly) {
      const favPlaces = PLACES.filter((p) => favSet.has(p.id))
      return hideFound ? favPlaces.filter((p) => !foundSet.has(p.id) || p.id === selectedId) : favPlaces
    }
    return hideFound ? basePlaces.filter((p) => !foundSet.has(p.id) || p.id === selectedId) : basePlaces
  }, [basePlaces, randyOnly, huntsOnly, faunaOnly, favOnly, favSet, hideFound, foundSet, selectedId])

  // Carros do Randy visíveis: "só não encontrados/entregues" esconde os já entregues
  // (mantendo o selecionado para o balão continuar ancorado).
  const visibleRandy = useMemo(() => {
    if (huntsOnly || faunaOnly) return []
    if (favOnly) {
      const favCars = RANDY_CARS.filter((c) => favSet.has(c.id))
      return hideFound ? favCars.filter((c) => !randyFound.has(c.id) || c.id === selectedRandyId) : favCars
    }
    if (!hideFound) return RANDY_CARS
    return RANDY_CARS.filter((c) => !randyFound.has(c.id) || c.id === selectedRandyId)
  }, [huntsOnly, faunaOnly, favOnly, favSet, hideFound, randyFound, selectedRandyId])

  // Caças do Bret visíveis no modo "Caças do Bret" (15 Target Decks + 8 lendários extras)
  // ou, no modo Favoritos, só as caças favoritadas.
  const visibleHunts = useMemo(() => {
    if (favOnly) {
      const favSpots = HUNT_MAP_SPOTS.filter((s) => favSet.has(s.id))
      return hideFound ? favSpots.filter((s) => !huntsDoneSet.has(s.id) || s.id === selectedHuntId) : favSpots
    }
    if (!huntsOnly) return []
    if (!hideFound) return HUNT_MAP_SPOTS
    return HUNT_MAP_SPOTS.filter((s) => !huntsDoneSet.has(s.id) || s.id === selectedHuntId)
  }, [huntsOnly, favOnly, favSet, hideFound, huntsDoneSet, selectedHuntId])

  // Pontos de fauna e pesca visíveis no modo "Fauna e peixes" (30 pontos aproximados)
  // ou, no modo Favoritos, só os pontos favoritados.
  const visibleFauna = useMemo(() => {
    if (favOnly) {
      const favSpots = FAUNA_SPOTS.filter((s) => favSet.has(s.id))
      return hideFound
        ? favSpots.filter(
            (s) => s.id === selectedFaunaId || faunaAtSpot(s.id).some((e) => !faunaDoneSet.has(e.id)),
          )
        : favSpots
    }
    if (!faunaOnly) return []
    if (!hideFound) return FAUNA_SPOTS
    return FAUNA_SPOTS.filter(
      (s) => s.id === selectedFaunaId || faunaAtSpot(s.id).some((e) => !faunaDoneSet.has(e.id)),
    )
  }, [faunaOnly, favOnly, favSet, hideFound, faunaDoneSet, selectedFaunaId])

  // Agrupamento por região (Mapa 3.0): só no zoom afastado e nos modos "Todos".
  const clusters = useMemo<MapCluster[]>(() => {
    const m = new Map<string, { count: number; su: number; sv: number }>()
    for (const p of visiblePlaces) {
      const pos = placeAtlas.get(p.id)
      if (!pos) continue
      const key = p.a || 'Leonida'
      const cur = m.get(key) ?? { count: 0, su: 0, sv: 0 }
      cur.count += 1
      cur.su += pos.u
      cur.sv += pos.v
      m.set(key, cur)
    }
    return [...m.entries()]
      .map(([area, c]) => ({ area, count: c.count, u: c.su / c.count, v: c.sv / c.count }))
      .sort((a, b) => b.count - a.count || a.area.localeCompare(b.area, 'pt-BR'))
  }, [visiblePlaces])
  const clustersRef = useRef<MapCluster[]>(clusters)
  clustersRef.current = clusters
  const clustered =
    clusterEnabled &&
    view.scale < CLUSTER_ZOOM &&
    visiblePlaces.length > 1 &&
    !randyOnly &&
    !huntsOnly &&
    !faunaOnly &&
    !favOnly

  const activeService = service ? (MAP_SERVICE_FILTERS.find((f) => f.id === service) ?? null) : null
  const serviceLabel = activeService?.label ?? null
  const catLabel = cat !== 'all' ? MAP_CAT_META[cat].label : null
  const hintText = favOnly
    ? `${favPoints.length} favoritos${favPoints.length >= 2 ? ' · rota numerada' : ''}${hideFound ? ' · só pendentes' : ''}`
    : faunaOnly
      ? `${visibleFauna.length} pontos de fauna${hideFound ? ' · só com pendentes' : ''}`
      : huntsOnly
        ? `${visibleHunts.length} caças do Bret${hideFound ? ' · só não caçadas' : ''}`
        : randyOnly
          ? `${visibleRandy.length} carros do Randy${hideFound ? ' · só não entregues' : ''}`
          : `${visiblePlaces.length} pontos${catLabel ? ` · ${catLabel}` : ''}${serviceLabel ? ` · ${serviceLabel}` : ''}${
              hideFound ? ' · só não encontrados' : ''
            } + ${visibleRandy.length} carros do Randy`
  const visibleFavTotal =
    visiblePlaces.length + visibleRandy.length + visibleHunts.length + visibleFauna.length
  // Ícones dentro dos pinos: sempre com filtro ativo/lista pequena; no modo "Todos" só a partir do zoom.
  const showPlaceIcons = visiblePlaces.length <= ICON_MAX_PLACES || view.scale >= ICON_ZOOM
  const showRandyIcons = randyOnly || favOnly || view.scale >= RANDY_ICON_ZOOM

  useEffect(() => {
    setCopiedLink(false)
  }, [selectedId, selectedRandyId, selectedHuntId, selectedFaunaId])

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
      const saved = restoreRef.current
      if (saved) {
        // Restaura a câmera da última visita à aba Mapa (centro em coordenadas do atlas).
        restoreRef.current = null
        const scale = Math.max(fit.scale, Math.min(MAX_SCALE, saved.scale))
        const nv = clampView({ scale, tx: w / 2 - saved.cu * scale, ty: h / 2 - saved.cv * scale }, w, h, fit.scale)
        touchedRef.current = true
        setView(nv)
        return
      }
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

  // Lembra filtros e câmera do mapa nesta aba/sessão (sessionStorage): sair para outra aba
  // do guia e voltar reabre o mapa do jeito que estava.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const { w, h } = sizeRef.current
      if (w < 10 || h < 10) return
      const v = viewRef.current
      const payload: StoredMapUi = {
        cat,
        service,
        hideFound,
        view: { scale: v.scale, cu: (w / 2 - v.tx) / v.scale, cv: (h / 2 - v.ty) / v.scale },
      }
      try {
        window.sessionStorage.setItem(MAP_UI_KEY, JSON.stringify(payload))
      } catch {
        // sem sessionStorage (modo privado antigo): só não persiste a câmera
      }
    }, 180)
    return () => window.clearTimeout(t)
  }, [view, cat, service, hideFound])

  // Tela cheia do mapa: trava o scroll da página e fecha com Esc.
  useEffect(() => {
    if (!fullscreen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [fullscreen])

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
    if (target && target.closest && target.closest('.map-ctrl, .map-popup, .map-empty')) return
    const el = e.currentTarget
    rectRef.current = el.getBoundingClientRect()
    // O toque num marcador é resolvido no pointerup (com captura de ponteiro o evento
    // "click" teria como alvo o viewport, não o marcador). Guardamos qual marcador foi
    // pressionado e só selecionamos se o dedo/mouse não tiver arrastado.
    let tap: { kind: 'place' | 'randy' | 'hunt' | 'fauna' | 'cluster'; id: string } | null = null
    const markEl =
      target && target.closest
        ? target.closest('.randy-hit') ||
          target.closest('.map-hit') ||
          target.closest('.hunt-hit') ||
          target.closest('.fauna-hit') ||
          target.closest('.cluster-hit')
        : null
    if (markEl) {
      const rid = markEl.getAttribute('data-randy-id')
      const pid = markEl.getAttribute('data-place-id')
      const hid = markEl.getAttribute('data-hunt-id')
      const fid = markEl.getAttribute('data-fauna-id')
      const cid = markEl.getAttribute('data-cluster-area')
      if (rid) tap = { kind: 'randy', id: rid }
      else if (pid) tap = { kind: 'place', id: pid }
      else if (hid) tap = { kind: 'hunt', id: hid }
      else if (fid) tap = { kind: 'fauna', id: fid }
      else if (cid) tap = { kind: 'cluster', id: cid }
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
    restoreRef.current = null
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
      setSelectedHuntId(null)
      setSelectedFaunaId(null)
      centerOnPos(placeAtlas.get(p.id), reveal)
    },
    [centerOnPos],
  )

  const selectRandy = useCallback(
    (id: string, reveal = false) => {
      if (!randyById[id]) return
      setSelectedRandyId(id)
      setSelectedId(null)
      setSelectedHuntId(null)
      setSelectedFaunaId(null)
      centerOnPos(randyAtlas.get(id), reveal)
    },
    [centerOnPos],
  )

  const selectHunt = useCallback(
    (id: string, reveal = false) => {
      if (!HUNT_SPOT_BY_ID.has(id)) return
      setSelectedHuntId(id)
      setSelectedId(null)
      setSelectedRandyId(null)
      setSelectedFaunaId(null)
      centerOnPos(huntAtlas.get(id), reveal)
    },
    [centerOnPos],
  )

  const selectFauna = useCallback(
    (id: string, reveal = false) => {
      if (!FAUNA_SPOT_BY_ID.has(id)) return
      setSelectedFaunaId(id)
      setSelectedId(null)
      setSelectedRandyId(null)
      setSelectedHuntId(null)
      centerOnPos(faunaAtlas.get(id), reveal)
    },
    [centerOnPos],
  )

  const selectFavPoint = useCallback(
    (p: FavPoint) => {
      if (p.kind === 'place') {
        const pl = placeById.get(p.id)
        if (pl) selectAndCenter(pl)
      } else if (p.kind === 'randy') {
        selectRandy(p.id)
      } else if (p.kind === 'hunt') {
        selectHunt(p.id)
      } else {
        selectFauna(p.id)
      }
    },
    [selectAndCenter, selectRandy, selectHunt, selectFauna],
  )

  const focusCluster = useCallback(
    (area: string) => {
      const c = clustersRef.current.find((x) => x.area === area)
      if (!c) return
      setSelectedId(null)
      setSelectedRandyId(null)
      setSelectedHuntId(null)
      setSelectedFaunaId(null)
      centerOnPos({ u: c.u, v: c.v })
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
        } else if (tap.kind === 'fauna') {
          selectFauna(tap.id)
        } else if (tap.kind === 'hunt') {
          selectHunt(tap.id)
        } else if (tap.kind === 'cluster') {
          // Tocar num grupo de região aproxima (zoom acima do limiar de agrupamento) e abre os pinos.
          setFavOnly(false)
          focusCluster(tap.id)
        } else {
          const p = placeById.get(tap.id)
          if (p) selectAndCenter(p)
        }
      }
    }
  }

  // Links diretos: #/mapa?pin=randy-thrax (carro do Randy), #/mapa?place=L16 (lugar),
  // #/mapa?randy=1 (só Randy), #/mapa?hunt=deck-1|leg-buck (caça do Bret) e
  // #/mapa?cacas=1 (só as 23 caças do Bret). Reage a mudanças de hash com o mapa aberto.
  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash
      const decode = (v: string) => {
        try {
          return decodeURIComponent(v)
        } catch {
          return v
        }
      }
      // #/mapa?fav=1 (só favoritos + rota numerada).
      if (/[?&]fav=1/.test(h)) {
        setFavOnly(true)
        setFaunaOnly(false)
        setHuntsOnly(false)
        setRandyOnly(false)
        setService(null)
        setCat('all')
        setSelectedId(null)
        setSelectedRandyId(null)
        setSelectedHuntId(null)
        setSelectedFaunaId(null)
        fitToScreen()
        return
      }
      // #/mapa?fauna=1 (todos os pontos de fauna) e #/mapa?fauna=<spot> (um ponto).
      const faunaMatch = /[?&]fauna=([^&]+)/.exec(h)
      const faunaVal = faunaMatch ? decode(faunaMatch[1]) : null
      if (faunaVal) {
        setFavOnly(false)
        setHuntsOnly(false)
        setRandyOnly(false)
        setService(null)
        setCat('all')
        if (faunaVal === '1') {
          setFaunaOnly(true)
          setSelectedId(null)
          setSelectedRandyId(null)
          setSelectedHuntId(null)
          setSelectedFaunaId(null)
          fitToScreen()
          return
        }
        if (FAUNA_SPOT_BY_ID.has(faunaVal)) {
          setFaunaOnly(true)
          selectFauna(faunaVal, true)
          return
        }
      }
      const huntMatch = /[?&]hunt=([^&]+)/.exec(h)
      const huntId = huntMatch ? decode(huntMatch[1]) : null
      if (huntId && HUNT_SPOT_BY_ID.has(huntId)) {
        setFavOnly(false)
        setFaunaOnly(false)
        setHuntsOnly(true)
        setRandyOnly(false)
        setService(null)
        selectHunt(huntId, true)
        return
      }
      if (/[?&]cacas=1/.test(h)) {
        setFavOnly(false)
        setFaunaOnly(false)
        setHuntsOnly(true)
        setRandyOnly(false)
        setService(null)
        setSelectedId(null)
        setSelectedRandyId(null)
        setSelectedHuntId(null)
        fitToScreen()
        return
      }
      const pinMatch = /[?&]pin=([^&]+)/.exec(h)
      const pin = pinMatch ? decode(pinMatch[1]) : null
      if (pin && randyById[pin]) {
        setFavOnly(false)
        setFaunaOnly(false)
        setHuntsOnly(false)
        selectRandy(pin, true)
        return
      }
      const placeMatch = /[?&]place=([^&]+)/.exec(h)
      const placeId = placeMatch ? decode(placeMatch[1]) : null
      const place = placeId ? placeById.get(placeId) : null
      if (place) {
        setFavOnly(false)
        setFaunaOnly(false)
        setHuntsOnly(false)
        setRandyOnly(false)
        setService(null)
        setCat((prev) => (prev !== 'all' && place.c !== prev ? 'all' : prev))
        selectAndCenter(place, true)
        return
      }
      if (/[?&]randy=1/.test(h)) {
        setFavOnly(false)
        setFaunaOnly(false)
        setHuntsOnly(false)
        setRandyOnly(true)
        setService(null)
        return
      }
      setFavOnly(false)
      setFaunaOnly(false)
      setSelectedFaunaId(null)
      setRandyOnly(false)
      setHuntsOnly(false)
      setSelectedHuntId(null)
      // Link “Mapa” comum (sem filtro na URL): sai dos modos “só Randy”/“só caças” e mantém
      // categoria/serviço/pendentes e a câmera lembrados da sessão (câmera restaurada no fit).
    }
    // Na montagem, espera o layout/ResizeObserver para ter o tamanho do viewport.
    const t = window.setTimeout(applyHash, 350)
    window.addEventListener('hashchange', applyHash)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('hashchange', applyHash)
    }
  }, [selectAndCenter, selectRandy, selectHunt, selectFauna, fitToScreen])

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const { w, h } = sizeRef.current
    const minScale = fitRef.current
    const step = 70
    if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      zoomBy(ZOOM_STEP)
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault()
      zoomBy(1 / ZOOM_STEP)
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

  const suggestions = useMemo<MapSuggestion[]>(() => {
    const qn = normalize(query.trim())
    if (qn.length < 2) return []
    const out: MapSuggestion[] = []
    for (const p of PLACES) {
      if (out.length >= 14) break
      if (haystack(p).includes(qn)) out.push({ kind: 'place', place: p })
    }
    for (const c of RANDY_CARS) {
      if (out.length >= 14) break
      const hay = normalize([c.name, c.official, 'randy', 'carro do randy'].join(' '))
      if (hay.includes(qn)) out.push({ kind: 'randy', car: c })
    }
    for (const s of HUNT_MAP_SPOTS) {
      if (out.length >= 14) break
      const hay = normalize([s.label, s.sub, s.region, s.where, 'caca', 'caca lendaria', 'target deck', 'bret'].join(' '))
      if (hay.includes(qn)) out.push({ kind: 'hunt', spot: s })
    }
    for (const s of FAUNA_SPOTS) {
      if (out.length >= 14) break
      const entries = faunaAtSpot(s.id)
      const hay = normalize(
        [
          s.label,
          s.sub,
          s.where,
          'fauna',
          'peixe',
          'peixes',
          s.kind === 'land' ? 'terra animal' : s.kind === 'fresh' ? 'agua doce rio lago' : 'mar salgada',
          ...entries.flatMap((e) => [e.name, e.en]),
        ].join(' '),
      )
      if (hay.includes(qn)) out.push({ kind: 'fauna', spot: s })
    }
    return out
  }, [query])

  const chooseSuggestion = (s: MapSuggestion) => {
    setSearchOpen(false)
    setQuery('')
    setSearchActive(0)
    setFavOnly(false)
    if (s.kind === 'fauna') {
      setFaunaOnly(true)
      setHuntsOnly(false)
      setRandyOnly(false)
      setService(null)
      setSelectedId(null)
      setSelectedRandyId(null)
      setSelectedHuntId(null)
      selectFauna(s.spot.id, true)
      return
    }
    setFaunaOnly(false)
    if (s.kind === 'hunt') {
      setHuntsOnly(true)
      setRandyOnly(false)
      setService(null)
      setSelectedId(null)
      setSelectedRandyId(null)
      selectHunt(s.spot.id, true)
      return
    }
    if (s.kind === 'randy') {
      setHuntsOnly(false)
      selectRandy(s.car.id, true)
      return
    }
    const p = s.place
    setHuntsOnly(false)
    if (randyOnly) setRandyOnly(false)
    if (service) {
      const f = MAP_SERVICE_FILTERS.find((x) => x.id === service)
      if (!f || !f.match(p)) setService(null)
    }
    if (cat !== 'all' && p.c !== cat) setCat('all')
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
  // Ícone/cor do lugar selecionado: serviço ativo > serviço do lugar > categoria (mesmo do pino).
  const selectedVisual = selected ? placeVisual(selected, activeService) : null
  const selectedServiceLabel =
    selectedVisual?.service ? (MAP_SERVICE_FILTERS.find((f) => f.id === selectedVisual.service)?.label ?? null) : null
  const selectedPos = selected ? placeAtlas.get(selected.id) : null
  const selectedFound = selected ? foundSet.has(selected.id) : false
  const selectedRandy: RandyCar | null = selectedRandyId ? (randyById[selectedRandyId] ?? null) : null
  const selectedRandyPos = selectedRandy ? randyAtlas.get(selectedRandy.id) : null
  const selectedRandyFound = selectedRandy ? randyFound.has(selectedRandy.id) : false
  const selectedHunt: HuntMapSpot | null = selectedHuntId ? (HUNT_SPOT_BY_ID.get(selectedHuntId) ?? null) : null
  const selectedHuntPos = selectedHunt ? huntAtlas.get(selectedHunt.id) : null
  const selectedHuntDone = selectedHunt ? huntsDoneSet.has(selectedHunt.id) : false
  const selectedFauna: FaunaMapSpot | null = selectedFaunaId ? (FAUNA_SPOT_BY_ID.get(selectedFaunaId) ?? null) : null
  const selectedFaunaPos = selectedFauna ? faunaAtlas.get(selectedFauna.id) : null
  const selectedFaunaEntries = selectedFauna ? faunaAtSpot(selectedFauna.id) : []
  const selectedHuntMini = selectedHunt ? selectedHunt.deckId ?? selectedHunt.legendId ?? selectedHunt.id : null
  const selectedFaunaDone = selectedFaunaEntries.filter((e) => faunaDoneSet.has(e.id)).length

  // Item selecionado (qualquer tipo): favorito, rota e nota pessoal (Mapa 3.0).
  const currentEntityId = selected?.id ?? selectedRandy?.id ?? selectedHunt?.id ?? selectedFauna?.id ?? null
  const currentEntityLabel = selected?.n ?? selectedRandy?.name ?? selectedHunt?.label ?? selectedFauna?.label ?? ''
  const currentIsFav = currentEntityId ? favSet.has(currentEntityId) : false
  const currentNote = currentEntityId ? (mapNotes[currentEntityId] ?? '') : ''
  useEffect(() => {
    setNoteDraft(currentNote)
  }, [currentEntityId, currentNote])

  const quickPicks = MAP_QUICK_PICKS.map((qp) => ({ ...qp, place: placeById.get(qp.id) })).filter(
    (qp): qp is { id: string; label: string; place: Place } => !!qp.place,
  )

  const scrollToDetail = useCallback(() => {
    if (fullscreenRef.current) {
      setFullscreen(false)
      window.setTimeout(() => {
        document.querySelector('.map-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }, 140)
      return
    }
    document.querySelector('.map-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [])

  // Balão ancorado no pino selecionado (acompanha pan/zoom; reposiciona para baixo se faltar espaço no topo).
  const popupAnchor = selected
    ? selectedPos
    : selectedRandy
      ? selectedRandyPos
      : selectedHunt
        ? selectedHuntPos
        : selectedFauna
          ? selectedFaunaPos
          : null
  const popup = (() => {
    if (!popupAnchor) return null
    const { w, h } = sizeRef.current
    if (w < 40 || h < 40) return null
    const x = view.tx + popupAnchor.u * view.scale
    const y = view.ty + popupAnchor.v * view.scale
    if (x < -8 || x > w + 8 || y < -8 || y > h + 8) return null
    const width = Math.min(252, w - 16)
    const left = Math.max(width / 2 + 8, Math.min(w - width / 2 - 8, x))
    const below = y < 175
    const arrowX = Math.max(16, Math.min(width - 16, x - (left - width / 2)))
    return {
      below,
      style: {
        left: `${left}px`,
        top: `${below ? y + 13 : y - 13}px`,
        width: `${width}px`,
        '--arrow-x': `${arrowX}px`,
      } as CSSProperties,
    }
  })()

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
        <details className="map-help" open={helpOpen} onToggle={(e) => setHelpOpen(e.currentTarget.open)}>
          <summary>
            <span className="map-help__title">Como usar o mapa</span>
            <span className="map-help__hint">arraste · +/− zoom · toque no pino para o balão</span>
          </summary>
          <p className="small muted">
            Explore Leonida: arraste para mover, use a roda do mouse, os botões <strong>+ / −</strong> ou o gesto de pinça
            para dar zoom. Toque em um ponto para abrir o <strong>balão</strong> com o que é o pino e marcar como
            encontrado. Aproxime o zoom — ou filtre por categoria/serviço — para os pinos mostrarem o{' '}
            <strong>ícone</strong> da categoria ou do serviço (cama = hotel, carrinho = loja, chave = oficina, mira =
            Ammu-Nation, cartão = banco, P = garagem, escudo = polícia, cruz = hospital, etiqueta = receptador…). Cada
            serviço tem <strong>ícone e cor próprios</strong>, iguais aos dos chips de Serviços, para identificar o pino
            de longe; no mapa inteiro eles ficam como pontos coloridos. Dá para combinar <strong>categoria + serviço</strong>,
            esconder os já encontrados e buscar pelo nome (lugares, carros do Randy, caças ou pontos de fauna) — toque em um
            resultado para ir até ele. Use <strong>Copiar link</strong> para compartilhar um lugar. Os{' '}
            <strong>losangos dourados</strong> são os{' '}
            {RANDY_CARS.length} carros do Randy — toque neles para ver o balão e abrir as dicas de roubo. O chip{' '}
            <strong>Caças do Bret</strong> mostra as {HUNT_MAP_SPOTS.length} zonas de caça (15 Target Decks + 8 lendários
            extras), cada uma com um <strong>círculo tracejado</strong> da área aproximada de busca, dica de arma e link
            para a ficha completa. O chip <strong>Fauna e peixes</strong> mostra os {FAUNA_SPOTS.length} pontos aproximados
            de estudo (terra, água doce e mar), com as espécies de cada um e link para a aba Fauna. O chip{' '}
            <strong>★ Favoritos</strong> mostra seus favoritos e liga a <strong>rota numerada</strong> na ordem em que
            foram favoritados; nos detalhes de cada lugar, carro, caça ou ponto de fauna há <strong>miniatura do mapa</strong>{' '}
            (e foto do carro, nos carros do Randy), botão <strong>☆ Favoritar</strong> e <strong>notas pessoais</strong>. O
            chip <strong>🧩 Agrupar por região</strong> junta os pinos por bairro/área no zoom afastado — toque num grupo para
            aproximar. O botão de <strong>tela cheia</strong> (⛶) amplia o mapa
            no celular; seus filtros e a posição ficam lembrados ao voltar para esta aba.
          </p>
        </details>

        <div className="map-search">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const chosen = suggestions[Math.min(searchActive, suggestions.length - 1)] ?? suggestions[0]
              if (chosen) chooseSuggestion(chosen)
            }}
            role="search"
          >
            <input
              className="search"
              type="search"
              role="combobox"
              placeholder="Buscar no mapa: lugar, área, serviço ou carro do Randy…"
              aria-label="Buscar lugar ou carro do Randy no mapa"
              aria-expanded={searchOpen && query.trim().length >= 2 && suggestions.length > 0}
              aria-controls="mapa-sugestoes"
              aria-autocomplete="list"
              aria-activedescendant={
                suggestions.length ? `mapa-sug-${Math.min(searchActive, suggestions.length - 1)}` : undefined
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSearchActive(0)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => window.setTimeout(() => setSearchOpen(false), 150)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  setSearchOpen(false)
                  return
                }
                if (!suggestions.length) return
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setSearchActive((i) => (i + 1) % suggestions.length)
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setSearchActive((i) => (i - 1 + suggestions.length) % suggestions.length)
                }
              }}
              autoComplete="off"
              spellCheck={false}
            />
          </form>
          {searchOpen && query.trim().length >= 2 && (
            <ul className="suggest" id="mapa-sugestoes" role="listbox" aria-label="Sugestões de lugares, carros do Randy, caças e fauna">
              {suggestions.length === 0 ? (
                <li className="suggest__empty small muted">
                  Nenhum lugar, carro do Randy, caça ou ponto de fauna encontrado para “{query.trim()}”.
                </li>
              ) : (
                suggestions.map((s, i) => (
                  <li
                    key={
                      s.kind === 'place'
                        ? s.place.id
                        : s.kind === 'randy'
                          ? s.car.id
                          : s.kind === 'hunt'
                            ? `hunt-${s.spot.id}`
                            : `fauna-${s.spot.id}`
                    }
                    role="presentation"
                  >
                    {s.kind === 'place' ? (
                      <button
                        type="button"
                        id={`mapa-sug-${i}`}
                        className={`suggest__item ${i === Math.min(searchActive, suggestions.length - 1) ? 'is-active' : ''}`}
                        role="option"
                        aria-selected={i === Math.min(searchActive, suggestions.length - 1)}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseMove={() => setSearchActive(i)}
                        onClick={() => chooseSuggestion(s)}
                      >
                        <span
                          className="chip-ico"
                          style={{ background: placeVisual(s.place).color }}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 24 24" focusable="false">
                            <path d={placeVisual(s.place).icon} fill="currentColor" />
                          </svg>
                        </span>
                        <span className="suggest__txt">
                          <strong>{s.place.n}</strong>
                          <span>
                            {[s.place.a, s.place.l].filter(Boolean).join(' · ')} · {MAP_CAT_META[s.place.c].label}
                            {placeVisual(s.place).service
                              ? ` · ${MAP_SERVICE_FILTERS.find((f) => f.id === placeVisual(s.place).service)?.label ?? ''}`
                              : ''}
                          </span>
                        </span>
                      </button>
                    ) : s.kind === 'randy' ? (
                      <button
                        type="button"
                        id={`mapa-sug-${i}`}
                        className={`suggest__item ${i === Math.min(searchActive, suggestions.length - 1) ? 'is-active' : ''}`}
                        role="option"
                        aria-selected={i === Math.min(searchActive, suggestions.length - 1)}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseMove={() => setSearchActive(i)}
                        onClick={() => chooseSuggestion(s)}
                      >
                        <span className="chip-ico chip-ico--randy" aria-hidden="true">
                          <svg viewBox="0 0 24 24" focusable="false">
                            <path d={MAP_CAR_ICON} fill="currentColor" />
                          </svg>
                        </span>
                        <span className="suggest__txt">
                          <strong>{s.car.name}</strong>
                          <span>
                            Carro do Randy · {randyKindLabel[s.car.kind]} · {s.car.reward}
                          </span>
                        </span>
                      </button>
                    ) : s.kind === 'hunt' ? (
                      <button
                        type="button"
                        id={`mapa-sug-${i}`}
                        className={`suggest__item ${i === Math.min(searchActive, suggestions.length - 1) ? 'is-active' : ''}`}
                        role="option"
                        aria-selected={i === Math.min(searchActive, suggestions.length - 1)}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseMove={() => setSearchActive(i)}
                        onClick={() => chooseSuggestion(s)}
                      >
                        <span
                          className="chip-ico"
                          style={{ background: HUNT_COLORS[s.spot.kind] }}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 24 24" focusable="false">
                            <path d={MAP_HUNT_ICON} fill="currentColor" />
                          </svg>
                        </span>
                        <span className="suggest__txt">
                          <strong>{s.spot.label}</strong>
                          <span>
                            Caça do Bret · {s.spot.region} · {s.spot.weaponName}
                          </span>
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        id={`mapa-sug-${i}`}
                        className={`suggest__item ${i === Math.min(searchActive, suggestions.length - 1) ? 'is-active' : ''}`}
                        role="option"
                        aria-selected={i === Math.min(searchActive, suggestions.length - 1)}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseMove={() => setSearchActive(i)}
                        onClick={() => chooseSuggestion(s)}
                      >
                        <span
                          className="chip-ico"
                          style={{ background: FAUNA_COLORS[s.spot.kind] }}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 24 24" focusable="false">
                            <path d={s.spot.kind === 'land' ? MAP_HUNT_ICON : MAP_FISH_ICON} fill="currentColor" />
                          </svg>
                        </span>
                        <span className="suggest__txt">
                          <strong>{s.spot.label}</strong>
                          <span>
                            Fauna · {s.spot.kindLabel} ·{' '}
                            {faunaAtSpot(s.spot.id)
                              .slice(0, 3)
                              .map((e) => e.name)
                              .join(', ')}
                            {faunaAtSpot(s.spot.id).length > 3 ? '…' : ''}
                          </span>
                        </span>
                      </button>
                    )}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        <div className="chips chips--scroll" style={{ marginTop: 10 }} role="group" aria-label="Filtrar lugares por categoria">
          <button
            type="button"
            className={`chip chip--btn ${cat === 'all' && !randyOnly && !huntsOnly && !faunaOnly && !favOnly && !service ? 'is-active' : ''}`}
            onClick={() => {
              setCat('all')
              setRandyOnly(false)
              setHuntsOnly(false)
              setFaunaOnly(false)
              setFavOnly(false)
              setSelectedFaunaId(null)
              setService(null)
            }}
            aria-pressed={cat === 'all' && !randyOnly && !huntsOnly && !faunaOnly && !favOnly && !service}
          >
            <span className="chip-ico chip-ico--all" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_ALL_ICON} fill="currentColor" />
              </svg>
            </span>
            Todos ({PLACES.length})
          </button>
          <button
            type="button"
            className={`chip chip--btn randy-chip ${randyOnly ? 'is-active' : ''}`}
            onClick={() => {
              setRandyOnly(true)
              setHuntsOnly(false)
              setFaunaOnly(false)
              setFavOnly(false)
              setCat('all')
              setService(null)
              setSelectedId(null)
              setSelectedHuntId(null)
              setSelectedFaunaId(null)
            }}
            aria-pressed={randyOnly}
          >
            <span className="chip-ico chip-ico--randy" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_CAR_ICON} fill="currentColor" />
              </svg>
            </span>
            Carros do Randy ({RANDY_CARS.length})
          </button>
          {MAP_CAT_ORDER.map((c) => (
            <button
              type="button"
              key={c}
              className={`chip chip--btn ${!randyOnly && !huntsOnly && !faunaOnly && !favOnly && cat === c ? 'is-active' : ''}`}
              onClick={() => {
                setRandyOnly(false)
                setHuntsOnly(false)
                setFaunaOnly(false)
                setFavOnly(false)
                setSelectedFaunaId(null)
                setCat(c)
              }}
              aria-pressed={!randyOnly && !huntsOnly && !faunaOnly && !favOnly && cat === c}
            >
              <span className="chip-ico" style={{ background: MAP_CAT_META[c].color }} aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d={MAP_CAT_ICONS[c]} fill="currentColor" />
                </svg>
              </span>
              {MAP_CAT_META[c].label} ({catCounts[c] ?? 0})
            </button>
          ))}
        </div>

        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Caças do Bret no mapa">
          <button
            type="button"
            className={`chip chip--btn hunt-chip ${huntsOnly ? 'is-active' : ''}`}
            onClick={() => {
              setHuntsOnly((v) => !v)
              setRandyOnly(false)
              setFaunaOnly(false)
              setFavOnly(false)
              setCat('all')
              setService(null)
              setSelectedId(null)
              setSelectedRandyId(null)
              setSelectedHuntId(null)
              setSelectedFaunaId(null)
            }}
            aria-pressed={huntsOnly}
            title="Mostra no mapa as 23 zonas de caça do Bret: 15 Target Decks + 8 lendários extras"
          >
            <span className="chip-ico chip-ico--hunt" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_HUNT_ICON} fill="currentColor" />
              </svg>
            </span>
            Caças do Bret ({HUNT_MAP_SPOTS.length})
          </button>
          <span className="small muted" style={{ alignSelf: 'center' }}>
            {huntsDoneCount} de {HUNT_MAP_SPOTS.length} já caçadas · toque num pino para a ficha
          </span>
        </div>

        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Fauna, favoritos e agrupamento no mapa">
          <button
            type="button"
            className={`chip chip--btn fauna-chip ${faunaOnly ? 'is-active' : ''}`}
            onClick={() => {
              setFaunaOnly((v) => !v)
              setHuntsOnly(false)
              setRandyOnly(false)
              setFavOnly(false)
              setCat('all')
              setService(null)
              setSelectedId(null)
              setSelectedRandyId(null)
              setSelectedHuntId(null)
              setSelectedFaunaId(null)
            }}
            aria-pressed={faunaOnly}
            title="Mostra no mapa os 30 pontos aproximados de fauna e pesca: terra (animais), água doce e mar"
          >
            <span className="chip-ico chip-ico--fauna" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_FISH_ICON} fill="currentColor" />
              </svg>
            </span>
            Fauna e peixes ({FAUNA_SPOTS.length})
          </button>
          <button
            type="button"
            className={`chip chip--btn fav-chip ${favOnly ? 'is-active' : ''}`}
            onClick={() => {
              setFavOnly((v) => !v)
              setHuntsOnly(false)
              setRandyOnly(false)
              setFaunaOnly(false)
              setCat('all')
              setService(null)
              setSelectedId(null)
              setSelectedRandyId(null)
              setSelectedHuntId(null)
              setSelectedFaunaId(null)
            }}
            aria-pressed={favOnly}
            title="Mostra só os seus favoritos e liga a rota numerada na ordem em que foram favoritados"
          >
            <span className="chip-ico chip-ico--fav" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_FAV_ICON} fill="currentColor" />
              </svg>
            </span>
            Favoritos ({favPoints.length})
          </button>
          <button
            type="button"
            className={`chip chip--btn cluster-chip ${clusterEnabled ? 'is-active' : ''}`}
            onClick={() => {
              const next = !clusterEnabled
              setClusterEnabled(next)
              // Ao ligar estando com zoom aproximado, volta ao mapa inteiro para os grupos aparecerem na hora.
              if (next && view.scale >= CLUSTER_ZOOM) fitToScreen()
            }}
            aria-pressed={clusterEnabled}
            title="No zoom afastado, agrupa os pinos por região (bairro/área); toque num grupo para aproximar"
          >
            <span className="chip-ico chip-ico--cluster" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_CLUSTER_ICON} fill="currentColor" />
              </svg>
            </span>
            Agrupar por região
          </button>
          <span className="small muted" style={{ alignSelf: 'center' }}>
            {faunaDoneCount} de {FAUNA_COUNTS.total} espécies estudadas
            {favOnly
              ? favPoints.length >= 2
                ? ` · rota com ${favPoints.length} paradas`
                : ' · favorite nos detalhes para montar a rota'
              : clusterEnabled
                ? ' · agrupa no zoom afastado'
                : ' · favorite e anote nos detalhes'}
          </span>
        </div>

        <div className="chips" style={{ marginTop: 8 }} role="group" aria-label="Mostrar só pendentes">
          <button
            type="button"
            className={`chip chip--btn map-hide-chip ${hideFound ? 'is-active' : ''}`}
            onClick={() => setHideFound((v) => !v)}
            aria-pressed={hideFound}
            title={
              favOnly
                ? 'Esconde os favoritos já concluídos (lugares encontrados, carros entregues, caças feitas e pontos sem pendências)'
                : faunaOnly
                  ? 'Esconde os pontos de fauna cujas espécies já foram todas estudadas'
                  : huntsOnly
                    ? 'Esconde as caças do Bret já marcadas como feitas'
                    : randyOnly
                      ? 'Esconde os carros do Randy já entregues'
                      : 'Esconde os lugares já marcados como encontrados (e os carros do Randy já entregues)'
            }
          >
            <span className="chip-ico chip-ico--all" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_HIDE_ICON} fill="currentColor" />
              </svg>
            </span>
            {favOnly
              ? `Só pendentes (${favPendingCount})`
              : faunaOnly
                ? `Só com pendentes (${faunaPendingSpots})`
                : huntsOnly
                  ? `Só não caçadas (${HUNT_MAP_SPOTS.length - huntsDoneCount})`
                  : randyOnly
                    ? `Só não entregues (${visibleRandy.length})`
                    : `Só não encontrados (${PLACES.length - foundCount})`}
          </button>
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
                setHuntsOnly(false)
                setFaunaOnly(false)
                setFavOnly(false)
                setSelectedFaunaId(null)
                setService(service === f.id ? null : f.id)
              }}
              aria-pressed={service === f.id}
              title={`${serviceCounts[f.id]} lugares com esse serviço — combina com a categoria selecionada`}
            >
              <span
                className="chip-ico chip-ico--service"
                style={{
                  background: MAP_SERVICE_COLORS[f.id] ?? 'rgba(37, 230, 207, 0.18)',
                  color: '#0b1220',
                  borderColor: 'rgba(8, 6, 15, 0.55)',
                }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d={f.icon} fill="currentColor" />
                </svg>
              </span>
              {f.label} ({serviceCounts[f.id]})
            </button>
          ))}
        </div>
      </section>

      <section
        className={`card map-card ${fullscreen ? 'is-fullscreen' : ''}`}
        data-fullscreen={fullscreen ? 'true' : undefined}
      >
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
              if ((e.target as Element | null)?.closest?.('.map-popup')) return
              const rect = viewportRef.current?.getBoundingClientRect()
              if (!rect) return
              const { w, h } = sizeRef.current
              touchedRef.current = true
              setView((v) => zoomAt(v, ZOOM_STEP, e.clientX - rect.left, e.clientY - rect.top, w, h, fitRef.current))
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
                {clustered ? (
                  <ClusterLayer clusters={clusters} scale={view.scale} />
                ) : (
                  <MarkerLayer
                    places={visiblePlaces}
                    found={foundSet}
                    selectedId={selectedId}
                    scale={view.scale}
                    showIcons={showPlaceIcons}
                    serviceOverride={activeService}
                  />
                )}
                <RandyMarkerLayer
                  cars={visibleRandy}
                  selectedRandyId={selectedRandyId}
                  scale={view.scale}
                  showIcons={showRandyIcons}
                />
                <HuntMarkerLayer
                  spots={visibleHunts}
                  done={huntsDoneSet}
                  selectedHuntId={selectedHuntId}
                  scale={view.scale}
                />
                <FaunaMarkerLayer spots={visibleFauna} selectedFaunaId={selectedFaunaId} scale={view.scale} />
                {favOnly && <FavoritesRouteLayer points={favPoints} scale={view.scale} />}
              </div>
            </div>

            {popup && (selected || selectedRandy || selectedHunt || selectedFauna) && (
              <div
                className={`map-popup ${popup.below ? 'map-popup--below' : ''}`}
                style={popup.style}
                role="dialog"
                aria-label={
                  selected
                    ? `Informações de ${selected.n}`
                    : selectedRandy
                      ? `Informações de ${selectedRandy.name}`
                      : selectedHunt
                        ? `Informações de ${selectedHunt.label}`
                        : `Informações de ${selectedFauna?.label ?? 'fauna'}`
                }
                data-popup-for={
                  selected
                    ? selected.id
                    : selectedRandy
                      ? selectedRandy.id
                      : selectedHunt
                        ? selectedHunt.id
                        : selectedFauna?.id
                }
              >
                {selected ? (
                  <>
                    <div className="map-popup__head">
                      <span
                        className="map-popup__icon"
                        data-icon={selectedVisual?.service ? `service:${selectedVisual.service}` : `category:${selected.c}`}
                        style={{ background: selectedVisual?.color ?? MAP_CAT_META[selected.c].color }}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" focusable="false">
                          <path d={selectedVisual?.icon ?? MAP_CAT_ICONS[selected.c]} fill="currentColor" />
                        </svg>
                      </span>
                      <div className="map-popup__body">
                        <strong className="map-popup__title">{selected.n}</strong>
                        <span className="map-popup__meta">
                          {MAP_CAT_META[selected.c].label}
                          {selected.s ? ` · ${selected.s}` : ''}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="map-popup__close"
                        onClick={() => setSelectedId(null)}
                        aria-label="Fechar balão do lugar"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="map-popup__where">
                      {[selected.a, selected.l].filter(Boolean).join(' · ') || 'Leonida'}
                      {selected.f?.includes('u') ? ' · nome não confirmado' : ''}
                      {selectedFound ? ' · ✓ encontrado' : ''}
                    </p>
                    <div className="map-popup__actions">
                      <button
                        type="button"
                        className={`btn btn--sm ${selectedFound ? 'btn--ok' : 'btn--brand'}`}
                        onClick={() => setMapFound(selected.id, !selectedFound)}
                      >
                        {selectedFound ? '✓ Encontrado' : 'Marcar encontrado'}
                      </button>
                      <button type="button" className="btn btn--sm" onClick={scrollToDetail}>
                        Detalhes ↓
                      </button>
                    </div>
                  </>
                ) : selectedRandy ? (
                  <>
                    <div className="map-popup__head">
                      <span className="map-popup__icon map-popup__icon--randy" aria-hidden="true">
                        <svg viewBox="0 0 24 24" focusable="false">
                          <path d={MAP_CAR_ICON} fill="currentColor" />
                        </svg>
                      </span>
                      <div className="map-popup__body">
                        <strong className="map-popup__title">{selectedRandy.name}</strong>
                        <span className="map-popup__meta">
                          Carro do Randy · {randyKindLabel[selectedRandy.kind]}
                          {selectedRandy.approx ? ' · pino aproximado' : ''}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="map-popup__close"
                        onClick={() => setSelectedRandyId(null)}
                        aria-label="Fechar balão do carro do Randy"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="map-popup__where">💰 {selectedRandy.reward}</p>
                    <div className="map-popup__actions">
                      <a className="btn btn--sm btn--brand" href={`#/randy?car=${selectedRandy.id}`}>
                        Ver dicas
                      </a>
                      <button
                        type="button"
                        className={`btn btn--sm ${selectedRandyFound ? 'btn--ok' : ''}`}
                        onClick={() => setRandyDone(selectedRandy.id, !selectedRandyFound)}
                      >
                        {selectedRandyFound ? '✓ Entregue' : 'Marcar entregue'}
                      </button>
                      <button type="button" className="btn btn--sm" onClick={scrollToDetail}>
                        Detalhes ↓
                      </button>
                    </div>
                  </>
                ) : selectedHunt ? (
                  <>
                    <div className="map-popup__head">
                      <span
                        className="map-popup__icon map-popup__icon--hunt"
                        style={{ background: HUNT_COLORS[selectedHunt.kind] }}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" focusable="false">
                          <path d={MAP_HUNT_ICON} fill="currentColor" />
                        </svg>
                      </span>
                      <div className="map-popup__body">
                        <strong className="map-popup__title">{selectedHunt.label}</strong>
                        <span className="map-popup__meta">
                          {selectedHunt.kind === 'legendary' ? 'Caça lendária' : 'Target Deck'} ·{' '}
                          {selectedHunt.weaponName}
                          {selectedHunt.secret ? ' · secreto' : ''}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="map-popup__close"
                        onClick={() => setSelectedHuntId(null)}
                        aria-label="Fechar balão da caça"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="map-popup__where">
                      📍 {selectedHunt.region}
                      {selectedHuntDone ? ' · ✓ caçado' : ''}
                    </p>
                    <div className="map-popup__actions">
                      <a className="btn btn--sm btn--brand" href={selectedHunt.href}>
                        Ficha e dicas
                      </a>
                      <button
                        type="button"
                        className={`btn btn--sm ${selectedHuntDone ? 'btn--ok' : ''}`}
                        onClick={() => setHuntDone(selectedHunt.id, !selectedHuntDone)}
                      >
                        {selectedHuntDone ? '✓ Caçado' : 'Marcar caçado'}
                      </button>
                      <button type="button" className="btn btn--sm" onClick={scrollToDetail}>
                        Detalhes ↓
                      </button>
                    </div>
                  </>
                ) : selectedFauna ? (
                  <>
                    <div className="map-popup__head">
                      <span
                        className="map-popup__icon map-popup__icon--fauna"
                        style={{ background: FAUNA_COLORS[selectedFauna.kind] }}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" focusable="false">
                          <path
                            d={selectedFauna.kind === 'land' ? MAP_HUNT_ICON : MAP_FISH_ICON}
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                      <div className="map-popup__body">
                        <strong className="map-popup__title">{selectedFauna.label}</strong>
                        <span className="map-popup__meta">
                          Fauna · {selectedFauna.kindLabel} · {selectedFaunaEntries.length} espécies
                        </span>
                      </div>
                      <button
                        type="button"
                        className="map-popup__close"
                        onClick={() => setSelectedFaunaId(null)}
                        aria-label="Fechar balão da fauna"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="map-popup__where">
                      📍 {selectedFauna.sub}
                      {selectedFaunaDone > 0
                        ? ` · ${selectedFaunaDone}/${selectedFaunaEntries.length} estudadas`
                        : ''}
                    </p>
                    <div className="map-popup__actions">
                      <a className="btn btn--sm btn--brand" href={selectedFauna.href}>
                        Fauna e peixes
                      </a>
                      <button type="button" className="btn btn--sm" onClick={scrollToDetail}>
                        Detalhes ↓
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            )}
          </div>
          <div className="map-ctrls" role="group" aria-label="Controles do mapa">
            <button type="button" className="map-ctrl" onClick={() => zoomBy(ZOOM_STEP)} aria-label="Aumentar zoom">
              +
            </button>
            <button type="button" className="map-ctrl" onClick={() => zoomBy(1 / ZOOM_STEP)} aria-label="Diminuir zoom">
              −
            </button>
            <button type="button" className="map-ctrl map-ctrl--wide" onClick={fitToScreen} aria-label="Ver o mapa inteiro">
              ⤢
            </button>
            <button
              type="button"
              className="map-ctrl map-ctrl--wide map-ctrl--full"
              onClick={() => setFullscreen((v) => !v)}
              aria-label={fullscreen ? 'Sair da tela cheia' : 'Ver o mapa em tela cheia'}
              aria-pressed={fullscreen}
              title={fullscreen ? 'Sair da tela cheia (Esc)' : 'Tela cheia'}
            >
              {fullscreen ? '✕' : '⛶'}
            </button>
          </div>
          <div className="map-hint" aria-hidden="true">
            {clustered
              ? `${clusters.length} grupos · ${visiblePlaces.length} pontos · agrupado por região`
              : hintText}{' '}
            · {Math.round(view.scale * 100)}% de zoom
          </div>
          {((!randyOnly && !huntsOnly && !faunaOnly && !favOnly && visiblePlaces.length === 0) ||
            (huntsOnly && visibleHunts.length === 0) ||
            (faunaOnly && visibleFauna.length === 0) ||
            (favOnly && visibleFavTotal === 0)) && (
            <div className="map-empty" role="status">
              <strong>
                {favOnly
                  ? favPoints.length === 0
                    ? 'Nenhum favorito ainda — toque em ☆ Favoritar nos detalhes de um lugar, carro ou caça.'
                    : 'Todos os favoritos já foram concluídos.'
                  : faunaOnly
                    ? 'Todos os pontos de fauna já foram estudados.'
                    : huntsOnly
                      ? 'Todas as caças do Bret já foram marcadas.'
                      : 'Nenhum lugar combina esses filtros.'}
              </strong>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => {
                  if (favOnly && favPoints.length === 0) {
                    setFavOnly(false)
                    setHideFound(false)
                    return
                  }
                  setCat('all')
                  setService(null)
                  setHideFound(false)
                }}
              >
                {favOnly
                  ? favPoints.length === 0
                    ? 'Sair dos favoritos'
                    : 'Mostrar todos os favoritos'
                  : faunaOnly
                    ? 'Mostrar todos os pontos'
                    : huntsOnly
                      ? 'Mostrar todas as caças'
                      : 'Limpar filtros'}
              </button>
            </div>
          )}
        </div>

        <div className="chips chips--scroll map-quick" role="group" aria-label="Atalhos de lugares do guia">
          <span className="small chips__label">Atalhos:</span>
          {quickPicks.map((qp) => (
            <button
              type="button"
              key={qp.id}
              className="chip chip--btn"
              onClick={() => {
                setRandyOnly(false)
                setHuntsOnly(false)
                setFaunaOnly(false)
                setFavOnly(false)
                setSelectedHuntId(null)
                setSelectedFaunaId(null)
                setService(null)
                if (cat !== 'all' && qp.place.c !== cat) setCat('all')
                selectAndCenter(qp.place, true)
              }}
            >
              {qp.label}
            </button>
          ))}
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
        {selectedHunt ? (
          <>
            <div className="sec-head" style={{ marginBottom: 6 }}>
              <div>
                <p className="map-detail__cat" style={{ color: HUNT_COLORS[selectedHunt.kind] }}>
                  <span className="suggest__dot" style={{ background: HUNT_COLORS[selectedHunt.kind] }} aria-hidden="true" />
                  {selectedHunt.kind === 'legendary' ? 'Caça lendária' : 'Target Deck'} · {selectedHunt.weaponName}
                  {selectedHunt.secret ? ' · secreto (sem dica)' : ''}
                </p>
                <h2 className="h2" style={{ margin: 0 }}>
                  {selectedHunt.label}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => setSelectedHuntId(null)}
                aria-label="Fechar detalhes da caça"
              >
                ✕
              </button>
            </div>
            {selectedHuntMini && (
              <div className="map-detail__media">
                <img
                  className="map-detail__thumb"
                  src={`${import.meta.env.BASE_URL}cacas/${selectedHuntMini}.webp`}
                  alt={`Mapa da zona aproximada de ${selectedHunt.label} — ${selectedHunt.region}`}
                  width={440}
                  height={220}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}
            <p className="small" style={{ marginBottom: 6 }}>
              <strong>📍 Onde caçar:</strong> {selectedHunt.where}
            </p>
            <p className="small muted" style={{ marginBottom: 6 }}>
              {selectedHunt.region} · 💰 {selectedHunt.pay}
              {selectedHuntPos ? ` · mapa: X ${Math.round(selectedHunt.x)} m · Y ${Math.round(selectedHunt.y)} m` : ''}
            </p>
            {selectedHunt.animals && (
              <p className="small muted" style={{ marginBottom: 6 }}>
                <strong>Alvos:</strong> {selectedHunt.animals.join(' · ')}
              </p>
            )}
            <ul className="tips" style={{ marginTop: 6 }}>
              {selectedHunt.tips.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <div className="row wrap" style={{ marginTop: 10 }}>
              <a className="btn btn--sm btn--brand" href={selectedHunt.href}>
                📖 Ficha completa e dicas →
              </a>
              <button
                type="button"
                className={`btn btn--sm ${selectedHuntDone ? 'btn--ok' : ''}`}
                onClick={() => setHuntDone(selectedHunt.id, !selectedHuntDone)}
              >
                {selectedHuntDone ? '✓ Caçado — desmarcar' : 'Marcar como caçado'}
              </button>
              <button type="button" className="btn btn--sm" onClick={() => selectHunt(selectedHunt.id)}>
                Centralizar
              </button>
              <button
                type="button"
                className={`btn btn--sm ${copiedLink ? 'btn--ok' : ''}`}
                onClick={() => copyMapLink(`hunt=${selectedHunt.id}`)}
                aria-label={`Copiar link da caça ${selectedHunt.label} no mapa`}
              >
                {copiedLink ? '✓ Link copiado' : '🔗 Copiar link'}
              </button>
            </div>
          </>
        ) : selectedRandy ? (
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
            <div className="map-detail__media map-detail__media--car">
              {selectedRandy.image ? (
                <img
                  className="map-detail__car"
                  src={`${import.meta.env.BASE_URL}${selectedRandy.image}`}
                  alt={`Foto do ${selectedRandy.name} (${selectedRandy.official})`}
                  width={640}
                  height={360}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="map-detail__car map-detail__car--ph" aria-hidden="true">
                  🚗
                </span>
              )}
              {selectedRandyPos && (
                <MapThumb
                  u={selectedRandyPos.u}
                  v={selectedRandyPos.v}
                  color="#ffd166"
                  label={`Mini-mapa do local de ${selectedRandy.name} em Leonida`}
                />
              )}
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
                <p
                  className="map-detail__cat"
                  data-icon={selectedVisual?.service ? `service:${selectedVisual.service}` : `category:${selected.c}`}
                  style={{ color: selectedVisual?.color ?? MAP_CAT_META[selected.c].color }}
                >
                  <span
                    className="chip-ico map-detail__ico"
                    style={{ background: selectedVisual?.color ?? MAP_CAT_META[selected.c].color }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" focusable="false">
                      <path d={selectedVisual?.icon ?? MAP_CAT_ICONS[selected.c]} fill="currentColor" />
                    </svg>
                  </span>
                  {MAP_CAT_META[selected.c].label}
                  {selectedServiceLabel ? ` · ${selectedServiceLabel}` : ''}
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
            {selectedPos && (
              <div className="map-detail__media">
                <MapThumb
                  u={selectedPos.u}
                  v={selectedPos.v}
                  color={selectedVisual?.color ?? MAP_CAT_META[selected.c].color}
                  label={`Mini-mapa ao redor de ${selected.n} (${MAP_CAT_META[selected.c].label})`}
                />
              </div>
            )}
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
        ) : selectedFauna ? (
          <>
            <div className="sec-head" style={{ marginBottom: 6 }}>
              <div>
                <p className="map-detail__cat" style={{ color: FAUNA_COLORS[selectedFauna.kind] }}>
                  <span
                    className="suggest__dot"
                    style={{ background: FAUNA_COLORS[selectedFauna.kind] }}
                    aria-hidden="true"
                  />
                  Fauna · {selectedFauna.kindLabel}
                </p>
                <h2 className="h2" style={{ margin: 0 }}>
                  {selectedFauna.label}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => setSelectedFaunaId(null)}
                aria-label="Fechar detalhes da fauna"
              >
                ✕
              </button>
            </div>
            {selectedFaunaPos && (
              <div className="map-detail__media">
                <MapThumb
                  u={selectedFaunaPos.u}
                  v={selectedFaunaPos.v}
                  color={FAUNA_COLORS[selectedFauna.kind]}
                  label={`Mini-mapa do ponto de fauna ${selectedFauna.label} (${selectedFauna.kindLabel})`}
                />
              </div>
            )}
            <p className="small" style={{ marginBottom: 6 }}>
              <strong>📍 Onde estudar:</strong> {selectedFauna.where}
            </p>
            <p className="small muted" style={{ marginBottom: 6 }}>
              {selectedFaunaDone}/{selectedFaunaEntries.length} espécies deste ponto já estudadas
              {selectedFaunaPos
                ? ` · mapa: X ${Math.round(selectedFauna.x)} m · Y ${Math.round(selectedFauna.y)} m`
                : ''}
            </p>
            <p className="small muted" style={{ marginBottom: 6 }}>
              <strong>Espécies daqui:</strong> {selectedFaunaEntries.map((e) => e.name).join(' · ')}
            </p>
            <div className="row wrap" style={{ marginTop: 10 }}>
              <a className="btn btn--sm btn--brand" href={selectedFauna.href}>
                🔎 Ver espécies deste ponto →
              </a>
              <button type="button" className="btn btn--sm" onClick={() => selectFauna(selectedFauna.id)}>
                Centralizar
              </button>
              <button
                type="button"
                className={`btn btn--sm ${copiedLink ? 'btn--ok' : ''}`}
                onClick={() => copyMapLink(`fauna=${selectedFauna.id}`)}
                aria-label={`Copiar link do ponto de fauna ${selectedFauna.label} no mapa`}
              >
                {copiedLink ? '✓ Link copiado' : '🔗 Copiar link'}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="small muted" style={{ margin: 0 }}>
              Toque em um ponto do mapa, busque um lugar ou toque em um <strong>losango dourado</strong> para ver um carro
              do Randy. O chip <strong>Caças do Bret</strong> mostra os Target Decks e lendários (com arma e dicas), o chip{' '}
              <strong>Fauna e peixes</strong> mostra os pontos de estudo (terra, água doce e mar) e{' '}
              <strong>★ Favoritos</strong> reúne seus lugares, carros, caças e pontos favoritos com notas e uma rota
              numerada. Marque lugares como encontrados para acompanhar sua exploração — <strong>{foundCount}</strong> de{' '}
              {PLACES.length} já marcados.
            </p>
            {favOnly && favPoints.length > 0 && (
              <div className="map-fav-route" data-fav-route>
                <p className="small" style={{ margin: '10px 0 4px' }}>
                  <strong>🧭 Rota dos favoritos ({favPoints.length} paradas, na ordem em que foram favoritados):</strong>
                </p>
                <ol className="map-fav-route__list">
                  {favPoints.map((p, i) => (
                    <li key={p.id} data-fav-route-stop={p.id}>
                      <button type="button" className="linkbtn" onClick={() => selectFavPoint(p)}>
                        {i + 1}. {p.label} <span className="muted">· {p.sub}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </>
        )}
        {currentEntityId && (
          <div className="map-detail__extra" data-extra-for={currentEntityId}>
            <div className="row wrap map-detail__favrow">
              <button
                type="button"
                className={`btn btn--sm fav-btn ${currentIsFav ? 'btn--ok' : ''}`}
                onClick={() => setMapFav(currentEntityId, !currentIsFav)}
                aria-pressed={currentIsFav}
                aria-label={
                  currentIsFav ? `Remover ${currentEntityLabel} dos favoritos` : `Favoritar ${currentEntityLabel}`
                }
              >
                {currentIsFav ? '★ Favorito — remover' : '☆ Favoritar'}
              </button>
              {currentIsFav && (
                <span className="pill pill--info" data-fav-pos={favOrder.indexOf(currentEntityId) + 1}>
                  parada #{favOrder.indexOf(currentEntityId) + 1} da rota
                </span>
              )}
              <span className="small muted">
                Favorite para montar a rota; as paradas seguem a ordem em que você favoritou.
              </span>
            </div>
            <label className="map-note">
              <span className="small muted">📝 Sua nota (até 280 caracteres)</span>
              <textarea
                value={noteDraft}
                maxLength={280}
                rows={2}
                placeholder="Ex.: pegar depois da missão X; confirmar horário…"
                onChange={(e) => setNoteDraft(e.target.value)}
                aria-label={`Nota pessoal para ${currentEntityLabel}`}
              />
            </label>
            <div className="row wrap map-note__actions">
              <button
                type="button"
                className="btn btn--sm btn--brand"
                disabled={noteDraft.trim() === currentNote}
                onClick={() => setMapNote(currentEntityId, noteDraft)}
              >
                Salvar nota
              </button>
              {currentNote && (
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => {
                    setNoteDraft('')
                    setMapNote(currentEntityId, '')
                  }}
                >
                  Limpar nota
                </button>
              )}
              {currentNote && noteDraft.trim() === currentNote && (
                <span className="small muted" data-note-saved="1">
                  Nota salva ✓
                </span>
              )}
            </div>
          </div>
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
            <span className="legend__pin legend__pin--hunt" style={{ background: HUNT_COLORS.deck }} aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_HUNT_ICON} fill="currentColor" />
              </svg>
            </span>
            Target Decks do Bret <span className="muted">({HUNT_MAP_SPOTS.filter((s) => s.kind === 'deck').length})</span>
          </li>
          <li>
            <span
              className="legend__pin legend__pin--hunt"
              style={{ background: HUNT_COLORS.legendary }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_HUNT_ICON} fill="currentColor" />
              </svg>
            </span>
            Caças lendárias extras{' '}
            <span className="muted">({HUNT_MAP_SPOTS.filter((s) => s.kind === 'legendary').length})</span>
          </li>
          <li>
            <span
              className="legend__pin legend__pin--fauna"
              style={{ background: FAUNA_COLORS.land }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_HUNT_ICON} fill="currentColor" />
              </svg>
            </span>
            Fauna · Terra <span className="muted">({FAUNA_SPOTS.filter((s) => s.kind === 'land').length})</span>
          </li>
          <li>
            <span
              className="legend__pin legend__pin--fauna"
              style={{ background: FAUNA_COLORS.fresh }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_FISH_ICON} fill="currentColor" />
              </svg>
            </span>
            Fauna · Água doce <span className="muted">({FAUNA_SPOTS.filter((s) => s.kind === 'fresh').length})</span>
          </li>
          <li>
            <span
              className="legend__pin legend__pin--fauna"
              style={{ background: FAUNA_COLORS.salt }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_FISH_ICON} fill="currentColor" />
              </svg>
            </span>
            Fauna · Mar <span className="muted">({FAUNA_SPOTS.filter((s) => s.kind === 'salt').length})</span>
          </li>
          <li>
            <span className="legend__pin legend__pin--randy" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d={MAP_CAR_ICON} fill="currentColor" />
              </svg>
            </span>
            Carros do Randy <span className="muted">({RANDY_CARS.length})</span>
          </li>
          {MAP_CAT_ORDER.map((c) => (
            <li key={c}>
              <span className="legend__pin" style={{ background: MAP_CAT_META[c].color }} aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d={MAP_CAT_ICONS[c]} fill="currentColor" />
                </svg>
              </span>
              {MAP_CAT_META[c].label} <span className="muted">({catCounts[c] ?? 0})</span>
            </li>
          ))}
        </ul>
        <p className="small muted" style={{ marginTop: 10 }}>
          Os <strong>pinos com ícone</strong> mostram o símbolo da categoria (os mesmos da legenda) quando você aproxima o
          zoom ou filtra uma categoria. Os lugares que são <strong>serviços</strong> usam o desenho e a cor do seu filtro
          em Serviços (chave = oficinas/Pay ’n’ Spray, mira = Ammu-Nation, cartão = bancos/BuckMe, P = garagens, cabide =
          roupas/barbearia, escudo = polícia, cruz = hospitais, etiqueta = receptadores), e com um filtro de serviço ativo
          todos os pinos visíveis mostram o ícone do filtro; no mapa inteiro ficam como pontos coloridos para não
          amontoar. Tocar em um pino abre o <strong>balão</strong> com nome, categoria/serviço e região; pontos apagados
          são os já marcados como encontrados e o anel branco é o lugar selecionado. <strong>Losangos dourados</strong>{' '}
          são os carros do Randy (com ícone de carro ao aproximar; tracejado = pino aproximado). O mapa serve para
          localizar bairros, safehouses, hotéis, lojas e serviços; coordenadas e nomes vêm da comunidade de mapeamento e
          podem mudar com atualizações do jogo.
        </p>
      </section>
    </div>
  )
}
