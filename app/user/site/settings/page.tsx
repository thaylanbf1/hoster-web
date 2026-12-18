'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import PagesSourceFields from '@/components/PagesSourceFields'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import Skeleton from '@/components/ui/Skeleton'
import { useCurrentUser } from '@/lib/auth/auth-store'
import { errorMessage } from '@/lib/github/errors'
import { useBranches, useDisablePages, usePages, useRepo, useUpdatePages } from '@/lib/queries'
import { useSiteName } from '@/lib/use-site-name'
import { PagesInfo, PagesSource, Repo } from '@/types/Index'

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="bg-white rounded-xl border border-gray-200 p-5">
    <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
    {children}
  </section>
)

const SaveButton = ({ saving, saved, onClick, disabled, error }: {
  saving: boolean
  saved: boolean
  onClick: () => void
  disabled?: boolean
  error?: string | null
}) => (
  <>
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
    {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
  </>
)

export default function RepoSettingsPage() {
  const name = useSiteName()
  const { data: repo } = useRepo(name)
  const pagesQuery = usePages(name, !!repo?.has_pages)
  if (!repo) return null

  if (!repo.has_pages) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
        Ative o GitHub Pages na aba Visão geral para acessar as configurações.
      </div>
    )
  }

  if (pagesQuery.isPending) return <Skeleton className="h-40 w-full" />
  if (pagesQuery.isError || !pagesQuery.data) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-5 text-sm text-red-600">
        {pagesQuery.isError ? errorMessage(pagesQuery.error) : 'GitHub Pages não está ativo.'}
      </div>
    )
  }

  const pages = pagesQuery.data
  return (
    <div className="space-y-4">
      {pages.build_type === 'workflow' ? (
        <Card title="Fonte de publicação">
          <p className="text-sm text-gray-500">
            Este site é publicado por um workflow do GitHub Actions. Altere a fonte nas configurações do
            repositório no GitHub.
          </p>
        </Card>
      ) : (
        // key: remonta o formulário quando a fonte salva muda.
        <SourceCard key={`${pages.source?.branch}${pages.source?.path}`} repo={repo} pages={pages} />
      )}
      <DomainCard key={pages.cname ?? ''} repo={repo} pages={pages} />
      <HttpsCard repo={repo} pages={pages} />
      <DangerCard repo={repo} />
    </div>
  )
}

function SourceCard({ repo, pages }: { repo: Repo; pages: PagesInfo }) {
  const branches = useBranches(repo.name)
  const update = useUpdatePages(repo.name)
  const current = pages.source ?? { branch: repo.default_branch, path: '/' as const }
  const [source, setSource] = useState<PagesSource>(current)
  const dirty = source.branch !== current.branch || source.path !== current.path

  return (
    <Card title="Fonte de publicação">
      {branches.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <PagesSourceFields
          branches={branches.data ?? [current.branch]}
          value={source}
          onChange={(v) => { setSource(v); update.reset() }}
          disabled={update.isPending}
        />
      )}
      <SaveButton
        saving={update.isPending}
        saved={update.isSuccess}
        onClick={() => update.mutate({ source })}
        disabled={!dirty}
        error={update.isError ? errorMessage(update.error, 'pages') : null}
      />
    </Card>
  )
}

function DomainCard({ repo, pages }: { repo: Repo; pages: PagesInfo }) {
  const { login } = useCurrentUser()
  const update = useUpdatePages(repo.name)
  const [domain, setDomain] = useState(pages.cname ?? '')
  const clean = domain.trim().toLowerCase()
  const valid = clean === '' || /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(clean)

  return (
    <Card title="Domínio personalizado">
      <input
        value={domain}
        onChange={(e) => { setDomain(e.target.value); update.reset() }}
        placeholder="www.meusite.com.br"
        disabled={update.isPending}
        className="w-full px-3 py-2 text-sm font-mono border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-gray-900"
      />
      {!valid && <p className="text-xs text-red-600 mt-1">Domínio inválido.</p>}
      <p className="text-xs text-gray-400 mt-2">
        No seu provedor de DNS, crie um registro <span className="font-mono">CNAME</span> apontando para{' '}
        <span className="font-mono">{login.toLowerCase()}.github.io</span>.
      </p>
      <SaveButton
        saving={update.isPending}
        saved={update.isSuccess}
        onClick={() => update.mutate({ cname: clean || null })}
        disabled={!valid || clean === (pages.cname ?? '')}
        error={update.isError ? errorMessage(update.error, 'pages') : null}
      />
    </Card>
  )
}

function HttpsCard({ repo, pages }: { repo: Repo; pages: PagesInfo }) {
  const update = useUpdatePages(repo.name)
  const enforced = !!pages.https_enforced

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
          disabled={update.isPending}
          onChange={() => update.mutate({ https_enforced: !enforced })}
          className="h-4 w-4"
        />
      </label>
      {update.isError && <p className="text-xs text-red-600 mt-2">{errorMessage(update.error, 'https')}</p>}
    </Card>
  )
}

function DangerCard({ repo }: { repo: Repo }) {
  const router = useRouter()
  const disable = useDisablePages(repo.name)
  const [open, setOpen] = useState(false)

  const confirm = () =>
    disable.mutate(undefined, {
      onSuccess: () => router.push('/user'),
    })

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
      {disable.isError && <p className="text-xs text-red-600 mt-2">{errorMessage(disable.error)}</p>}
      <ConfirmDialog
        open={open}
        title="Desativar GitHub Pages"
        description="O site deixará de ser publicado imediatamente."
        confirmText={repo.name}
        confirmLabel="Desativar"
        loading={disable.isPending}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </section>
  )
}
