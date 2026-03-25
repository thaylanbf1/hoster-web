'use client'

import { useParams } from 'next/navigation'
import { ExternalLink, GitBranch, Clock, ChevronLeft, Globe, Github } from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/Header'
import { Commit, PagesStatus, User } from '@/types/Index'

const MOCK_USER: User = {
  name: 'João Silva',
  login: 'joaosilva',
  avatar_url: '',
}

const MOCK_PAGES: PagesStatus = {
  url: 'https://joaosilva.github.io/meu-portfolio',
  status: 'built',
  source: { branch: 'main' },
}

const MOCK_COMMITS: Commit[] = [
  { sha: 'a1b2c3d', commit: { message: 'Atualiza index.html', author: { date: '2024-01-12T15:30:00Z' } } },
  { sha: 'e4f5g6h', commit: { message: 'Adiciona estilo ao header', author: { date: '2024-01-11T12:00:00Z' } } },
  { sha: 'i7j8k9l', commit: { message: 'Primeiro commit', author: { date: '2024-01-10T10:00:00Z' } } },
]

const statusConfig = {
  built: { label: 'Online', classes: 'bg-green-100 text-green-700' },
  building: { label: 'Publicando...', classes: 'bg-yellow-100 text-yellow-700' },
  errored: { label: 'Erro no deploy', classes: 'bg-red-100 text-red-700' },
}

export default function RepoDetailPage() {
  const params = useParams()
  const repo = params.repo as string

  // TODO: buscar dados reais com o token do next-auth
  // GET /repos/{owner}/{repo}/pages
  // GET /repos/{owner}/{repo}/commits

  const pages = MOCK_PAGES
  const commits = MOCK_COMMITS
  const status = statusConfig[pages.status ?? 'built']

  return (
    <div className="min-h-screen bg-gray-50">
      <Header isLoggedIn={true} user={MOCK_USER} onLogin={() => {}} />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">

        <div className="flex items-center gap-2">
          <Link href="/user" className="p-1.5 rounded-lg hover:bg-gray-200 transition">
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          </Link>
          <span className="text-sm text-gray-400">Repositórios</span>
          <span className="text-sm text-gray-400">/</span>
          <span className="text-sm font-semibold text-gray-800 font-mono">{repo}</span>
          <span className={`ml-auto text-xs font-medium px-2.5 py-1 rounded-full ${status.classes}`}>
            {status.label}
          </span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Site publicado
          </p>
          <a
            href={pages.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:underline text-sm font-medium"
          >
            <Globe className="w-4 h-4 shrink-0" />
            {pages.url}
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </a>
          <p className="text-xs text-gray-400 mt-2">
            Branch: <span className="font-mono">{pages.source.branch}</span>
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Github className="w-4 h-4 text-gray-500" />
            <p className="text-sm font-semibold text-gray-700">Como atualizar seu site</p>
          </div>
          <p className="text-sm text-gray-500 mb-3">
            Edite os arquivos na sua IDE e suba as mudanças com Git:
          </p>
          <div className="bg-gray-950 rounded-lg p-4 font-mono text-xs space-y-1">
            <p><span className="text-gray-500">#</span> <span className="text-gray-300">edite seus arquivos...</span></p>
            <p><span className="text-green-400">git</span> <span className="text-gray-300">add .</span></p>
            <p><span className="text-green-400">git</span> <span className="text-gray-300">commit -m &quot;minha atualização&quot;</span></p>
            <p><span className="text-green-400">git</span> <span className="text-gray-300">push origin {pages.source.branch}</span></p>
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

      </div>
    </div>
  )
}