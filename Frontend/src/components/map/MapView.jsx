import maplibregl from 'maplibre-gl'
import { useEffect, useMemo, useRef } from 'react'

function severityColor(severity) {
  if (severity === 'dangerous') return '#ef4444'
  if (severity === 'medium') return '#f59e0b'
  return '#22c55e'
}

function layerEmoji(layer) {
  if (layer === 'crime') return 'Crime'
  if (layer === 'lighting') return 'Lighting'
  if (layer === 'police') return 'Police'
  if (layer === 'accident') return 'Accident'
  return layer
}

export default function MapView({
  route,
  reports,
  layerVisibility,
  onPickLocation,
  picking,
}) {
  const mapRef = useRef(null)
  const containerRef = useRef(null)
  const markersRef = useRef([])
  const routeId = useMemo(() => 'saferoute-line', [])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    // Fallback key so the map can render immediately without extra setup.
    // Prefer using `VITE_MAPTILER_KEY` from `Frontend/.env` for real deployments.
    const maptilerKey = import.meta.env.VITE_MAPTILER_KEY ?? 'zHbEN2EV4ykqUWevQDN6'
    if (!maptilerKey) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      // Use MapTiler tiles via a Mapbox-GL compatible style.json
      style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${maptilerKey}`,
      center: [-122.4194, 37.7749],
      zoom: 12,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }))

    if (onPickLocation) {
      map.on('click', (e) => {
        if (!picking) return
        onPickLocation({ lng: e.lngLat.lng, lat: e.lngLat.lat })
      })
    }

    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [onPickLocation, picking])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    const points = route?.safety_points ?? []
    for (const p of points) {
      if (!layerVisibility[p.layer]) continue
      const el = document.createElement('div')
      el.style.width = '12px'
      el.style.height = '12px'
      el.style.borderRadius = '999px'
      el.style.background = severityColor(p.severity)
      el.style.border = '2px solid white'
      el.style.boxShadow = '0 2px 10px rgba(0,0,0,0.25)'

      const popup = new maplibregl.Popup({ offset: 12 }).setHTML(
        `<div style="font-weight:600">${layerEmoji(p.layer)}</div><div style="font-size:12px;color:#334155">${p.label}</div>`
      )

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([p.location.lng, p.location.lat])
        .setPopup(popup)
        .addTo(map)
      markersRef.current.push(marker)
    }

    for (const r of reports ?? []) {
      const el = document.createElement('div')
      el.style.width = '14px'
      el.style.height = '14px'
      el.style.borderRadius = '4px'
      el.style.background = '#0ea5e9'
      el.style.border = '2px solid white'
      el.style.boxShadow = '0 2px 10px rgba(0,0,0,0.25)'

      const popup = new maplibregl.Popup({ offset: 12 }).setHTML(
        `<div style="font-weight:600">User report</div><div style="font-size:12px;color:#334155">${r.type}</div><div style="font-size:12px;color:#64748b">${r.description}</div>`
      )
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([r.location.lng, r.location.lat])
        .setPopup(popup)
        .addTo(map)
      markersRef.current.push(marker)
    }
  }, [route, reports, layerVisibility])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (!route?.geometry?.coordinates?.length) return

    const geojson = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: route.geometry,
          properties: {},
        },
      ],
    }

    const onLoad = () => {
      if (map.getSource(routeId)) {
        map.getSource(routeId).setData(geojson)
      } else {
        map.addSource(routeId, { type: 'geojson', data: geojson })
        map.addLayer({
          id: routeId,
          type: 'line',
          source: routeId,
          paint: {
            'line-color': '#0f172a',
            'line-width': 5,
            'line-opacity': 0.85,
          },
        })
      }

      const coords = route.geometry.coordinates
      const bounds = coords.reduce(
        (b, c) => b.extend(c),
        new maplibregl.LngLatBounds(coords[0], coords[0])
      )
      map.fitBounds(bounds, { padding: 60, duration: 700 })
    }

    if (map.loaded()) onLoad()
    else map.once('load', onLoad)
  }, [route, routeId])

  const hasKey = Boolean(import.meta.env.VITE_MAPTILER_KEY ?? 'zHbEN2EV4ykqUWevQDN6')

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {!hasKey && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-slate-50 p-6 text-center">
          <div className="max-w-md">
            <div className="text-base font-semibold text-slate-900">
              MapTiler key missing
            </div>
            <div className="mt-2 text-sm text-slate-600">
              Add <code className="rounded bg-slate-200 px-1">VITE_MAPTILER_KEY</code>{' '}
              to <code className="rounded bg-slate-200 px-1">Frontend/.env</code> to
              enable the interactive map.
            </div>
          </div>
        </div>
      )}
      <div ref={containerRef} className="h-[70vh] min-h-[520px] w-full" />
      {picking && (
        <div className="absolute left-3 top-3 z-20 rounded-lg bg-slate-900/90 px-3 py-2 text-xs font-medium text-white">
          Click the map to pick a location…
        </div>
      )}
    </div>
  )
}

