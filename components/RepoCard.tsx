import { Repo } from "@/types/Index";
import {ExternalLink, Globe, Lock, Unlock,ChevronRight} from 'lucide-react'
import Link from "next/link";

interface RepoCardsProps {
    repo: Repo,
    onActivatePages: (repo:Repo) => void,
    activating: boolean
}



const RepoCard = ({repo, onActivatePages, activating}:RepoCardsProps) => {
  return (
     <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 hover:shadow-sm transition">
      <div className="flex items-center justify-between">
 
        <div className="flex items-center gap-3 min-w-0">
          {repo.private ? (
            <Lock className="w-4 h-4 text-gray-400 shrink-0" />
          ) : (
            <Unlock className="w-4 h-4 text-gray-400 shrink-0" />
          )}
 
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">{repo.name}</p>
            {repo.description && (
              <p className="text-xs text-gray-400 truncate mt-0.5">{repo.description}</p>
            )}
          </div>
        </div>
 
        <div className="flex items-center gap-2 shrink-0 ml-4">
          {repo.pagesEnabled ? (
            <>
              <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                <Globe className="w-3 h-3" />
                Pages ativo
              </span>
              {repo.pagesUrl && (
                <a
                  href={repo.pagesUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition"
                  title="Ver site"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <Link
                href={`/user/${repo.name}`}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition"
                title="Ver detalhes"
              >
                <ChevronRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <button
              onClick={() => onActivatePages(repo)}
              disabled={activating}
              className="text-xs font-medium bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-gray-700 transition disabled:opacity-50"
            >
              {activating ? 'Ativando...' : 'Ativar Pages'}
            </button>
          )}
        </div>
 
      </div>
 
      <p className="text-xs text-gray-300 mt-3">
        Atualizado em {new Date(repo.updated_at).toLocaleDateString('pt-BR')}
      </p>
    </div>
  )
}

export default RepoCard