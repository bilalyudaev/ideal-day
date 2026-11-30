
import { useAuthStore } from '../store/auth'
import type { ValidationErrorItem } from './types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'

export class ApiError extends Error {
  status: number
  detail: string | ValidationErrorItem[]

  constructor(status: number, detail: string | ValidationErrorItem[]) {
    super(
      typeof detail === 'string'
        ? detail
        : detail[0]?.msg ?? 'Ошибка валидации',
    )
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }

  /** Поля из 422 → { email: 'сообщение', 'due_datetime': '...' } */
  fieldErrors(): Record<string, string> {
    if (typeof this.detail === 'string') return {}
    const map: Record<string, string> = {}
    for (const item of this.detail) {
      const path = item.loc.filter(
        (p) => p !== 'body' && p !== 'query' && p !== 'path',
      )
      const field = path.join('.')
      if (field && !map[field]) map[field] = item.msg
    }
    return map
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options
  const token = useAuthStore.getState().token

  const headers: Record<string, string> = {}
  let payload: BodyInit | undefined

  if (body instanceof URLSearchParams) {
    payload = body
    // Content-Type ставит сам fetch (application/x-www-form-urlencoded)
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload })

  // 401: чистим сессию. Guard сам уведёт на /login, если это приватный роут.
  if (res.status === 401) {
    useAuthStore.getState().clear()
    let detail: string | ValidationErrorItem[] = 'Требуется авторизация'
    try {
      const err = await res.json()
      if (err?.detail) detail = err.detail
    } catch { /* ignore */ }
    throw new ApiError(401, detail)
  }

  if (!res.ok) {
    let detail: string | ValidationErrorItem[] = `Ошибка ${res.status}`
    try {
      const err = await res.json()
      if (err?.detail) detail = err.detail
    } catch { /* ignore */ }
    throw new ApiError(res.status, detail)
  }

  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body }),
  delete: (path: string) => request<void>(path, { method: 'DELETE' }),
}