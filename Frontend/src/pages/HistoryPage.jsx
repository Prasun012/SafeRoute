import { useMemo } from 'react'
import Card from '../components/ui/Card.jsx'

export default function HistoryPage() {
  const items = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('saferoute.history') ?? '[]')
    } catch {
      return []
    }
  }, [])

  return (
    <div className="mx-auto max-w-3xl">
      <Card title="Route History">
        {items.length === 0 ? (
          <div className="text-sm text-slate-500">
            No routes yet. Generate a route from Home to start building history.
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((h) => (
              <div
                key={h.at}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-slate-900">
                    {h.start} → {h.destination}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(h.at).toLocaleString()}
                  </div>
                </div>
                <div className="mt-1 text-sm text-slate-600">
                  Safety score: <span className="font-semibold">{h.safety_score}</span>/100
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

