import { Link, useLocation } from 'react-router-dom'

export default function AdminSidebar({ onLogout }) {
  const location = useLocation()
  const items = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/patients', label: 'Patients' },
    { to: '/admin/analyses', label: 'Analyses' },
    { to: '/admin/watchlist', label: 'Patients à surveiller' },
    { to: '/admin/statistics', label: 'Statistiques' },
    { to: '/admin/model', label: 'Modèle IA' },
    { to: '/admin/simulation', label: 'Simulation' },
    { to: '/admin/settings', label: 'Paramètres' },
  ]

  return (
    <aside className="card w-full lg:w-72 h-fit">
      <h2 className="text-lg font-bold text-teal-900 mb-3">Espace Admin</h2>
      <nav className="space-y-2 max-h-[70vh] overflow-auto pr-1">
        {items.map((item) => {
          const active = location.pathname === item.to
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`block px-3 py-2 rounded-xl text-sm font-semibold ${active ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
      <button className="btn-soft w-full mt-4" onClick={onLogout}>Déconnexion</button>
    </aside>
  )
}
