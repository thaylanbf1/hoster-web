import { SiteTemplate } from '@/types/Index'

interface TemplateCardProps {
  template: SiteTemplate
  selected: boolean
  onSelect: (id: string) => void
}

const TemplateCard = ({ template, selected, onSelect }: TemplateCardProps) => {
  const Icon = template.icon
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(template.id)}
      className={`rounded-xl border p-4 text-left transition ${
        selected ? 'border-gray-900 ring-2 ring-gray-900' : 'border-gray-200 hover:border-gray-400'
      } bg-white`}
    >
      <Icon className="mb-2 h-5 w-5 text-gray-600" />
      <p className="text-sm font-semibold text-gray-800">{template.name}</p>
      <p className="mt-0.5 text-xs text-gray-400">{template.description}</p>
    </button>
  )
}

export default TemplateCard
