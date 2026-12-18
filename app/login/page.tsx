'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink, KeyRound, ShieldCheck } from 'lucide-react'
import Header from '@/components/Header'
import { useAuth } from '@/lib/auth/auth-store'
import { errorMessage } from '@/lib/github/errors'

// Sem backend não há OAuth (a troca do código exige client_secret e o endpoint não tem CORS),
// então o acesso é por token pessoal. O GitHub aceita parâmetros na URL para pré-preencher o token.
const FINE_GRAINED_URL =
  'https://github.com/settings/personal-access-tokens/new?' +
  new URLSearchParams({
    name: 'Hoster Web',
    description: 'Gerenciar sites do GitHub Pages pelo Hoster Web',
    expires_in: '90',
    administration: 'write',
    contents: 'write',
    pages: 'write',
    metadata: 'read',
  })

const CLASSIC_URL =
  'https://github.com/settings/tokens/new?' +
  new URLSearchParams({ scopes: 'repo', description: 'Hoster Web' })

const PERMISSIONS = [
  ['Administration', 'Leitura e escrita', 'criar repositórios'],
  ['Contents', 'Leitura e escrita', 'enviar os arquivos do template'],
  ['Pages', 'Leitura e escrita', 'ativar e configurar o GitHub Pages'],
  ['Metadata', 'Somente leitura', 'listar repositórios (obrigatória)'],
]

export default function LoginPage() {
  const router = useRouter()
  const { state, login } = useAuth()
  const [token, setToken] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (state.status === 'authenticated') router.replace('/user')
  }, [state.status, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = token.trim()
    if (!value) return setError('Cole o seu token.')
    setChecking(true)
    setError(null)
    try {
      await login(value, remember)
      router.replace('/user')
    } catch (err) {
      setError(errorMessage(err))
      setChecking(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header isLoggedIn={false} />
      <div className="max-w-xl mx-auto px-4 py-10 space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Entrar com GitHub</h2>
          <p className="text-sm text-gray-500 mt-1">
            O Hoster Web roda inteiro no seu navegador e conversa direto com a API do GitHub. Para isso, ele
            precisa de um token de acesso seu.
          </p>
        </div>

        <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <p className="text-sm font-semibold text-gray-700">1. Gere um token no GitHub</p>
          <a
            href={FINE_GRAINED_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
          >
            Criar token no GitHub
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <p className="text-xs text-gray-500">
            Em <strong>Repository access</strong>, escolha <strong>All repositories</strong>. Confira se as
            permissões abaixo estão marcadas:
          </p>
          <table className="w-full text-xs">
            <tbody className="divide-y divide-gray-100">
              {PERMISSIONS.map(([perm, level, why]) => (
                <tr key={perm}>
                  <td className="py-1.5 font-mono text-gray-800">{perm}</td>
                  <td className="py-1.5 text-gray-600">{level}</td>
                  <td className="py-1.5 text-gray-400">{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-gray-400">
            Prefere um token clássico?{' '}
            <a href={CLASSIC_URL} target="_blank" rel="noreferrer" className="underline">
              Crie um com o escopo <span className="font-mono">repo</span>
            </a>
            .
          </p>
        </section>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <label htmlFor="token" className="block text-sm font-semibold text-gray-700">
            2. Cole o token aqui
          </label>
          <div className="relative">
            <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="token"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="github_pat_..."
              disabled={checking}
              className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Lembrar de mim neste navegador
          </label>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Link href="/" className="px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition">
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={checking}
              className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition disabled:opacity-50"
            >
              {checking ? 'Verificando...' : 'Entrar'}
            </button>
          </div>
        </form>

        <div className="flex items-start gap-2 text-xs text-gray-500">
          <ShieldCheck className="w-4 h-4 shrink-0 text-gray-400" />
          <p>
            O token fica só no seu navegador e é enviado apenas para <span className="font-mono">api.github.com</span>.
            Sem &quot;Lembrar de mim&quot;, ele é apagado quando você fecha a aba. Você pode revogá-lo a qualquer
            momento nas configurações do GitHub.
          </p>
        </div>
      </div>
    </div>
  )
}
