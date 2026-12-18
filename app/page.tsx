'use client'

import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Page from '@/components/Page'
import { useAuth } from '@/lib/auth/auth-store'

export default function Home() {
  const router = useRouter()
  const { state } = useAuth()

  const handleLogin = () => router.push(state.status === 'authenticated' ? '/user' : '/login')

  return (
    <div className="min-h-screen bg-gray-300">
      <Header isLoggedIn={false} onLogin={handleLogin} onCreateSite={handleLogin} />
      <Page onLogin={handleLogin} />
    </div>
  )
}
