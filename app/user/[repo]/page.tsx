'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { ExternalLink, GitBranch, Clock, Globe, Github } from 'lucide-react'
import ActivatePagesModal from '@/components/ActivatePagesModal'
import { useRepos } from '@/lib/repos-store'

export default function RepoDetailPage() {
  const { repo: repoName } = useParams<{ repo: string }>()
  const { getRepo, getCommits } = useRepos()
  const [activating, setActivating] = useState(false)

  // O layout já garante que o repositório existe (notFound caso contrário).
  const repo = getRepo(repoName)
  if (!repo) return null

  const commits = getCommits(repo.name)
  const source = repo.pagesSource

  return (
    <>
      {repo.pagesEnabled && repo.pagesUrl && source ? (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Site publicado
          </p>
          <a
            href={repo.pagesUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:underline text-sm font-medium"
          >
            <Globe className="w-4 h-4 shrink-0" />
            {repo.pagesUrl}
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </a>
          <p className="text-xs text-gray-400 mt-2">
            Branch: <span className="font-mono">{source.branch}</span> · Pasta:{' '}
            <span className="font-mono">{source.path}</span>
          </p>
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
          <p><span className="text-gray-500">#</span> <span className="text-gray-300">edite seus arquivos...</span></p>
          <p><span className="text-green-400">git</span> <span className="text-gray-300">add .</span></p>
          <p><span className="text-green-400">git</span> <span className="text-gray-300">commit -m &quot;minha atualização&quot;</span></p>
          <p><span className="text-green-400">git</span> <span className="text-gray-300">push origin {source?.branch ?? repo.default_branch}</span></p>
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
        <ul className="divide-y divide-gray-100">
          {commits.map((commit) => (
            <li key={commit.sha} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs text-gray-400 w-14 shrink-0">
                  {commit.sha.slice(0, 7)}
                </span>
                <span className="text-sm text-gray-700 truncate">{commit.commit.message}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400 shrink-0 ml-4">
                <Clock className="w-3 h-3" />
                {new Date(commit.commit.author.date).toLocaleDateString('pt-BR')}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
