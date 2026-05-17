import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('currentUser') || 'null')
  } catch {
    return null
  }
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  )
}

export default function Navbar() {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = getCurrentUser()
  const isConnected = Boolean(user?.email)

  useEffect(() => {
    if (!mobileOpen) return
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [mobileOpen])

  const closeMobile = () => setMobileOpen(false)

  const logout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('auth_token')
    closeMobile()
    navigate('/')
  }

  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard'
  const navItemClass = ({ isActive }) =>
    `px-4 py-2 rounded-full transition-all duration-300 ${
      isActive ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`

  return (
    <header className="sticky top-0 z-50 bg-white px-4 py-3 dark:bg-slate-950">
      <div
        className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-lg dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex w-full items-center justify-between">
          <div className="shrink-0">
            <Link to="/" className="text-3xl font-bold text-cyan-700 dark:text-cyan-300">DiabPredict</Link>
          </div>

          <nav className="hidden min-w-0 items-center gap-6 lg:flex text-sm font-medium">
            <NavLink to="/" end className={navItemClass}>Accueil</NavLink>
            <NavLink to="/about" className={navItemClass}>À propos</NavLink>
            <NavLink to="/contact" className={navItemClass}>Contact</NavLink>
            {isConnected && <NavLink to="/history" className={navItemClass}>Historique</NavLink>}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {!isConnected ? (
              <>
                <Link to="/login" className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 active:scale-95 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">Se connecter</Link>
                <Link to="/register" className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 active:scale-95 bg-teal-600 text-white hover:bg-teal-500 shadow-md">Créer un compte</Link>
              </>
            ) : (
              <>
                <Link to={dashboardPath} className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 active:scale-95 bg-teal-600 text-white hover:bg-teal-500 shadow-md">Tableau de bord</Link>
                <button type="button" onClick={logout} className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 active:scale-95 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border dark:border-slate-700 dark:hover:bg-slate-700">
                  Déconnexion
                </button>
              </>
            )}
            <ThemeToggle className="rounded-full hover:-translate-y-0.5 active:scale-95" />
          </div>

          <button
            type="button"
            className="inline-flex lg:hidden items-center justify-center rounded-full p-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 transition-all duration-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Ouvrir le menu"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-auto mt-3 max-w-7xl lg:hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 shadow-lg px-4 py-4 space-y-2">
          <Link to="/" onClick={closeMobile} className="btn-soft w-full justify-center rounded-xl">Accueil</Link>
          <Link to="/about" onClick={closeMobile} className="btn-soft w-full justify-center rounded-xl">À propos</Link>
          <Link to="/contact" onClick={closeMobile} className="btn-soft w-full justify-center rounded-xl">Contact</Link>
          {isConnected && <Link to="/history" onClick={closeMobile} className="btn-soft w-full justify-center rounded-xl">Historique</Link>}
          {isConnected ? (
            <>
              <Link to={dashboardPath} onClick={closeMobile} className="btn-primary w-full justify-center rounded-xl">Tableau de bord</Link>
              <button type="button" onClick={logout} className="btn-soft w-full justify-center rounded-xl">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMobile} className="btn-soft w-full justify-center rounded-xl">Se connecter</Link>
              <Link to="/register" onClick={closeMobile} className="btn-primary w-full justify-center rounded-xl">Créer un compte</Link>
            </>
          )}
          <div className="w-full">
            <ThemeToggle className="w-full justify-center rounded-xl" />
          </div>
        </div>
      )}
    </header>
  )
}
