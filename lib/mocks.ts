import { FileCode, LayoutTemplate, UserRound } from 'lucide-react'
import { Commit, Repo, SiteTemplate, User } from '@/types/Index'

// Dados de exemplo usados enquanto a integração com o GitHub não existe.
// Quando a API entrar, apenas lib/repos-store.tsx deve deixar de usar este arquivo.

export const MOCK_USER: User = {
  name: 'João Silva',
  login: 'joaosilva',
  avatar_url: '',
}

export const MOCK_REPOS: Repo[] = [
  {
    id: 1,
    name: 'meu-portfolio',
    full_name: 'joaosilva/meu-portfolio',
    description: 'Meu site pessoal',
    html_url: 'https://github.com/joaosilva/meu-portfolio',
    private: false,
    updated_at: '2024-01-12T10:00:00Z',
    default_branch: 'main',
    branches: ['main', 'gh-pages', 'dev'],
    pagesEnabled: true,
    pagesUrl: 'https://joaosilva.github.io/meu-portfolio',
    pagesSource: { branch: 'main', path: '/' },
    pagesStatus: 'built',
    httpsEnforced: true,
  },
  {
    id: 2,
    name: 'landing-page',
    full_name: 'joaosilva/landing-page',
    description: 'Landing page de produto',
    html_url: 'https://github.com/joaosilva/landing-page',
    private: false,
    updated_at: '2024-01-10T08:00:00Z',
    default_branch: 'main',
    branches: ['main', 'docs-site'],
    pagesEnabled: false,
  },
  {
    id: 3,
    name: 'blog',
    full_name: 'joaosilva/blog',
    description: null,
    html_url: 'https://github.com/joaosilva/blog',
    private: true,
    updated_at: '2024-01-08T14:00:00Z',
    default_branch: 'master',
    branches: ['master'],
    pagesEnabled: false,
  },
]

export const MOCK_COMMITS: Commit[] = [
  { sha: 'a1b2c3d', commit: { message: 'Atualiza index.html', author: { date: '2024-01-12T15:30:00Z' } } },
  { sha: 'e4f5g6h', commit: { message: 'Adiciona estilo ao header', author: { date: '2024-01-11T12:00:00Z' } } },
  { sha: 'i7j8k9l', commit: { message: 'Primeiro commit', author: { date: '2024-01-10T10:00:00Z' } } },
]

export const MOCK_TEMPLATES: SiteTemplate[] = [
  {
    id: 'blank',
    name: 'Em branco',
    description: 'Um index.html mínimo para começar do zero.',
    icon: FileCode,
  },
  {
    id: 'portfolio',
    name: 'Portfólio',
    description: 'Apresentação pessoal com projetos e contato.',
    icon: UserRound,
  },
  {
    id: 'landing',
    name: 'Landing page',
    description: 'Página de produto com chamada para ação.',
    icon: LayoutTemplate,
  },
]
