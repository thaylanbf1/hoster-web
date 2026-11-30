'use client'

import { PagesPath, PagesSource } from '@/types/Index'

interface PagesSourceFieldsProps {
  branches: string[]
  value: PagesSource
  onChange: (value: PagesSource) => void
  disabled?: boolean
}

// Seletor de branch + pasta, compartilhado entre o modal de ativação e as configurações.
const PagesSourceFields = ({ branches, value, onChange, disabled }: PagesSourceFieldsProps) => (
  <div className="space-y-4">
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-500">Branch</label>
      <select
        value={value.branch}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, branch: e.target.value })}
        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-gray-900"
      >
        {branches.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>
    </div>
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-500">Pasta</label>
      <div className="flex gap-2">
        {(['/', '/docs'] as PagesPath[]).map((p) => (
          <label
            key={p}
            className={`flex flex-1 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
              value.path === p ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
            }`}
          >
            <input
              type="radio"
              name="pages-path"
              checked={value.path === p}
              disabled={disabled}
              onChange={() => onChange({ ...value, path: p })}
            />
            <span className="font-mono">{p === '/' ? '/ (raiz)' : '/docs'}</span>
          </label>
        ))}
      </div>
    </div>
  </div>
)

export default PagesSourceFields
