import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 text-center">
      <div>
        <p className="text-5xl font-bold text-gray-300">404</p>
        <h1 className="text-lg font-semibold text-gray-900 mt-2">Página não encontrada</h1>
        <Link
          href="/"
          className="inline-block mt-4 text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
        >
          Ir para o início
        </Link>
      </div>
    </div>
  )
}
