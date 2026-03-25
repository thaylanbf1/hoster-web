'use client'
 
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Page from '@/components/Page'



export default function Home() {
  const router = useRouter()
  

  const handleLogin = () => {
    // TODO: substituir por signIn('github') do next-auth
    // com next-auth ficaria: signIn('github', { callbackUrl: '/user' })
    router.push('/user')
  }

 
 
  return (
    <div className="min-h-screen bg-gray-300">
     <Header
        isLoggedIn={false}
        onLogin={handleLogin}
        onCreateSite={() => {}}
      />
      <Page onLogin={handleLogin} />
    </div>
  );
}
