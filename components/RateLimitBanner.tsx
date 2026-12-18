'use client'

import { useSyncExternalStore } from 'react'
import { AlertTriangle } from 'lucide-react'
import { getRateLimit, subscribeRateLimit } from '@/lib/github/client'

const WARN_BELOW = 100

// Aviso quando o limite de requisições do GitHub (5000/h por token) está acabando.
export default function RateLimitBanner() {
  const rate = useSyncExternalStore(subscribeRateLimit, getRateLimit, () => null)
  if (!rate || rate.remaining >= WARN_BELOW) return null

  const reset = new Date(rate.reset * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return (
    <div className="bg-yellow-50 border-b border-yellow-200 text-yellow-800 text-xs">
      <div className="max-w-3xl mx-auto px-4 py-2 flex items-center gap-2">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Restam {rate.remaining} de {rate.limit} requisições à API do GitHub. O limite renova às {reset}.
      </div>
    </div>
  )
}
