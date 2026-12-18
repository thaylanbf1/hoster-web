import { FileCode, LayoutTemplate, UserRound } from 'lucide-react'
import type { SiteTemplate, TemplateFile } from '@/types/Index'

// Os arquivos de cada template ficam em public/templates/<id>/, listados em manifest.json.
// Marcadores substituídos ao criar o site: {{SITE_NAME}}, {{DESCRIPTION}}, {{LOGIN}}.

export const TEMPLATES: SiteTemplate[] = [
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

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function loadTemplateFiles(
  id: string,
  vars: { siteName: string; description: string; login: string },
): Promise<TemplateFile[]> {
  const root = `${basePath}/templates/${encodeURIComponent(id)}`
  const res = await fetch(`${root}/manifest.json`)
  if (!res.ok) throw new Error(`Template "${id}" não encontrado.`)
  const manifest: { files: string[] } = await res.json()

  return Promise.all(
    manifest.files.map(async (path) => {
      const r = await fetch(`${root}/${path}`)
      if (!r.ok) throw new Error(`Falha ao carregar ${path} do template.`)
      const content = (await r.text())
        .replaceAll('{{SITE_NAME}}', escapeHtml(vars.siteName))
        .replaceAll('{{DESCRIPTION}}', escapeHtml(vars.description || vars.siteName))
        .replaceAll('{{LOGIN}}', escapeHtml(vars.login))
      return { path, content }
    }),
  )
}
