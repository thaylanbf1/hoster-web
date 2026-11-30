'use client'

import Header from '@/components/Header'
import { ReposProvider, useRepos } from '@/lib/repos-store'

const Shell = ({ children }: { children: React.ReactNode }) => {
  const { user } = useRepos()
  return (
    <div className="min-h-screen bg-gray-50">
      <Header isLoggedIn={true} user={user} />
      {children}
    </div>
  )
}

// Provider de dados + Header compartilhado das rotas logadas.
const UserShell = ({ children }: { children: React.ReactNode }) => (
  <ReposProvider>
    <Shell>{children}</Shell>
  </ReposProvider>
)

export default UserShell
