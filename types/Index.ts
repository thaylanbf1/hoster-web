export interface Repo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  private: boolean
  updated_at: string
  pagesEnabled: boolean
  pagesUrl?: string
}

export interface User {
  name: string
  login: string
  avatar_url: string
}

export interface PagesStatus {
  url: string
  status: 'built' | 'building' | 'errored' | null
  source: {
    branch: string
  }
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