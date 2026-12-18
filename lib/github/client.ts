// Cliente HTTP mínimo para a API REST do GitHub, usado direto do navegador.
// - Requisições condicionais com ETag: respostas 304 não gastam o limite de 5000/h.
// - Lê x-ratelimit-* para avisar a interface quando o limite estiver acabando.

const API = 'https://api.github.com'

export class GitHubError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: { message?: string; code?: string; field?: string }[],
  ) {
    super(message)
    this.name = 'GitHubError'
  }
}

export interface RateLimit {
  remaining: number
  limit: number
  reset: number // epoch em segundos
}

type Listener = () => void

let token: string | null = null
let rateLimit: RateLimit | null = null
let onUnauthorized: Listener | null = null
const rateListeners = new Set<Listener>()
const etagCache = new Map<string, { etag: string; data: unknown; link: string | null }>()

export function setToken(value: string | null) {
  token = value
  etagCache.clear()
}

export function setUnauthorizedHandler(fn: Listener | null) {
  onUnauthorized = fn
}

export const getRateLimit = () => rateLimit

export function subscribeRateLimit(fn: Listener) {
  rateListeners.add(fn)
  return () => {
    rateListeners.delete(fn)
  }
}

function readRateLimit(res: Response) {
  const remaining = res.headers.get('x-ratelimit-remaining')
  const limit = res.headers.get('x-ratelimit-limit')
  const reset = res.headers.get('x-ratelimit-reset')
  if (remaining === null || limit === null || reset === null) return
  rateLimit = { remaining: +remaining, limit: +limit, reset: +reset }
  rateListeners.forEach((fn) => fn())
}

interface RequestOptions {
  method?: string
  body?: unknown
  /** Token explícito (usado na validação do login, antes de salvar). */
  token?: string
}

async function raw(path: string, opts: RequestOptions = {}) {
  const method = opts.method ?? 'GET'
  const url = path.startsWith('http') ? path : `${API}${path}`
  const auth = opts.token ?? token
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  if (auth) headers.Authorization = `Bearer ${auth}`
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'

  const cached = method === 'GET' ? etagCache.get(url) : undefined
  if (cached) headers['If-None-Match'] = cached.etag

  const res = await fetch(url, {
    method,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    // O cache de ETag é nosso; evita o navegador responder com cópia velha.
    cache: 'no-store',
  })
  readRateLimit(res)

  if (res.status === 304 && cached) return { data: cached.data, link: cached.link }

  if (!res.ok) {
    let message = res.statusText
    let errors
    try {
      const body = await res.json()
      message = body.message ?? message
      errors = body.errors
    } catch {
      // corpo vazio
    }
    if (res.status === 401 && !opts.token) onUnauthorized?.()
    throw new GitHubError(res.status, message, errors)
  }

  const data = res.status === 204 ? null : await res.json()
  const link = res.headers.get('link')
  const etag = res.headers.get('etag')
  if (method === 'GET' && etag) etagCache.set(url, { etag, data, link })
  // Escritas invalidam o que estiver em cache para o mesmo recurso.
  if (method !== 'GET') {
    for (const key of etagCache.keys()) if (key.startsWith(url)) etagCache.delete(key)
  }
  return { data, link }
}

export async function gh<T>(path: string, opts?: RequestOptions): Promise<T> {
  return (await raw(path, opts)).data as T
}

/** Segue o cabeçalho Link (rel="next") até o fim. */
export async function ghPaginate<T>(path: string): Promise<T[]> {
  const out: T[] = []
  let next: string | null = path
  while (next) {
    const { data, link }: { data: unknown; link: string | null } = await raw(next)
    out.push(...(data as T[]))
    next = link?.match(/<([^>]+)>;\s*rel="next"/)?.[1] ?? null
  }
  return out
}

/** Repete a chamada em 404/409 — comum logo após criar um repositório. */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 5): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn()
    } catch (e) {
      const retriable = e instanceof GitHubError && (e.status === 404 || e.status === 409)
      if (!retriable || i >= attempts - 1) throw e
      await new Promise((r) => setTimeout(r, 1000 * 2 ** i))
    }
  }
}
