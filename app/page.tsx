'use client'

import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Page from '@/components/Page'

export default function Home() {
  const router = useRouter()

  const handleLogin = () => {
    // TODO: substituir por signIn('github', { callbackUrl: '/user' }) do next-auth
    router.push('/user')
  }

  return (
    <div className="min-h-screen bg-gray-300">
      <Header isLoggedIn={false} onLogin={handleLogin} onCreateSite={handleLogin} />
      <Page onLogin={handleLogin} />
    </div>
  )
}
