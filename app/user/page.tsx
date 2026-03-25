'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import Header from '@/components/Header'
import RepoCard from '@/components/RepoCard'
import { Repo, User } from '@/types/Index'

const MOCK_USER: User = {
  name: 'João Silva',
  login: 'joaosilva',
  avatar_url: '',
}

const MOCK_REPOS: Repo[] = [
  {
    id: 1,
    name: 'meu-portfolio',
    full_name: 'joaosilva/meu-portfolio',
    description: 'Meu site pessoal',
    html_url: 'https://github.com/joaosilva/meu-portfolio',
    private: false,
    updated_at: '2024-01-12T10:00:00Z',
    pagesEnabled: true,
    pagesUrl: 'https://joaosilva.github.io/meu-portfolio',
  },
  {
    id: 2,
    name: 'landing-page',
    full_name: 'joaosilva/landing-page',
    description: 'Landing page de produto',
    html_url: 'https://github.com/joaosilva/landing-page',
    private: false,
    updated_at: '2024-01-10T08:00:00Z',
    pagesEnabled: false,
  },
  {
    id: 3,
    name: 'blog',
    full_name: 'joaosilva/blog',
    description: null,
    html_url: 'https://github.com/joaosilva/blog',
    private: true,
    updated_at: '2024-01-08T14:00:00Z',
    pagesEnabled: false,
  },
]

export default function UserPage() {
  const router = useRouter()
  const [repos, setRepos] = useState<Repo[]>(MOCK_REPOS)
  const [search, setSearch] = useState('')
  const [activating, setActivating] = useState<number | null>(null)

  const handleActivatePages = async (repo: Repo) => {
    setActivating(repo.id)
    try {
      // TODO: chamar GitHub API para ativar Pages
      // POST /repos/{owner}/{repo}/pages
      // body: { source: { branch: 'main', path: '/' } }
      await new Promise((r) => setTimeout(r, 1200))

      setRepos((prev) =>
        prev.map((r) =>
          r.id === repo.id
            ? {
                ...r,
                pagesEnabled: true,
                pagesUrl: `https://${MOCK_USER.login}.github.io/${repo.name}`,
              }
            : r
        )
      )
      router.push(`/user/${repo.name}`)
    } finally {
      setActivating(null)
    }
  }

  const filtered = repos.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  )

  const pagesAtivos = repos.filter((r) => r.pagesEnabled).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        isLoggedIn={true}
        user={MOCK_USER}
        onLogin={() => {}}
      />

      <div className="max-w-3xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Seus repositórios</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {pagesAtivos} de {repos.length} com GitHub Pages ativo
            </p>
          </div>
        </div>

        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar repositório..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-gray-900 transition bg-white"
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-12">
              Nenhum repositório encontrado.
            </p>
          ) : (
            filtered.map((repo) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                onActivatePages={handleActivatePages}
                activating={activating === repo.id}
              />
            ))
          )}
        </div>

      </div>
    </div>
  )
}