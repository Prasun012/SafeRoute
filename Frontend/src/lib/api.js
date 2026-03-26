const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://127.0.0.1:8000'

async function jsonFetch(path, options) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
    ...options,
  })
  const contentType = res.headers.get('content-type') ?? ''
  const body = contentType.includes('application/json')
    ? await res.json()
    : await res.text()
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body && 'detail' in body
        ? body.detail
        : 'Request failed'
    throw new Error(msg)
  }
  return body
}

export async function createRoute({ start, destination }) {
  return jsonFetch('/route', { method: 'POST', body: JSON.stringify({ start, destination }) })
}

export async function explainRoute(route) {
  return jsonFetch('/explain', { method: 'POST', body: JSON.stringify({ route }) })
}

export async function listReports() {
  return jsonFetch('/reports', { method: 'GET' })
}

export async function createReport(payload) {
  return jsonFetch('/report', { method: 'POST', body: JSON.stringify(payload) })
}

