'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import RateLimitBanner from '@/components/RateLimitBanner'
import { RepoListSkeleton } from '@/components/Skeletons'
import { useAuth } from '@/lib/auth/auth-store'

// Guarda das rotas logadas: sem servidor, a verificação acontece no navegador.
const UserShell = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter()
  const { state } = useAuth()

  useEffect(() => {
    if (state.status === 'anonymous') router.replace('/login')
  }, [state.status, router])

  if (state.status !== 'authenticated') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <RepoListSkeleton />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header isLoggedIn={true} user={state.user} />
      <RateLimitBanner />
      {children}
    </div>
  )
}

export default UserShell
