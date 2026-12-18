'use client'

import { useSearchParams } from 'next/navigation'

// No export estático não há rota dinâmica: o repositório vem de ?name=.
// Precisa estar sob <Suspense> (garantido pelo layout de /user/site).
export function useSiteName() {
  return useSearchParams().get('name') ?? ''
}
