import { User } from '@/types/Index'
import Image from 'next/image'

interface HeaderProps {
  isLoggedIn: boolean
  user?: User
  onLogin: () => void
}

const Header = ({ isLoggedIn, user, onLogin }: HeaderProps) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">

        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-800">
            Hoster<span className="text-black">Web</span>
          </h1>
        </div>

        {!isLoggedIn ? (
          <button
            onClick={onLogin}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            Login com GitHub
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">
              Olá, <span className="font-medium">{user?.login}</span>
            </span>
            {user?.avatar_url ? (
              <Image
                src={user.avatar_url}
                alt={user.name ?? user.login}
                width={36}
                height={36}
                className="rounded-full"
              />
            ) : (
              <div className="w-9 h-9 bg-linear-to-r from-gray-700 to-gray-400 rounded-full" />
            )}
          </div>
        )}

      </div>
    </header>
  )
}

export default Header