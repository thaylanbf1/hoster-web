'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, ChevronLeft, Loader2 } from 'lucide-react'
import TemplateCard from '@/components/TemplateCard'
import { errorMessage } from '@/lib/github/errors'
import { CreateSiteError, CreateStep, siteHref, useCreateSite, useRepoList } from '@/lib/queries'
import { TEMPLATES } from '@/lib/templates'

const NAME_RE = /^[a-z0-9][a-z0-9._-]*$/

const STEP_LABELS: Record<CreateStep, string> = {
  repo: 'Criando repositório',
  files: 'Enviando arquivos do template',
  pages: 'Ativando GitHub Pages',
}

export default function NewSitePage() {
  const router = useRouter()
  const { data: repos } = useRepoList()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id)
  const [enablePages, setEnablePages] = useState(true)
  const [touched, setTouched] = useState(false)
  const [step, setStep] = useState<CreateStep | null>(null)
  const create = useCreateSite(setStep)
  const saving = create.isPending

  let error: string | null = null
  if (!name) error = 'Informe um nome.'
  else if (name.length > 100) error = 'Use no máximo 100 caracteres.'
  else if (!NAME_RE.test(name)) error = 'Use apenas letras minúsculas, números, ponto, hífen e sublinhado.'
  else if (repos?.some((r) => r.name.toLowerCase() === name)) error = 'Você já tem um repositório com esse nome.'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (error) return
    create.mutate(
      { name, description, templateId, enablePages },
      { onSuccess: (repo) => router.push(siteHref(repo.name)) },
    )
  }

  const failure = create.error instanceof CreateSiteError ? create.error : null
  const steps: CreateStep[] = enablePages ? ['repo', 'files', 'pages'] : ['repo', 'files']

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
            onChange={(e) => setName(e.target.value.trim().toLowerCase())}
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
            {TEMPLATES.map((t) => (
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
        <p className="-mt-3 text-xs text-gray-400">O repositório será criado como público no seu GitHub.</p>

        {(saving || failure) && step && (
          <ol className="space-y-1.5 rounded-lg bg-gray-50 p-3 text-sm">
            {steps.map((s) => {
              const idx = steps.indexOf(s)
              const cur = steps.indexOf(step)
              const done = idx < cur
              const active = idx === cur
              const failed = active && !!failure
              return (
                <li
                  key={s}
                  className={`flex items-center gap-2 ${
                    failed ? 'text-red-600' : done || active ? 'text-gray-800' : 'text-gray-400'
                  }`}
                >
                  {done ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : active && saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="inline-block h-4 w-4" />
                  )}
                  {STEP_LABELS[s]}
                </li>
              )
            })}
          </ol>
        )}

        {failure && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <p>{errorMessage(failure.cause, failure.step === 'repo' ? 'repo' : 'pages')}</p>
            {failure.repoCreated && (
              <p className="mt-2 text-xs">
                O repositório já foi criado.{' '}
                <Link href={siteHref(name)} className="font-medium underline">
                  Abrir mesmo assim
                </Link>
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Link href="/user" className="px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition">
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving || !!failure?.repoCreated}
            className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition disabled:opacity-50"
          >
            {saving ? 'Criando...' : 'Criar site'}
          </button>
        </div>
      </form>
    </div>
  )
}
