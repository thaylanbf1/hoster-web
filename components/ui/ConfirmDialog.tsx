'use client'

import { useState } from 'react'
import Modal from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmText: string // texto que o usuário precisa digitar
  confirmLabel: string
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

const ConfirmDialog = ({
  open,
  title,
  description,
  confirmText,
  confirmLabel,
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) => {
  const [typed, setTyped] = useState('')

  const handleClose = () => {
    setTyped('')
    onClose()
  }

  return (
    <Modal open={open} title={title} onClose={handleClose}>
      <p className="mb-4 text-sm text-gray-600">{description}</p>
      <label className="mb-1 block text-xs text-gray-500">
        Digite <span className="font-mono font-semibold text-gray-800">{confirmText}</span> para confirmar
      </label>
      <input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        className="mb-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-600"
      />
      <div className="flex justify-end gap-2">
        <button
          onClick={handleClose}
          className="rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100"
        >
          Cancelar
        </button>
        <button
          onClick={onConfirm}
          disabled={typed !== confirmText || loading}
          className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? 'Aguarde...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
