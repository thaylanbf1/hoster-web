import Link from 'next/link'

export default function RepoNotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <h2 className="text-lg font-semibold text-gray-900">Repositório não encontrado</h2>
      <p className="text-sm text-gray-500 mt-1 mb-4">Ele não existe ou você não tem acesso.</p>
      <Link
        href="/user"
        className="inline-block text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
      >
        Voltar para meus repositórios
      </Link>
    </div>
  )
}
