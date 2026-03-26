export default function Card({ title, children, right }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {(title || right) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          <div>{right}</div>
        </div>
      )}
      <div className="px-4 py-4">{children}</div>
    </div>
  )
}

