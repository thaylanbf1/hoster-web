'use client'

import { useState } from 'react'
import { Globe, Lock } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import PagesSourceFields from '@/components/PagesSourceFields'
import Skeleton from '@/components/ui/Skeleton'
import { useCurrentUser } from '@/lib/auth/auth-store'
import { errorMessage } from '@/lib/github/errors'
import { pagesUrlFor, useActivatePages, useBranches } from '@/lib/queries'
import { PagesSource, Repo } from '@/types/Index'

interface ActivatePagesModalProps {
  repo: Repo | null
  onClose: () => void
  onActivated?: (repo: Repo) => void
}

const ActivatePagesModal = ({ repo, onClose, onActivated }: ActivatePagesModalProps) => {
  // Remonta o formulário a cada repositório para resetar o estado local.
  return (
    <Modal open={!!repo} title="Ativar GitHub Pages" onClose={onClose}>
      {repo && <Form key={repo.id} repo={repo} onClose={onClose} onActivated={onActivated} />}
    </Modal>
  )
}

const Form = ({
  repo,
  onClose,
  onActivated,
}: {
  repo: Repo
  onClose: () => void
  onActivated?: (repo: Repo) => void
}) => {
  const { login } = useCurrentUser()
  const branches = useBranches(repo.name, !repo.private)
  const activate = useActivatePages()
  const [source, setSource] = useState<PagesSource>({ branch: repo.default_branch, path: '/' })

  const handleSubmit = () =>
    activate.mutate(
      { name: repo.name, source },
      {
        onSuccess: () => {
          onClose()
          onActivated?.(repo)
        },
      },
    )

  return (
    <>
      <p className="mb-4 text-sm text-gray-500">
        Repositório <span className="font-mono font-semibold text-gray-800">{repo.name}</span>
      </p>

      {repo.private ? (
        <div className="mb-4 flex items-start gap-2 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          Pages gratuito exige repositório público. Torne este repositório público no GitHub para continuar.
        </div>
      ) : branches.isPending ? (
        <Skeleton className="h-28 w-full" />
      ) : branches.isError ? (
        <p className="text-sm text-red-600">{errorMessage(branches.error)}</p>
      ) : (
        <PagesSourceFields
          branches={branches.data.length ? branches.data : [repo.default_branch]}
          value={source}
          onChange={setSource}
          disabled={activate.isPending}
        />
      )}

      <div className="mt-4 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{pagesUrlFor(login, repo.name)}</span>
      </div>

      {activate.isError && (
        <p className="mt-3 text-sm text-red-600">{errorMessage(activate.error, 'pages')}</p>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100"
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={activate.isPending || repo.private || branches.isPending}
          className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
        >
          {activate.isPending ? 'Ativando...' : 'Ativar Pages'}
        </button>
      </div>
    </>
  )
}

export default ActivatePagesModal
