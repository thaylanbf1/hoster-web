import type { LucideIcon } from 'lucide-react'

export type PagesPath = '/' | '/docs'

export interface PagesSource {
  branch: string
  path: PagesPath
}

/** Repositório como vem de GET /user/repos (campos usados pelo app). */
export interface Repo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  private: boolean
  updated_at: string
  pushed_at: string | null
  default_branch: string
  has_pages: boolean
  owner: { login: string }
}

export interface User {
  name: string | null
  login: string
  avatar_url: string
}

export type PagesBuildStatus = 'built' | 'building' | 'errored' | null

/** GET /repos/{owner}/{repo}/pages */
export interface PagesInfo {
  html_url: string
  status: PagesBuildStatus
  cname: string | null
  https_enforced?: boolean
  https_certificate?: { state: string } | null
  build_type?: 'legacy' | 'workflow' | null
  source?: PagesSource
}

/** GET /repos/{owner}/{repo}/pages/builds/latest */
export interface PagesBuild {
  status: 'queued' | 'building' | 'built' | 'errored'
  error: { message: string | null }
  created_at: string
}

export interface Branch {
  name: string
}

export interface Commit {
  sha: string
  html_url: string
  commit: {
    message: string
    author: {
      date: string
    }
  }
}

export interface SiteTemplate {
  id: string
  name: string
  description: string
  icon: LucideIcon
}

export interface TemplateFile {
  path: string
  content: string
}

export interface CreateRepoInput {
  name: string
  description: string
  templateId: string
  enablePages: boolean
}

export interface PagesUpdate {
  source?: PagesSource
  cname?: string | null
  https_enforced?: boolean
}
