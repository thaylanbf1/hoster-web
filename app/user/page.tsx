'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FolderPlus, Plus, RefreshCw, Search } from 'lucide-react'
import RepoCard from '@/components/RepoCard'
import ActivatePagesModal from '@/components/ActivatePagesModal'
import { RepoListSkeleton } from '@/components/Skeletons'
import { errorMessage } from '@/lib/github/errors'
import { siteHref, useRepoList } from '@/lib/queries'
import { Repo } from '@/types/Index'

export default function UserPage() {
  const router = useRouter()
  const { data: repos, isPending, isError, error, refetch, isFetching } = useRepoList()
  const [search, setSearch] = useState('')
  const [toActivate, setToActivate] = useState<Repo | null>(null)

  const list = repos ?? []
  const filtered = list.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
  const pagesAtivos = list.filter((r) => r.has_pages).length

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Seus repositórios</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {isPending ? 'Carregando...' : `${pagesAtivos} de ${list.length} com GitHub Pages ativo`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-200 transition disabled:opacity-50"
            aria-label="Atualizar lista"
            title="Atualizar lista"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/user/new"
            className="flex items-center gap-1.5 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
          >
            <Plus className="w-4 h-4" />
            Criar site
          </Link>
        </div>
      </div>

      {isPending ? (
        <RepoListSkeleton />
      ) : isError ? (
        <div className="text-center py-12 bg-white border border-red-200 rounded-xl">
          <p className="text-sm text-red-600">{errorMessage(error)}</p>
          <button
            onClick={() => refetch()}
            className="mt-4 text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
          >
            Tentar novamente
          </button>
        </div>
      ) : list.length === 0 ? (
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
              <p className="text-center text-gray-400 text-sm py-12">Nenhum repositório encontrado.</p>
            ) : (
              filtered.map((repo) => (
                <RepoCard key={repo.id} repo={repo} onActivatePages={setToActivate} />
              ))
            )}
          </div>
        </>
      )}

      <ActivatePagesModal
        repo={toActivate}
        onClose={() => setToActivate(null)}
        onActivated={(repo) => router.push(siteHref(repo.name))}
      />
    </div>
  )
}
