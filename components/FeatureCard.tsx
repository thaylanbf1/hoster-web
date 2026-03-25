import { LucideIcon } from 'lucide-react'

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  color: string
}

const FeatureCard = ({ icon:Icon, title, description, color }: FeatureCardProps) => {
  return (
    <div className="p-6 rounded-2xl shadow-sm border border-gray-100 bg-white hover:shadow-md transition">
      <div className="w-12 h-12 bg-[#7e69864b] rounded-lg flex items-center justify-center mx-auto mb-4">
        <Icon className="w-6 h-6" style={{ color }} />
      </div>
      <h3 className="font-semibold mb-2 text-lg text-gray-800">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  )
}

export default FeatureCard