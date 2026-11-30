'use client'

export default function UserError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <h2 className="text-lg font-semibold text-gray-900">Algo deu errado</h2>
      <p className="text-sm text-gray-500 mt-1 mb-4">Não foi possível carregar esta página.</p>
      <button
        onClick={reset}
        className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
      >
        Tentar novamente
      </button>
    </div>
  )
}
