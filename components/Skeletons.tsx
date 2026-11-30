import Skeleton from '@/components/ui/Skeleton'

export const RepoListSkeleton = () => (
  <div className="space-y-3" aria-busy="true" aria-label="Carregando repositórios">
    {[0, 1, 2].map((i) => (
      <div key={i} className="rounded-xl border border-gray-200 bg-white px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-7 w-24" />
        </div>
        <Skeleton className="mt-3 h-3 w-32" />
      </div>
    ))}
  </div>
)

export const RepoDetailSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Carregando repositório">
    <Skeleton className="h-8 w-full" />
    <Skeleton className="h-28 w-full" />
    <Skeleton className="h-40 w-full" />
    <Skeleton className="h-40 w-full" />
  </div>
)
