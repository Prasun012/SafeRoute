import { useMemo, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import MapView from '../components/map/MapView.jsx'
import { createRoute, explainRoute, listReports } from '../lib/api.js'

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        type="checkbox"
        className="h-4 w-4 accent-slate-900"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  )
}

export default function HomePage() {
  const [start, setStart] = useState('')
  const [destination, setDestination] = useState('')
  const [route, setRoute] = useState(null)
  const [explanation, setExplanation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reports, setReports] = useState([])

  const [layers, setLayers] = useState({
    lighting: true,
    crime: true,
    police: true,
    accident: true,
  })

  const layerVisibility = useMemo(() => layers, [layers])

  async function refreshReports() {
    try {
      const items = await listReports()
      setReports(items)
    } catch {
      setReports([])
    }
  }

  async function onFindRoute() {
    setError('')
    setExplanation('')
    setLoading(true)
    try {
      const r = await createRoute({ start, destination })
      setRoute(r)
      await refreshReports()
      const ex = await explainRoute(r)
      setExplanation(ex.explanation)
      const history = JSON.parse(localStorage.getItem('saferoute.history') ?? '[]')
      const next = [
        { at: Date.now(), start: r.start, destination: r.destination, safety_score: r.safety_score },
        ...history,
      ].slice(0, 20)
      localStorage.setItem('saferoute.history', JSON.stringify(next))
    } catch (e) {
      setError(e?.message ?? 'Failed to find route')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0">
        <MapView
          route={route}
          reports={reports}
          layerVisibility={layerVisibility}
        />
      </div>

      {/* Only the control panel scrolls; the map stays fixed. */}
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto pr-1">
        <Card title="Find Safe Route">
          <div className="grid grid-cols-1 gap-3">
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Start location
              </div>
              <input
                value={start}
                onChange={(e) => setStart(e.target.value)}
                placeholder="e.g., Union Square, SF"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Destination
              </div>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Golden Gate Park"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
              />
            </div>
            <button
              type="button"
              onClick={onFindRoute}
              disabled={loading || start.trim().length < 2 || destination.trim().length < 2}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Finding…' : 'Find Safe Route'}
            </button>
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        </Card>

        <Card title="Safety Layers">
          <div className="grid grid-cols-1 gap-2">
            <Toggle
              label="Street Lighting"
              checked={layers.lighting}
              onChange={(v) => setLayers((s) => ({ ...s, lighting: v }))}
            />
            <Toggle
              label="Crime Zones"
              checked={layers.crime}
              onChange={(v) => setLayers((s) => ({ ...s, crime: v }))}
            />
            <Toggle
              label="Police Presence"
              checked={layers.police}
              onChange={(v) => setLayers((s) => ({ ...s, police: v }))}
            />
            <Toggle
              label="Accident-prone Areas"
              checked={layers.accident}
              onChange={(v) => setLayers((s) => ({ ...s, accident: v }))}
            />
          </div>
          <div className="mt-3 text-xs text-slate-500">
            Red = dangerous, Yellow = medium, Green = safe.
          </div>
        </Card>

        <Card
          title="AI Explanation"
          right={
            route ? (
              <span className="rounded-full bg-slate-900/5 px-2 py-1 text-xs font-semibold text-slate-700">
                Safety score: {route.safety_score}/100
              </span>
            ) : null
          }
        >
          <div className="text-sm text-slate-700">
            {route ? (
              explanation ? (
                explanation
              ) : (
                <span className="text-slate-500">
                  Generating explanation…
                </span>
              )
            ) : (
              <span className="text-slate-500">
                Generate a route to see the explanation.
              </span>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

