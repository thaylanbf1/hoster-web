'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { MOCK_COMMITS, MOCK_REPOS, MOCK_USER } from '@/lib/mocks'
import { Commit, CreateRepoInput, PagesSource, Repo, User } from '@/types/Index'

// Camada única de dados das telas logadas. Hoje tudo é simulado em memória;
// cada ação indica o endpoint do GitHub que deve substituí-la.

type PagesPatch = Partial<Pick<Repo, 'pagesSource' | 'customDomain' | 'httpsEnforced'>>

interface ReposContextValue {
  user: User
  repos: Repo[]
  loading: boolean
  getRepo: (name: string) => Repo | undefined
  getCommits: (name: string) => Commit[]
  activatePages: (name: string, source: PagesSource) => Promise<void>
  updatePages: (name: string, patch: PagesPatch) => Promise<void>
  disablePages: (name: string) => Promise<void>
  createRepo: (input: CreateRepoInput) => Promise<Repo>
}

const ReposContext = createContext<ReposContextValue | null>(null)

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const pagesUrlFor = (login: string, repoName: string) =>
  `https://${login}.github.io/${repoName}`

export function ReposProvider({ children }: { children: React.ReactNode }) {
  const user = MOCK_USER
  const [repos, setRepos] = useState<Repo[]>(MOCK_REPOS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO API: GET /user/repos?visibility=all&sort=updated
    // + GET /repos/{owner}/{repo}/pages para cada repositório
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  const patchRepo = useCallback((name: string, patch: Partial<Repo>) => {
    setRepos((prev) =>
      prev.map((r) =>
        r.name === name ? { ...r, ...patch, updated_at: new Date().toISOString() } : r
      )
    )
  }, [])

  const getRepo = useCallback((name: string) => repos.find((r) => r.name === name), [repos])

  const getCommits = useCallback((name: string) => {
    // TODO API: GET /repos/{owner}/{repo}/commits?per_page=10
    const repo = repos.find((r) => r.name === name)
    if (!repo) return []
    return repo.id > MOCK_REPOS.length
      ? [{ sha: 'f0e1d2c', commit: { message: 'Commit inicial a partir do template', author: { date: repo.updated_at } } }]
      : MOCK_COMMITS
  }, [repos])

  const activatePages = useCallback(async (name: string, source: PagesSource) => {
    // TODO API: POST /repos/{owner}/{repo}/pages
    // body: { source: { branch, path } }
    await delay(1200)
    patchRepo(name, {
      pagesEnabled: true,
      pagesUrl: pagesUrlFor(user.login, name),
      pagesSource: source,
      pagesStatus: 'building',
      httpsEnforced: true,
    })
    // Simula o fim do build do GitHub Pages
    setTimeout(() => patchRepo(name, { pagesStatus: 'built' }), 4000)
  }, [patchRepo, user.login])

  const updatePages = useCallback(async (name: string, patch: PagesPatch) => {
    // TODO API: PUT /repos/{owner}/{repo}/pages
    // body: { source?, cname?, https_enforced? }
    await delay(800)
    const extra: Partial<Repo> = {}
    if ('customDomain' in patch) {
      extra.pagesUrl = patch.customDomain
        ? `https://${patch.customDomain}`
        : pagesUrlFor(user.login, name)
    }
    patchRepo(name, { ...patch, ...extra })
  }, [patchRepo, user.login])

  const disablePages = useCallback(async (name: string) => {
    // TODO API: DELETE /repos/{owner}/{repo}/pages
    await delay(1000)
    patchRepo(name, {
      pagesEnabled: false,
      pagesUrl: undefined,
      pagesSource: undefined,
      pagesStatus: undefined,
      customDomain: undefined,
      httpsEnforced: undefined,
    })
  }, [patchRepo])

  const createRepo = useCallback(async (input: CreateRepoInput) => {
    // TODO API: POST /repos/{template_owner}/{template_repo}/generate
    // body: { owner, name, description, private: false }
    // e, se input.enablePages, POST /repos/{owner}/{repo}/pages
    await delay(1500)
    const repo: Repo = {
      id: Date.now(),
      name: input.name,
      full_name: `${user.login}/${input.name}`,
      description: input.description || null,
      html_url: `https://github.com/${user.login}/${input.name}`,
      private: false,
      updated_at: new Date().toISOString(),
      default_branch: 'main',
      branches: ['main'],
      pagesEnabled: input.enablePages,
      ...(input.enablePages && {
        pagesUrl: pagesUrlFor(user.login, input.name),
        pagesSource: { branch: 'main', path: '/' as const },
        pagesStatus: 'building' as const,
        httpsEnforced: true,
      }),
    }
    setRepos((prev) => [repo, ...prev])
    if (input.enablePages) {
      setTimeout(() => patchRepo(input.name, { pagesStatus: 'built' }), 4000)
    }
    return repo
  }, [patchRepo, user.login])

  const value = useMemo<ReposContextValue>(
    () => ({ user, repos, loading, getRepo, getCommits, activatePages, updatePages, disablePages, createRepo }),
    [user, repos, loading, getRepo, getCommits, activatePages, updatePages, disablePages, createRepo]
  )

  return <ReposContext.Provider value={value}>{children}</ReposContext.Provider>
}

export function useRepos() {
  const ctx = useContext(ReposContext)
  if (!ctx) throw new Error('useRepos precisa estar dentro de <ReposProvider>')
  return ctx
}
