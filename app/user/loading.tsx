import { RepoListSkeleton } from '@/components/Skeletons'

export default function Loading() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <RepoListSkeleton />
    </div>
  )
}
