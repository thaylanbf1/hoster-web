'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink, LogOut, Plus } from 'lucide-react'
import { useAuth } from '@/lib/auth/auth-store'
import { User } from '@/types/Index'

const UserMenu = ({ user }: { user: User }) => {
  const router = useRouter()
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const itemClass =
    'flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50'

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full transition hover:opacity-80"
      >
        <span className="hidden text-sm text-gray-600 sm:inline">
          Olá, <span className="font-medium">{user.login}</span>
        </span>
        {user.avatar_url ? (
          <Image
            src={user.avatar_url}
            alt={user.name ?? user.login}
            width={36}
            height={36}
            className="rounded-full"
          />
        ) : (
          <div className="h-9 w-9 rounded-full bg-linear-to-r from-gray-700 to-gray-400" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
        >
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-semibold text-gray-800">{user.name ?? user.login}</p>
            <p className="text-xs text-gray-400">@{user.login}</p>
          </div>
          <a
            href={`https://github.com/${user.login}`}
            target="_blank"
            rel="noreferrer"
            className={itemClass}
            role="menuitem"
          >
            <ExternalLink className="h-4 w-4 text-gray-400" />
            Ver perfil no GitHub
          </a>
          <Link href="/user/new" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
            <Plus className="h-4 w-4 text-gray-400" />
            Criar site
          </Link>
          <button onClick={handleLogout} className={`${itemClass} border-t border-gray-100`} role="menuitem">
            <LogOut className="h-4 w-4 text-gray-400" />
            Sair
          </button>
        </div>
      )}
    </div>
  )
}

export default UserMenu
