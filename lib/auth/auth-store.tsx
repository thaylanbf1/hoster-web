'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getUser } from '@/lib/github/api'
import { setToken, setUnauthorizedHandler } from '@/lib/github/client'
import { clearToken, readToken, saveToken, TOKEN_STORAGE_KEY } from '@/lib/auth/token-store'
import type { User } from '@/types/Index'

type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'anonymous'; user: null }
  | { status: 'authenticated'; user: User }

interface AuthContextValue {
  state: AuthState
  /** Valida o token com GET /user e, se der certo, salva e entra. */
  login: (token: string, remember: boolean) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null })

  const logout = useCallback(() => {
    clearToken()
    setToken(null)
    queryClient.clear()
    setState({ status: 'anonymous', user: null })
  }, [queryClient])

  // Restaura a sessão guardada (sessionStorage/localStorage) ao abrir o app.
  useEffect(() => {
    let cancelled = false
    const restore = async () => {
      const stored = readToken()
      if (!stored) {
        if (!cancelled) setState({ status: 'anonymous', user: null })
        return
      }
      setToken(stored)
      try {
        const user = await getUser()
        if (!cancelled) setState({ status: 'authenticated', user })
      } catch {
        if (!cancelled) logout()
      }
    }
    restore()
    return () => {
      cancelled = true
    }
  }, [logout])

  // Qualquer 401 da API encerra a sessão.
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // Sair em uma aba encerra a sessão nas outras (só vale para localStorage).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === TOKEN_STORAGE_KEY && e.newValue === null) logout()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [logout])

  const login = useCallback(async (token: string, remember: boolean) => {
    const user = await getUser(token)
    saveToken(token, remember)
    setToken(token)
    setState({ status: 'authenticated', user })
  }, [])

  const value = useMemo(() => ({ state, login, logout }), [state, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}

/** Usuário logado; só use em telas protegidas pelo UserShell. */
export function useCurrentUser(): User {
  const { state } = useAuth()
  if (state.status !== 'authenticated') throw new Error('Usuário não autenticado')
  return state.user
}
