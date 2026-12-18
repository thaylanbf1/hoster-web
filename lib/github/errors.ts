import { GitHubError } from '@/lib/github/client'

// Converte erros do GitHub em mensagens em português para a interface.
export function errorMessage(e: unknown, context?: 'pages' | 'https' | 'repo'): string {
  if (!(e instanceof GitHubError)) {
    if (e instanceof TypeError) return 'Sem conexão com o GitHub. Verifique sua internet.'
    return e instanceof Error ? e.message : 'Erro inesperado.'
  }

  const detail = [e.message, ...(e.errors?.map((x) => x.message ?? x.code) ?? [])]
    .join(' ')
    .toLowerCase()

  switch (e.status) {
    case 401:
      return 'Token inválido ou expirado. Entre novamente.'
    case 403:
      if (detail.includes('rate limit'))
        return 'Limite de requisições do GitHub atingido. Aguarde alguns minutos.'
      return 'Seu token não tem permissão para esta ação. Confira as permissões do token.'
    case 404:
      return 'Recurso não encontrado ou sem acesso com este token.'
    case 409:
      return 'O GitHub ainda está preparando o repositório. Tente novamente em instantes.'
    case 422:
      if (context === 'https' || detail.includes('certificate'))
        return 'O certificado HTTPS ainda está sendo emitido. Tente novamente em alguns minutos.'
      if (context === 'repo' && detail.includes('already exists'))
        return 'Você já tem um repositório com esse nome.'
      if (context === 'pages' && (detail.includes('private') || detail.includes('plan')))
        return 'GitHub Pages em repositório privado exige um plano pago.'
      if (detail.includes('cname') || detail.includes('domain'))
        return 'Domínio inválido ou já usado em outro site.'
      return `O GitHub recusou a operação: ${e.message}`
    default:
      return `Erro do GitHub (${e.status}): ${e.message}`
  }
}
