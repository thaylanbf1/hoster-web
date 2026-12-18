// Onde o token fica guardado no navegador:
// - sessionStorage (padrão): some ao fechar a aba.
// - localStorage ("Lembrar de mim"): continua entre visitas.
// Nunca colocar o token em URL, cookie ou log.

const KEY = 'hoster-web:token'

export function readToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
}

export function saveToken(token: string, remember: boolean) {
  clearToken()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, token)
}

export function clearToken() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}

export const TOKEN_STORAGE_KEY = KEY
