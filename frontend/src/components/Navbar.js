'use client'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { LogOut, Home, User, Shield, Menu, X } from 'lucide-react'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    } else {
      setUser(null)
    }
  }, [pathname])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setMenuOpen(false)
    if (pathname.includes('/borrower')) {
      router.push('/borrower/login')
    } else if (pathname.includes('/admin')) {
      router.push('/admin/login')
    } else {
      router.push('/')
    }
  }

  const isAdmin = user?.role === 'admin'
  const dashboardLink = isAdmin ? '/admin/dashboard' : '/borrower/dashboard'

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <Home size={20} className="text-blue-600" />
          <span>LoanManager</span>
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-gray-600 hover:text-gray-900"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <Link href={dashboardLink} className="text-gray-600 hover:text-gray-900 transition text-sm font-medium">
                Dashboard
              </Link>
              <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-lg">
                {isAdmin ? (
                  <Shield size={14} className="text-gray-600" />
                ) : (
                  <User size={14} className="text-gray-600" />
                )}
                <span className="text-sm text-gray-700">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition text-sm font-medium"
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/borrower/login" className="text-gray-600 hover:text-gray-900 transition text-sm font-medium">
                Borrower Login
              </Link>
              <Link href="/admin/login" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-1.5 rounded-lg transition text-sm">
                Admin Login
              </Link>
            </>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden mt-3 flex flex-col gap-2 border-t border-gray-200 pt-3">
          {user ? (
            <>
              <Link href={dashboardLink} onClick={() => setMenuOpen(false)} className="text-gray-600 hover:text-gray-900 py-1.5 text-sm font-medium">
                Dashboard
              </Link>
              <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
                {isAdmin ? <Shield size={14} /> : <User size={14} />}
                <span className="text-sm text-gray-700">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="text-left text-gray-600 hover:text-red-600 py-1.5 text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/borrower/login" onClick={() => setMenuOpen(false)} className="text-gray-600 hover:text-gray-900 py-1.5 text-sm font-medium">
                Borrower Login
              </Link>
              <Link href="/admin/login" onClick={() => setMenuOpen(false)} className="bg-blue-600 text-white font-medium px-4 py-2 rounded-lg text-sm text-center">
                Admin Login
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}