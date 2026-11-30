'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FolderPlus, Plus, Search } from 'lucide-react'
import RepoCard from '@/components/RepoCard'
import ActivatePagesModal from '@/components/ActivatePagesModal'
import { RepoListSkeleton } from '@/components/Skeletons'
import { useRepos } from '@/lib/repos-store'
import { Repo } from '@/types/Index'

export default function UserPage() {
  const router = useRouter()
  const { repos, loading } = useRepos()
  const [search, setSearch] = useState('')
  const [toActivate, setToActivate] = useState<Repo | null>(null)

  const filtered = repos.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  )

  const pagesAtivos = repos.filter((r) => r.pagesEnabled).length

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Seus repositórios</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {loading ? 'Carregando...' : `${pagesAtivos} de ${repos.length} com GitHub Pages ativo`}
          </p>
        </div>
        <Link
          href="/user/new"
          className="flex items-center gap-1.5 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
        >
          <Plus className="w-4 h-4" />
          Criar site
        </Link>
      </div>

      {loading ? (
        <RepoListSkeleton />
      ) : repos.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-xl">
          <FolderPlus className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-700">Você ainda não tem repositórios</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">Crie seu primeiro site para começar.</p>
          <Link
            href="/user/new"
            className="inline-flex items-center gap-1.5 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
          >
            <Plus className="w-4 h-4" />
            Criar meu primeiro site
          </Link>
        </div>
      ) : (
        <>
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
                  onActivatePages={setToActivate}
                  activating={false}
                />
              ))
            )}
          </div>
        </>
      )}

      <ActivatePagesModal
        repo={toActivate}
        onClose={() => setToActivate(null)}
        onActivated={(repo) => router.push(`/user/${repo.name}`)}
      />
    </div>
  )
}
