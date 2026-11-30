'use client'

import Link from 'next/link'
import { notFound, useParams, usePathname } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { RepoDetailSkeleton } from '@/components/Skeletons'
import { useRepos } from '@/lib/repos-store'

const statusConfig = {
  built: { label: 'Online', classes: 'bg-green-100 text-green-700' },
  building: { label: 'Publicando...', classes: 'bg-yellow-100 text-yellow-700' },
  errored: { label: 'Erro no deploy', classes: 'bg-red-100 text-red-700' },
}

export default function RepoLayout({ children }: { children: React.ReactNode }) {
  const { repo: repoName } = useParams<{ repo: string }>()
  const pathname = usePathname()
  const { loading, getRepo } = useRepos()

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <RepoDetailSkeleton />
      </div>
    )
  }

  const repo = getRepo(repoName)
  if (!repo) notFound()

  const status = repo.pagesEnabled ? statusConfig[repo.pagesStatus ?? 'built'] : null
  const base = `/user/${repo.name}`
  const tabs = [
    { href: base, label: 'Visão geral' },
    { href: `${base}/settings`, label: 'Configurações' },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/user" className="p-1.5 rounded-lg hover:bg-gray-200 transition" aria-label="Voltar">
          <ChevronLeft className="w-4 h-4 text-gray-500" />
        </Link>
        <span className="text-sm text-gray-400">Repositórios</span>
        <span className="text-sm text-gray-400">/</span>
        <span className="text-sm font-semibold text-gray-800 font-mono">{repo.name}</span>
        {status && (
          <span className={`ml-auto text-xs font-medium px-2.5 py-1 rounded-full ${status.classes}`}>
            {status.label}
          </span>
        )}
      </div>

      <nav className="flex gap-1 border-b border-gray-200">
        {tabs.map((t) => {
          const active = pathname === t.href
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? 'page' : undefined}
              className={`px-3 py-2 text-sm -mb-px border-b-2 transition ${
                active
                  ? 'border-gray-900 font-medium text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {t.label}
            </Link>
          )
        })}
      </nav>

      {children}
    </div>
  )
}
