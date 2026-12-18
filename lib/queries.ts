'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/lib/github/api'
import { useCurrentUser } from '@/lib/auth/auth-store'
import { loadTemplateFiles } from '@/lib/templates'
import type { CreateRepoInput, PagesInfo, PagesSource, PagesUpdate, Repo } from '@/types/Index'

// Camada de dados das telas logadas (TanStack Query sobre a API do GitHub).
// Todos os repositórios são do próprio usuário (affiliation=owner), então owner = login.

export const keys = {
  repos: ['repos'] as const,
  repo: (name: string) => ['repo', name] as const,
  pages: (name: string) => ['pages', name] as const,
  build: (name: string) => ['build', name] as const,
  branches: (name: string) => ['branches', name] as const,
  commits: (name: string) => ['commits', name] as const,
}

export const pagesUrlFor = (login: string, repoName: string) => {
  const host = `${login.toLowerCase()}.github.io`
  // Repositório "login.github.io" é o site de usuário: publicado na raiz do domínio.
  return repoName.toLowerCase() === host ? `https://${host}/` : `https://${host}/${repoName}/`
}

export const siteHref = (name: string, tab?: 'settings') =>
  `/user/site/${tab ? `${tab}/` : ''}?name=${encodeURIComponent(name)}`

// ---------- Leitura ----------

export function useRepoList() {
  return useQuery({ queryKey: keys.repos, queryFn: api.listRepos })
}

export function useRepo(name: string) {
  const { login } = useCurrentUser()
  const qc = useQueryClient()
  return useQuery({
    queryKey: keys.repo(name),
    queryFn: () => api.getRepo(login, name),
    enabled: !!name,
    // Aproveita a listagem já carregada para abrir a tela sem esperar.
    initialData: () => qc.getQueryData<Repo[]>(keys.repos)?.find((r) => r.name === name),
    initialDataUpdatedAt: () => qc.getQueryState(keys.repos)?.dataUpdatedAt,
  })
}

const FINAL = new Set(['built', 'errored'])
const POLL_MS = 5000
const POLL_MAX_MS = 3 * 60_000
const pollStartedAt = new Map<string, number>()

/** Configuração do Pages; consulta a cada 5 s enquanto o build não termina (até ~3 min). */
export function usePages(name: string, enabled = true) {
  const { login } = useCurrentUser()
  return useQuery({
    queryKey: keys.pages(name),
    queryFn: () => api.getPages(login, name),
    enabled: !!name && enabled,
    refetchInterval: (query) => {
      const data = query.state.data
      if (!data || FINAL.has(data.status ?? '')) {
        pollStartedAt.delete(name)
        return false
      }
      const start = pollStartedAt.get(name) ?? Date.now()
      pollStartedAt.set(name, start)
      return Date.now() - start < POLL_MAX_MS ? POLL_MS : false
    },
  })
}

/** Último build — usado para mostrar a mensagem quando o deploy falha. */
export function useLatestBuild(name: string, enabled: boolean) {
  const { login } = useCurrentUser()
  return useQuery({
    queryKey: keys.build(name),
    queryFn: () => api.getLatestBuild(login, name),
    enabled: !!name && enabled,
  })
}

export function useBranches(name: string, enabled = true) {
  const { login } = useCurrentUser()
  return useQuery({
    queryKey: keys.branches(name),
    queryFn: () => api.listBranches(login, name),
    enabled: !!name && enabled,
  })
}

export function useCommits(name: string) {
  const { login } = useCurrentUser()
  return useQuery({
    queryKey: keys.commits(name),
    queryFn: () => api.listCommits(login, name),
    enabled: !!name,
  })
}

// ---------- Escrita ----------

function useSetHasPages() {
  const qc = useQueryClient()
  return (name: string, hasPages: boolean) => {
    const patch = (r: Repo) => (r.name === name ? { ...r, has_pages: hasPages } : r)
    qc.setQueryData<Repo[]>(keys.repos, (list) => list?.map(patch))
    qc.setQueryData<Repo>(keys.repo(name), (r) => (r ? patch(r) : r))
  }
}

export function useActivatePages() {
  const { login } = useCurrentUser()
  const qc = useQueryClient()
  const setHasPages = useSetHasPages()
  return useMutation({
    mutationFn: ({ name, source }: { name: string; source: PagesSource }) =>
      api.createPages(login, name, source),
    onSuccess: (pages, { name }) => {
      setHasPages(name, true)
      qc.setQueryData<PagesInfo | null>(keys.pages(name), pages)
      qc.invalidateQueries({ queryKey: keys.pages(name) })
    },
  })
}

export function useUpdatePages(name: string) {
  const { login } = useCurrentUser()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (update: PagesUpdate) => api.updatePages(login, name, update),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.pages(name) }),
  })
}

export function useDisablePages(name: string) {
  const { login } = useCurrentUser()
  const qc = useQueryClient()
  const setHasPages = useSetHasPages()
  return useMutation({
    mutationFn: () => api.deletePages(login, name),
    onSuccess: () => {
      setHasPages(name, false)
      qc.setQueryData(keys.pages(name), null)
    },
  })
}

export type CreateStep = 'repo' | 'files' | 'pages'

export class CreateSiteError extends Error {
  constructor(public step: CreateStep, public repoCreated: boolean, public cause: unknown) {
    super('Falha ao criar o site')
  }
}

/** Cria o repositório, envia os arquivos do template e (opcional) ativa o Pages. */
export function useCreateSite(onStep: (step: CreateStep) => void) {
  const { login } = useCurrentUser()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateRepoInput) => {
      let step: CreateStep = 'repo'
      let repo: Repo | null = null
      try {
        onStep(step)
        // Carrega o template antes de criar o repositório: se falhar, nada fica pela metade.
        const files = await loadTemplateFiles(input.templateId, {
          siteName: input.name,
          description: input.description,
          login,
        })
        repo = await api.createRepo(input.name, input.description)

        step = 'files'
        onStep(step)
        // .nojekyll: publica os arquivos como estão, sem processamento do Jekyll.
        await api.commitFiles(
          login,
          repo.name,
          repo.default_branch,
          [...files, { path: '.nojekyll', content: '' }],
          'Commit inicial a partir do template',
        )

        if (input.enablePages) {
          step = 'pages'
          onStep(step)
          const pages = await api.createPages(login, repo.name, { branch: repo.default_branch, path: '/' })
          repo = { ...repo, has_pages: true }
          qc.setQueryData(keys.pages(repo.name), pages)
        }
        return repo
      } catch (e) {
        throw new CreateSiteError(step, !!repo, e)
      } finally {
        if (repo) {
          qc.setQueryData(keys.repo(repo.name), repo)
          qc.invalidateQueries({ queryKey: keys.repos })
        }
      }
    },
  })
}
