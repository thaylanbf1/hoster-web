import type { LucideIcon } from 'lucide-react'

export type PagesPath = '/' | '/docs'

export interface PagesSource {
  branch: string
  path: PagesPath
}

export interface Repo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  private: boolean
  updated_at: string
  default_branch: string
  branches: string[]
  pagesEnabled: boolean
  pagesUrl?: string
  pagesSource?: PagesSource
  pagesStatus?: PagesStatus['status']
  customDomain?: string
  httpsEnforced?: boolean
}

export interface User {
  name: string
  login: string
  avatar_url: string
}

export interface PagesStatus {
  url: string
  status: 'built' | 'building' | 'errored' | null
  source: PagesSource
}

export interface Commit {
  sha: string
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

export interface CreateRepoInput {
  name: string
  description: string
  templateId: string
  enablePages: boolean
}
