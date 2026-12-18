'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { RepoDetailSkeleton } from '@/components/Skeletons'
import RepoNotFound from '@/components/RepoNotFound'
import { GitHubError } from '@/lib/github/client'
import { errorMessage } from '@/lib/github/errors'
import { siteHref, usePages, useRepo } from '@/lib/queries'
import { useSiteName } from '@/lib/use-site-name'

const statusConfig = {
  built: { label: 'Online', classes: 'bg-green-100 text-green-700' },
  building: { label: 'Publicando...', classes: 'bg-yellow-100 text-yellow-700' },
  errored: { label: 'Erro no deploy', classes: 'bg-red-100 text-red-700' },
}

const Skeleton = () => (
  <div className="max-w-3xl mx-auto px-4 py-8">
    <RepoDetailSkeleton />
  </div>
)

function RepoLayoutInner({ children }: { children: React.ReactNode }) {
  const name = useSiteName()
  const pathname = usePathname()
  const repoQuery = useRepo(name)
  const pagesQuery = usePages(name, !!repoQuery.data?.has_pages)

  if (!name) return <RepoNotFound />
  if (repoQuery.isPending) return <Skeleton />
  if (repoQuery.isError) {
    if (repoQuery.error instanceof GitHubError && repoQuery.error.status === 404) return <RepoNotFound />
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-red-600">
        {errorMessage(repoQuery.error)}
      </div>
    )
  }

  const repo = repoQuery.data
  const pages = pagesQuery.data
  const status = pages ? statusConfig[pages.status ?? 'building'] : null
  const tabs = [
    { href: siteHref(repo.name), match: '/user/site', label: 'Visão geral' },
    { href: siteHref(repo.name, 'settings'), match: '/user/site/settings', label: 'Configurações' },
  ]
  const current = pathname.replace(/\/$/, '')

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
          const active = current === t.match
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

export default function RepoLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <RepoLayoutInner>{children}</RepoLayoutInner>
    </Suspense>
  )
}
