'use client'

import { useState } from 'react'
import { Globe, Lock } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import PagesSourceFields from '@/components/PagesSourceFields'
import { pagesUrlFor, useRepos } from '@/lib/repos-store'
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
  const { user, activatePages } = useRepos()
  const [source, setSource] = useState<PagesSource>({ branch: repo.default_branch, path: '/' })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    setSaving(true)
    try {
      await activatePages(repo.name, source)
      onClose()
      onActivated?.(repo)
    } finally {
      setSaving(false)
    }
  }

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
      ) : (
        <PagesSourceFields branches={repo.branches} value={source} onChange={setSource} disabled={saving} />
      )}

      <div className="mt-4 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{pagesUrlFor(user.login, repo.name)}</span>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100"
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={saving || repo.private}
          className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
        >
          {saving ? 'Ativando...' : 'Ativar Pages'}
        </button>
      </div>
    </>
  )
}

export default ActivatePagesModal
