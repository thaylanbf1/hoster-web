import { gh, ghPaginate, GitHubError, withRetry } from '@/lib/github/client'
import type {
  Branch,
  Commit,
  PagesBuild,
  PagesInfo,
  PagesSource,
  PagesUpdate,
  Repo,
  TemplateFile,
  User,
} from '@/types/Index'

// Cada função corresponde a um endpoint da API REST do GitHub.

const enc = encodeURIComponent
const repoPath = (owner: string, repo: string) => `/repos/${enc(owner)}/${enc(repo)}`

export const getUser = (token?: string) => gh<User>('/user', { token })

export const listRepos = () =>
  ghPaginate<Repo>('/user/repos?affiliation=owner&sort=updated&per_page=100')

export const getRepo = (owner: string, repo: string) => gh<Repo>(repoPath(owner, repo))

export const listBranches = async (owner: string, repo: string) =>
  (await ghPaginate<Branch>(`${repoPath(owner, repo)}/branches?per_page=100`)).map((b) => b.name)

export const listCommits = async (owner: string, repo: string) => {
  try {
    return await gh<Commit[]>(`${repoPath(owner, repo)}/commits?per_page=10`)
  } catch (e) {
    // 409 = repositório vazio, sem commits ainda.
    if (e instanceof GitHubError && e.status === 409) return []
    throw e
  }
}

/** Retorna null quando o Pages não está ativo (404). */
export const getPages = async (owner: string, repo: string) => {
  try {
    return await gh<PagesInfo>(`${repoPath(owner, repo)}/pages`)
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return null
    throw e
  }
}

export const getLatestBuild = async (owner: string, repo: string) => {
  try {
    return await gh<PagesBuild>(`${repoPath(owner, repo)}/pages/builds/latest`)
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return null
    throw e
  }
}

export const createPages = (owner: string, repo: string, source: PagesSource) =>
  gh<PagesInfo>(`${repoPath(owner, repo)}/pages`, { method: 'POST', body: { source } })

export const updatePages = (owner: string, repo: string, update: PagesUpdate) =>
  gh<null>(`${repoPath(owner, repo)}/pages`, { method: 'PUT', body: update })

export const deletePages = (owner: string, repo: string) =>
  gh<null>(`${repoPath(owner, repo)}/pages`, { method: 'DELETE' })

export const createRepo = (name: string, description: string) =>
  gh<Repo>('/user/repos', {
    method: 'POST',
    body: { name, description: description || undefined, private: false, auto_init: true },
  })

/**
 * Envia vários arquivos num único commit usando a Git Data API.
 * O conteúdo vai embutido na árvore (sem um blob por arquivo), o que poupa
 * requisições e evita o limite secundário de criação de conteúdo.
 */
export async function commitFiles(
  owner: string,
  repo: string,
  branch: string,
  files: TemplateFile[],
  message: string,
) {
  const base = repoPath(owner, repo)
  const ref = await withRetry(() =>
    gh<{ object: { sha: string } }>(`${base}/git/ref/heads/${enc(branch)}`),
  )
  const parentSha = ref.object.sha
  const parent = await withRetry(() => gh<{ tree: { sha: string } }>(`${base}/git/commits/${parentSha}`))
  const tree = await withRetry(() =>
    gh<{ sha: string }>(`${base}/git/trees`, {
      method: 'POST',
      body: {
        base_tree: parent.tree.sha,
        tree: files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', content: f.content })),
      },
    }),
  )
  const commit = await gh<{ sha: string }>(`${base}/git/commits`, {
    method: 'POST',
    body: { message, tree: tree.sha, parents: [parentSha] },
  })
  await gh(`${base}/git/refs/heads/${enc(branch)}`, {
    method: 'PATCH',
    body: { sha: commit.sha },
  })
  return commit.sha
}
