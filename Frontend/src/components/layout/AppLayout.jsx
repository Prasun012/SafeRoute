import { NavLink, Outlet } from 'react-router-dom'
import { useMemo, useState } from 'react'

const navItemBase =
  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition'

function SideLink({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          navItemBase,
          isActive
            ? 'bg-slate-900 text-white'
            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
        ].join(' ')
      }
      end
    >
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const year = useMemo(() => new Date().getFullYear(), [])

  return (
    <div className="h-full bg-slate-50 text-slate-900">
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? 'Hide' : 'Show'}
            </button>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-semibold tracking-tight">
                SafeRoute
              </span>
              <span className="text-xs text-slate-500">Safer navigation</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-sm text-slate-600 sm:block">
              {year}
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              <span className="h-7 w-7 rounded-full bg-slate-900/10" />
              <span className="hidden sm:inline">Profile</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid h-[calc(100%-3.5rem)] max-w-[1400px] grid-cols-1 gap-0 px-4 md:grid-cols-[auto_1fr]">
        <aside
          className={[
            'sticky top-14 z-20 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 py-4 md:block',
            sidebarOpen ? 'md:opacity-100' : 'md:w-0 md:overflow-hidden md:opacity-0',
          ].join(' ')}
        >
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Menu
            </div>
            <nav className="flex flex-col gap-1">
              <SideLink to="/" label="Home" />
              <SideLink to="/report" label="Report" />
              <SideLink to="/history" label="History" />
            </nav>
          </div>
        </aside>

        <main className="min-h-0 py-4">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

