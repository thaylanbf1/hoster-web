'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import PagesSourceFields from '@/components/PagesSourceFields'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useRepos } from '@/lib/repos-store'
import { PagesSource, Repo } from '@/types/Index'

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="bg-white rounded-xl border border-gray-200 p-5">
    <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
    {children}
  </section>
)

const SaveButton = ({ saving, saved, onClick, disabled }: {
  saving: boolean
  saved: boolean
  onClick: () => void
  disabled?: boolean
}) => (
  <div className="flex items-center gap-3 mt-4">
    <button
      onClick={onClick}
      disabled={saving || disabled}
      className="text-sm font-medium bg-gray-900 text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition disabled:opacity-50"
    >
      {saving ? 'Salvando...' : 'Salvar'}
    </button>
    {saved && !saving && (
      <span className="flex items-center gap-1 text-xs text-green-600">
        <Check className="w-3.5 h-3.5" /> Salvo
      </span>
    )}
  </div>
)

export default function RepoSettingsPage() {
  const { repo: repoName } = useParams<{ repo: string }>()
  const { getRepo } = useRepos()
  const repo = getRepo(repoName)
  if (!repo) return null

  if (!repo.pagesEnabled) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
        Ative o GitHub Pages na aba Visão geral para acessar as configurações.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <SourceCard repo={repo} />
      <DomainCard repo={repo} />
      <HttpsCard repo={repo} />
      <DangerCard repo={repo} />
    </div>
  )
}

function SourceCard({ repo }: { repo: Repo }) {
  const { updatePages } = useRepos()
  const current = repo.pagesSource ?? { branch: repo.default_branch, path: '/' as const }
  const [source, setSource] = useState<PagesSource>(current)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const dirty = source.branch !== current.branch || source.path !== current.path

  const save = async () => {
    setSaving(true)
    setSaved(false)
    try {
      await updatePages(repo.name, { pagesSource: source })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Fonte de publicação">
      <PagesSourceFields
        branches={repo.branches}
        value={source}
        onChange={(v) => { setSource(v); setSaved(false) }}
        disabled={saving}
      />
      <SaveButton saving={saving} saved={saved} onClick={save} disabled={!dirty} />
    </Card>
  )
}

function DomainCard({ repo }: { repo: Repo }) {
  const { updatePages } = useRepos()
  const [domain, setDomain] = useState(repo.customDomain ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const clean = domain.trim().toLowerCase()
  const valid = clean === '' || /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(clean)

  const save = async () => {
    setSaving(true)
    setSaved(false)
    try {
      await updatePages(repo.name, { customDomain: clean || undefined })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Domínio personalizado">
      <input
        value={domain}
        onChange={(e) => { setDomain(e.target.value); setSaved(false) }}
        placeholder="www.meusite.com.br"
        disabled={saving}
        className="w-full px-3 py-2 text-sm font-mono border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-gray-900"
      />
      {!valid && <p className="text-xs text-red-600 mt-1">Domínio inválido.</p>}
      <p className="text-xs text-gray-400 mt-2">
        No seu provedor de DNS, crie um registro <span className="font-mono">CNAME</span> apontando para{' '}
        <span className="font-mono">{repo.pagesUrl ? new URL(repo.pagesUrl).hostname.split('.').slice(-3).join('.') : 'github.io'}</span>.
      </p>
      <SaveButton
        saving={saving}
        saved={saved}
        onClick={save}
        disabled={!valid || clean === (repo.customDomain ?? '')}
      />
    </Card>
  )
}

function HttpsCard({ repo }: { repo: Repo }) {
  const { updatePages } = useRepos()
  const [saving, setSaving] = useState(false)
  const enforced = !!repo.httpsEnforced

  const toggle = async () => {
    setSaving(true)
    try {
      await updatePages(repo.name, { httpsEnforced: !enforced })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Segurança">
      <label className="flex items-center justify-between gap-4 text-sm text-gray-700">
        <span>
          Forçar HTTPS
          <span className="block text-xs text-gray-400">Redireciona todo acesso HTTP para HTTPS.</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={enforced}
          disabled={saving}
          onChange={toggle}
          className="h-4 w-4"
        />
      </label>
    </Card>
  )
}

function DangerCard({ repo }: { repo: Repo }) {
  const router = useRouter()
  const { disablePages } = useRepos()
  const [open, setOpen] = useState(false)
  const [working, setWorking] = useState(false)

  const confirm = async () => {
    setWorking(true)
    try {
      await disablePages(repo.name)
      router.push('/user')
    } catch {
      setWorking(false)
    }
  }

  return (
    <section className="bg-white rounded-xl border border-red-200 p-5">
      <h3 className="text-sm font-semibold text-red-700 mb-1">Zona de perigo</h3>
      <p className="text-xs text-gray-500 mb-4">
        Desativar o Pages tira o site do ar. O repositório e os arquivos continuam no GitHub.
      </p>
      <button
        onClick={() => setOpen(true)}
        className="text-sm font-medium text-red-600 border border-red-300 px-3 py-2 rounded-lg hover:bg-red-50 transition"
      >
        Desativar GitHub Pages
      </button>
      <ConfirmDialog
        open={open}
        title="Desativar GitHub Pages"
        description="O site deixará de ser publicado imediatamente."
        confirmText={repo.name}
        confirmLabel="Desativar"
        loading={working}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </section>
  )
}
