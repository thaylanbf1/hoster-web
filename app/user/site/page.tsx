'use client'

import { useState } from 'react'
import { AlertTriangle, ExternalLink, GitBranch, Clock, Globe, Github } from 'lucide-react'
import ActivatePagesModal from '@/components/ActivatePagesModal'
import Skeleton from '@/components/ui/Skeleton'
import { useCurrentUser } from '@/lib/auth/auth-store'
import { errorMessage } from '@/lib/github/errors'
import { pagesUrlFor, useCommits, useLatestBuild, usePages, useRepo } from '@/lib/queries'
import { useSiteName } from '@/lib/use-site-name'

export default function RepoDetailPage() {
  const name = useSiteName()
  const { login } = useCurrentUser()
  const { data: repo } = useRepo(name)
  const pagesQuery = usePages(name, !!repo?.has_pages)
  const commitsQuery = useCommits(name)
  const pages = pagesQuery.data
  const buildQuery = useLatestBuild(name, pages?.status === 'errored')
  const [activating, setActivating] = useState(false)

  // O layout já trata carregamento e repositório inexistente.
  if (!repo) return null

  const source = pages?.source
  const branch = source?.branch ?? repo.default_branch
  const pagesUrl = pages?.html_url ?? pagesUrlFor(login, repo.name)

  return (
    <>
      {repo.has_pages && pagesQuery.isPending ? (
        <Skeleton className="h-28 w-full" />
      ) : pages ? (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Site publicado
          </p>
          <a
            href={pagesUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:underline text-sm font-medium break-all"
          >
            <Globe className="w-4 h-4 shrink-0" />
            {pagesUrl}
            <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
          </a>
          {source && (
            <p className="text-xs text-gray-400 mt-2">
              Branch: <span className="font-mono">{source.branch}</span> · Pasta:{' '}
              <span className="font-mono">{source.path}</span>
            </p>
          )}
          {pages.build_type === 'workflow' && (
            <p className="text-xs text-gray-400 mt-2">Publicado por GitHub Actions.</p>
          )}
          {pages.status === 'errored' && (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {buildQuery.data?.error?.message ?? 'O último deploy falhou. Confira a aba Actions do repositório.'}
            </div>
          )}
        </div>
      ) : pagesQuery.isError ? (
        <div className="bg-white rounded-xl border border-red-200 p-5 text-sm text-red-600">
          {errorMessage(pagesQuery.error)}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-6 text-center">
          <Globe className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-gray-700">GitHub Pages não está ativo</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">Ative para publicar este repositório como site.</p>
          <button
            onClick={() => setActivating(true)}
            className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
          >
            Ativar Pages
          </button>
          <ActivatePagesModal repo={activating ? repo : null} onClose={() => setActivating(false)} />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Github className="w-4 h-4 text-gray-500" />
          <p className="text-sm font-semibold text-gray-700">Como atualizar seu site</p>
        </div>
        <p className="text-sm text-gray-500 mb-3">
          Edite os arquivos na sua IDE e suba as mudanças com Git:
        </p>
        <div className="bg-gray-950 rounded-lg p-4 font-mono text-xs space-y-1 overflow-x-auto">
          <p><span className="text-green-400">git</span> <span className="text-gray-300">clone {repo.html_url}.git</span></p>
          <p><span className="text-gray-500">#</span> <span className="text-gray-300">edite seus arquivos...</span></p>
          <p><span className="text-green-400">git</span> <span className="text-gray-300">add .</span></p>
          <p><span className="text-green-400">git</span> <span className="text-gray-300">commit -m &quot;minha atualização&quot;</span></p>
          <p><span className="text-green-400">git</span> <span className="text-gray-300">push origin {branch}</span></p>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          O GitHub Pages publica automaticamente após o push.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
          <GitBranch className="w-4 h-4 text-gray-400" />
          <p className="text-sm font-semibold text-gray-700">Últimos commits</p>
        </div>
        {commitsQuery.isPending ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : commitsQuery.isError ? (
          <p className="px-5 py-4 text-sm text-red-600">{errorMessage(commitsQuery.error)}</p>
        ) : commitsQuery.data.length === 0 ? (
          <p className="px-5 py-4 text-sm text-gray-400">Nenhum commit ainda.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {commitsQuery.data.map((commit) => (
              <li key={commit.sha}>
                <a
                  href={commit.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-gray-400 w-14 shrink-0">
                      {commit.sha.slice(0, 7)}
                    </span>
                    <span className="text-sm text-gray-700 truncate">
                      {commit.commit.message.split('\n')[0]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 shrink-0 ml-4">
                    <Clock className="w-3 h-3" />
                    {new Date(commit.commit.author.date).toLocaleDateString('pt-BR')}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
