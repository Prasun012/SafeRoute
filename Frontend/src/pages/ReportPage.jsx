import { useEffect, useMemo, useState } from 'react'
import Card from '../components/ui/Card.jsx'
import MapView from '../components/map/MapView.jsx'
import { createReport, listReports } from '../lib/api.js'

const TYPES = ['Crime', 'Accident', 'Lighting', 'Police']

export default function ReportPage() {
  const [type, setType] = useState('Crime')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState(null)
  const [picking, setPicking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [reports, setReports] = useState([])

  const layerVisibility = useMemo(
    () => ({ lighting: false, crime: false, police: false, accident: false }),
    []
  )

  async function refresh() {
    try {
      setReports(await listReports())
    } catch {
      setReports([])
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function onSubmit() {
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      if (!location) throw new Error('Pick a location on the map')
      await createReport({ type, location, description })
      setSuccess('Report saved.')
      setDescription('')
      setLocation(null)
      setPicking(false)
      await refresh()
    } catch (e) {
      setError(e?.message ?? 'Failed to save report')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[1fr_420px]">
      <div className="min-w-0">
        <MapView
          route={null}
          reports={reports}
          layerVisibility={layerVisibility}
          picking={picking}
          onPickLocation={(ll) => setLocation(ll)}
        />
      </div>

      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto pr-1">
        <Card title="Create a Report">
          <div className="grid gap-3">
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Type
              </div>
              <select
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Location
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPicking((v) => !v)}
                  className={[
                    'rounded-lg border px-3 py-2 text-sm font-semibold',
                    picking
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {picking ? 'Picking…' : 'Pick on map'}
                </button>
                <div className="text-sm text-slate-600">
                  {location
                    ? `${location.lng.toFixed(5)}, ${location.lat.toFixed(5)}`
                    : 'Not selected'}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Description
              </div>
              <textarea
                className="min-h-28 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What happened? Any details that help others stay safe?"
              />
            </div>

            <button
              type="button"
              disabled={saving || description.trim().length < 3}
              onClick={onSubmit}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Submit Report'}
            </button>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                {success}
              </div>
            )}

            <div className="text-xs text-slate-500">
              Reports are stored in MongoDB when configured. If Mongo isn’t set,
              the API will return an error for report endpoints.
            </div>
          </div>
        </Card>

        <Card title="Recent Reports">
          <div className="space-y-2">
            {reports.length === 0 ? (
              <div className="text-sm text-slate-500">No reports yet.</div>
            ) : (
              reports.slice(0, 8).map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-slate-900">
                      {r.type}
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(r.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="mt-1 text-sm text-slate-700 line-clamp-2">
                    {r.description}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

