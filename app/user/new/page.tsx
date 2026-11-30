'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import TemplateCard from '@/components/TemplateCard'
import { MOCK_TEMPLATES } from '@/lib/mocks'
import { useRepos } from '@/lib/repos-store'

const NAME_RE = /^[a-z0-9][a-z0-9._-]*$/

export default function NewSitePage() {
  const router = useRouter()
  const { repos, createRepo } = useRepos()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [templateId, setTemplateId] = useState(MOCK_TEMPLATES[0].id)
  const [enablePages, setEnablePages] = useState(true)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)

  let error: string | null = null
  if (!name) error = 'Informe um nome.'
  else if (!NAME_RE.test(name)) error = 'Use apenas letras minúsculas, números, ponto, hífen e sublinhado.'
  else if (repos.some((r) => r.name === name)) error = 'Você já tem um repositório com esse nome.'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (error) return
    setSaving(true)
    try {
      const repo = await createRepo({ name, description, templateId, enablePages })
      router.push(`/user/${repo.name}`)
    } catch {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/user" className="p-1.5 rounded-lg hover:bg-gray-200 transition" aria-label="Voltar">
          <ChevronLeft className="w-4 h-4 text-gray-500" />
        </Link>
        <h2 className="text-xl font-bold text-gray-900">Criar site</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
        <div>
          <label htmlFor="name" className="block text-xs font-medium text-gray-500 mb-1">
            Nome do repositório
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value.trim())}
            onBlur={() => setTouched(true)}
            placeholder="meu-site"
            disabled={saving}
            className="w-full px-3 py-2 text-sm font-mono border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-gray-900"
          />
          {touched && error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>

        <div>
          <label htmlFor="desc" className="block text-xs font-medium text-gray-500 mb-1">
            Descrição <span className="text-gray-300">(opcional)</span>
          </label>
          <input
            id="desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={saving}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        <div>
          <p className="text-xs font-medium text-gray-500 mb-2">Template inicial</p>
          <div role="radiogroup" className="grid sm:grid-cols-3 gap-3">
            {MOCK_TEMPLATES.map((t) => (
              <TemplateCard key={t.id} template={t} selected={templateId === t.id} onSelect={setTemplateId} />
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={enablePages}
            onChange={(e) => setEnablePages(e.target.checked)}
            disabled={saving}
          />
          Ativar GitHub Pages automaticamente
        </label>

        <div className="flex justify-end gap-2">
          <Link href="/user" className="px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition">
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition disabled:opacity-50"
          >
            {saving ? 'Criando...' : 'Criar site'}
          </button>
        </div>
      </form>
    </div>
  )
}
